// TeleCRM Async API integration — pushes website form submissions as leads.
// Docs: https://docs.telecrm.in/async-api/overview
//
// Env vars:
//   TELECRM_ENTERPRISE_ID   (required) Settings → Website and API
//   TELECRM_API_TOKEN       (required) Async-type token
//   TELECRM_NOTE_ACTION     (optional) custom action code, e.g. "ACTION_1001",
//                           used to attach form details (doctor, date, message)
//                           to the lead timeline. Find it in Settings → Custom Actions.
//   TELECRM_NOTE_FIELD      (optional) API name of the note field inside that
//                           action. Defaults to "note".

const BASE_URL = "https://next-api.telecrm.in";
const TIMEOUT_MS = 10000;

/**
 * Normalise a phone number to TeleCRM's recommended format:
 * country code + national number, digits only (e.g. 919999999999).
 * A bare 10-digit number is treated as Indian unless `international` is set.
 */
export const normalisePhone = (phone, { international = false } = {}) => {
  let digits = String(phone || "").replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  if (digits.length === 10 && !international) digits = `91${digits}`;
  return digits;
};

const buildNote = (formType, details) => {
  const lines = [`Form: ${formType}`];
  for (const [label, value] of Object.entries(details || {})) {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      lines.push(`${label}: ${String(value).trim()}`);
    }
  }
  return lines.join("\n");
};

/**
 * Create or update a lead in TeleCRM (matched on phone).
 * Never throws — failures are logged so form submissions are never blocked.
 *
 * @param {object} lead
 * @param {string} lead.name
 * @param {string} lead.phone
 * @param {string} [lead.email]
 * @param {boolean} [lead.international]
 * @param {string} lead.formType  e.g. "Appointment Booking"
 * @param {object} [lead.details] label → value pairs added to the note action
 */
export const pushLeadToTeleCRM = async ({
  name,
  phone,
  email,
  international = false,
  formType,
  details,
}) => {
  const enterpriseId = process.env.TELECRM_ENTERPRISE_ID;
  const token = process.env.TELECRM_API_TOKEN;
  if (!enterpriseId || !token) return null; // integration disabled

  const normalisedPhone = normalisePhone(phone, { international });
  if (!normalisedPhone) {
    console.warn("[TELECRM] Skipped lead without phone");
    return null;
  }

  const fields = { phone: normalisedPhone };
  if (name) fields.name = String(name).trim();
  if (email) fields.email = String(email).trim();

  const body = { fields };

  const noteAction = process.env.TELECRM_NOTE_ACTION;
  if (noteAction) {
    const type = noteAction.startsWith("ACTION_")
      ? noteAction
      : `ACTION_${noteAction}`;
    const noteField = process.env.TELECRM_NOTE_FIELD || "note";
    body.actions = [
      { type, fields: { [noteField]: buildNote(formType, details) } },
    ];
  }

  try {
    const res = await fetch(
      `${BASE_URL}/enterprise/${encodeURIComponent(enterpriseId)}/autoupdatelead`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );

    const text = await res.text();
    if (!res.ok) {
      console.error(`[TELECRM] ${formType} → HTTP ${res.status}: ${text}`);
      return null;
    }

    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
      /* non-JSON success body */
    }
    if (data?.status === "Error") {
      console.error(`[TELECRM] ${formType} → ${data.errorMessage}`);
    } else {
      console.log(
        `[TELECRM] ${formType} → ${data?.status || "OK"} (${normalisedPhone})`,
      );
    }
    return data;
  } catch (err) {
    console.error(`[TELECRM] ${formType} → request failed:`, err.message);
    return null;
  }
};
