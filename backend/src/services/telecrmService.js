// TeleCRM Async API integration — pushes website form submissions as leads.
// Docs: https://docs.telecrm.in/async-api/overview
//
// Env vars:
//   TELECRM_ENTERPRISE_ID   (required) Settings → Website and API
//   TELECRM_API_TOKEN       (required) Async-type token
//
// Field API names and dropdown options come from the Popular Hospital
// workspace metadata (pulled 2026-11-28). TeleCRM silently drops values with
// an unknown field name or wrong type, and auto-creates a new option for an
// unmatched dropdown value — so dropdown values are only sent when they match
// an existing option exactly; anything else goes into the free-text fields.

const BASE_URL = "https://next-api.telecrm.in";
const TIMEOUT_MS = 10000;

// ── Dropdown options (must match TeleCRM exactly) ─────────────────────────────
const DEPARTMENTS = [
  "Cardiology",
  "Cardiothoracic and Vascular Surgery",
  "Neurosurgery",
  "Gastroenterology",
  "Nephrology",
  "Oncology",
  "Urology",
  "Burns and Plastic Surgery",
  "Interventional Radiology",
  "Pediatric Surgery",
  "Pediatric Cardiology",
  "IVF and Fertility",
  "Laparoscopy and General Surgery",
  "Obstetrics and Gynaecology",
  "Pediatrics and Neonatology",
  "Orthopedics and Joint Replacement",
  "General Medicine",
  "ENT",
  "Dietetics and Nutrition",
  "Ophthalmology",
  "Dental",
  "Respiratory Medicine",
  "Pain Medicine",
  "Psychiatry",
  "Advanced Diabetic Foot Unit",
  "Anesthesiology",
  "Dermatology",
  "Laboratory Medicine",
  "Neurology",
  "Pathology",
  "Physiotherapy",
  "Radiology",
  "Microbiology",
];

// Website department names/slugs that don't match a TeleCRM option directly.
const DEPARTMENT_ALIASES = {
  cardiologyheartcare: "Cardiology",
  heartcare: "Cardiology",
  ctvs: "Cardiothoracic and Vascular Surgery",
  cardiothoracicsurgery: "Cardiothoracic and Vascular Surgery",
  painmanagement: "Pain Medicine",
  orthopedics: "Orthopedics and Joint Replacement",
  orthopaedics: "Orthopedics and Joint Replacement",
  generalsurgery: "Laparoscopy and General Surgery",
  laparoscopicsurgery: "Laparoscopy and General Surgery",
  gynaecology: "Obstetrics and Gynaecology",
  gynecology: "Obstetrics and Gynaecology",
  obstetricsandgynecology: "Obstetrics and Gynaecology",
  pediatrics: "Pediatrics and Neonatology",
  paediatrics: "Pediatrics and Neonatology",
  neonatology: "Pediatrics and Neonatology",
  ivf: "IVF and Fertility",
  pulmonology: "Respiratory Medicine",
  diabeticfoot: "Advanced Diabetic Foot Unit",
  nutrition: "Dietetics and Nutrition",
  dietetics: "Dietetics and Nutrition",
  anaesthesiology: "Anesthesiology",
  eye: "Ophthalmology",
  skin: "Dermatology",
};

const BRANCHES = [
  {
    option: "Main (Kakarmatta / BLW Road)",
    keys: ["varanasimain", "mainbranch", "kakarmatta", "blw"],
  },
  {
    option: "City Hospital (Sigra)",
    keys: ["varanasicitycentre", "cityhospital", "sigra"],
  },
  { option: "Mirzapur", keys: ["mirzapur"] },
  { option: "Bachhaon", keys: ["bachhaon"] },
  { option: "Gopiganj", keys: ["gopiganj"] },
];

// Enquiry Type tags
export const ENQUIRY = {
  OPD: "OPD Appointment",
  INTERNATIONAL: "International Patient",
  SECOND_OPINION: "Second Opinion",
};

// ── Helpers ───────────────────────────────────────────────────────────────────
const norm = (v) =>
  String(v || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]/g, "");

const clean = (v) => {
  const s = v === undefined || v === null ? "" : String(v).trim();
  return s && s !== "undefined" && s !== "null" ? s : "";
};

/** Map a website department name/slug to a TeleCRM Department option, or null. */
export const matchDepartment = (value) => {
  // "Psychiatry Department", "General Medicine / Physician", "CTVS (…)"
  const raw = String(value || "")
    .replace(/\(.*?\)/g, "")
    .split("/")[0]
    .replace(/\bdepartment\b/i, "");
  const noAnd = (s) => s.replace(/and/g, "");
  const n = noAnd(norm(raw));
  if (!n) return null;
  const exact = DEPARTMENTS.find((d) => noAnd(norm(d)) === n);
  if (exact) return exact;
  const aliasKey = Object.keys(DEPARTMENT_ALIASES).find((k) => noAnd(k) === n);
  if (aliasKey) return DEPARTMENT_ALIASES[aliasKey];
  // "cardiologyheartcare" → Cardiology, "respiratory" → Respiratory Medicine
  const prefix =
    DEPARTMENTS.find((d) => n.startsWith(noAnd(norm(d)))) ||
    DEPARTMENTS.find((d) => n.length >= 5 && noAnd(norm(d)).startsWith(n));
  if (prefix) return prefix;
  const alias = Object.keys(DEPARTMENT_ALIASES).find((k) =>
    n.startsWith(noAnd(k)),
  );
  return alias ? DEPARTMENT_ALIASES[alias] : null;
};

/** Map a website branch name/slug to a TeleCRM Preferred Branch option, or null. */
export const matchBranch = (value) => {
  const n = norm(value);
  if (!n) return null;
  return (
    BRANCHES.find((b) => b.keys.some((k) => n.includes(k)))?.option || null
  );
};

/** "09:30-11:00", "01:30 PM", "18:00" → Morning / Afternoon / Evening. */
export const matchSlot = (value) => {
  const m = String(value || "").match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
  if (!m) return null;
  let h = Number(m[1]);
  const ampm = m[3]?.toLowerCase();
  if (ampm === "pm" && h < 12) h += 12;
  if (ampm === "am" && h === 12) h = 0;
  if (h < 12) return "Morning";
  if (h < 16) return "Afternoon";
  return "Evening";
};

/**
 * "2026-12-01" + "01:30 PM" / "13:30" → epoch ms (IST).
 * TeleCRM DATE fields accept epoch ms; ISO strings are silently dropped.
 */
export const toEpochIST = (date, time) => {
  const d = String(date || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!d) return null;
  let h = 0;
  let min = 0;
  const t = String(time || "").match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
  if (t) {
    h = Number(t[1]);
    min = Number(t[2] || 0);
    const ampm = t[3]?.toLowerCase();
    if (ampm === "pm" && h < 12) h += 12;
    if (ampm === "am" && h === 12) h = 0;
  }
  const ms = Date.UTC(+d[1], +d[2] - 1, +d[3], h, min) - 330 * 60 * 1000;
  return Number.isFinite(ms) ? ms : null;
};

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

/**
 * Create or update a lead in TeleCRM (matched on phone).
 * Never throws — failures are logged so form submissions are never blocked.
 *
 * @param {object} lead
 * @param {string} lead.formType        e.g. "Appointment Booking" — goes to Source Detail
 * @param {string} lead.name
 * @param {string} lead.phone
 * @param {string} [lead.email]
 * @param {boolean} [lead.international]
 * @param {string[]} [lead.enquiryTypes] Enquiry Type tags (use ENQUIRY.*)
 * @param {string} [lead.department]     website department name or slug
 * @param {string} [lead.branch]         website branch name or slug
 * @param {string} [lead.slotTime]       preferred time, any format
 * @param {number} [lead.appointmentAt]  epoch ms of a booked appointment
 * @param {string|number} [lead.age]
 * @param {string} [lead.country]
 * @param {string} [lead.sourceExtra]    extra source info (chatbot, page …)
 * @param {object} [lead.concern]        label → value pairs for Concern in Brief
 */
export const pushLeadToTeleCRM = async (lead) => {
  const enterpriseId = process.env.TELECRM_ENTERPRISE_ID;
  const token = process.env.TELECRM_API_TOKEN;
  if (!enterpriseId || !token) return null; // integration disabled

  const { formType, international = false } = lead;
  const phone = normalisePhone(lead.phone, { international });
  if (!phone) {
    console.warn("[TELECRM] Skipped lead without phone");
    return null;
  }

  const fields = { phone };
  const name = clean(lead.name);
  const email = clean(lead.email);
  if (name) fields.name = name;
  if (email) fields.email = email;

  if (lead.enquiryTypes?.length) fields.enquiry_type = lead.enquiryTypes;

  const concern = { ...(lead.concern || {}) };

  const dept = clean(lead.department);
  const deptOption = matchDepartment(dept);
  if (deptOption) fields.department = deptOption;
  else if (dept) concern.Department = dept;

  const branch = clean(lead.branch);
  const branchOption = matchBranch(branch);
  if (branchOption) fields.preferred_branch = branchOption;
  else if (branch) concern.Branch = branch;

  const slot = matchSlot(lead.slotTime);
  if (slot) fields.preferred_slot = slot;

  if (Number.isFinite(lead.appointmentAt)) {
    fields.appointment_date_and_time = lead.appointmentAt;
  }

  const age = parseInt(lead.age, 10);
  if (age > 0 && age < 130) fields.age = age;

  const country = clean(lead.country);
  if (country) {
    fields.country = country;
    if (international && norm(country) !== "india")
      fields.state = "Outside India";
  }

  fields.source_detail = ["Website", formType, clean(lead.sourceExtra)]
    .filter(Boolean)
    .join(" – ");

  const concernText = Object.entries(concern)
    .map(([k, v]) => [k, clean(v)])
    .filter(([, v]) => v)
    .map(([k, v]) => (k === "Message" ? v : `${k}: ${v}`))
    .join(" | ");
  if (concernText) fields.concern_in_brief = concernText.substring(0, 2000);

  const url = `${BASE_URL}/enterprise/${encodeURIComponent(enterpriseId)}/autoupdatelead`;

  // Async API answers "OK" before processing, so a lead TeleCRM later rejects
  // (e.g. one bad field type) never shows up and we never hear about it.
  // Send the bare contact first — this always creates the lead — then the
  // full details, which update the same lead (matched on phone).
  const basic = { phone };
  if (fields.name) basic.name = fields.name;
  if (fields.email) basic.email = fields.email;

  const first = await postLead(url, token, basic, `${formType} (basic)`, phone);
  const full = await postLead(url, token, fields, formType, phone);
  return full ?? first;
};

const postLead = async (url, token, fields, label, phone) => {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ fields }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    const text = await res.text();
    if (!res.ok) {
      console.error(`[TELECRM] ${label} → HTTP ${res.status}: ${text}`);
      return null;
    }

    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
      /* non-JSON success body, e.g. "OK" */
    }
    if (data?.status === "Error") {
      console.error(`[TELECRM] ${label} → ${data.errorMessage}`);
      return null;
    }
    console.log(`[TELECRM] ${label} → ${data?.status || text || "OK"} (${phone})`);
    return data ?? text;
  } catch (err) {
    console.error(`[TELECRM] ${label} → request failed:`, err.message);
    return null;
  }
};
