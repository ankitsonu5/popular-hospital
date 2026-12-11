import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import PharmacyLicence from "../models/PharmacyLicence.js";
import PharmacyPharmacist from "../models/PharmacyPharmacist.js";
import PharmacyMedicine from "../models/PharmacyMedicine.js";
import PharmacyMeta from "../models/PharmacyMeta.js";
import { escapeRegex } from "../middleware/security.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = path.join(__dirname, "../../uploads/pharmacy");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path
      .basename(file.originalname, ext)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);
    cb(null, `pharmacist-${Date.now()}-${base || "img"}${ext}`);
  },
});

export const uploadPharmacyImage = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|avif|gif/;
    const extOk = allowed.test(path.extname(file.originalname).toLowerCase());
    const mimeOk = allowed.test(file.mimetype);
    if (extOk && mimeOk) return cb(null, true);
    cb(new Error("Only image files (jpeg, jpg, png, webp, avif, gif) are allowed"));
  },
});

const DEFAULT_PRICE_META = {
  updatedOn: "07 Dec 2026",
  note: "Prices are per unit. GST is not included.",
};

const parseBool = (val, fallback = true) => {
  if (typeof val === "boolean") return val;
  if (val === "true") return true;
  if (val === "false") return false;
  return fallback;
};

// ── Public Endpoint ──────────────────────────────────────────────────────────

export const getPublicPharmacyData = async (req, res) => {
  try {
    const [licences, pharmacists, medicines, metaDoc] = await Promise.all([
      PharmacyLicence.find({ isActive: { $ne: false } })
        .sort({ sortOrder: 1, createdAt: 1 })
        .lean(),
      PharmacyPharmacist.find({ isActive: { $ne: false } })
        .sort({ sortOrder: 1, createdAt: 1 })
        .lean(),
      PharmacyMedicine.find({ isActive: { $ne: false } })
        .sort({ sortOrder: 1, _id: 1 })
        .lean(),
      PharmacyMeta.findOne({ key: "default" }).lean(),
    ]);

    res.json({
      licences,
      pharmacists,
      medicines,
      priceMeta: metaDoc
        ? { updatedOn: metaDoc.updatedOn, note: metaDoc.note }
        : DEFAULT_PRICE_META,
    });
  } catch (error) {
    console.error("getPublicPharmacyData error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// ── Admin: Licence Details CRUD ──────────────────────────────────────────────

export const getAdminLicences = async (req, res) => {
  try {
    const list = await PharmacyLicence.find()
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();
    res.json(list);
  } catch (error) {
    console.error("getAdminLicences error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const createLicence = async (req, res) => {
  try {
    const b = req.body || {};
    if (!b.pharmacyName || String(b.pharmacyName).trim() === "") {
      return res.status(400).json({ error: "pharmacyName is required" });
    }
    const created = await PharmacyLicence.create({
      pharmacyName: String(b.pharmacyName),
      licensingAuthority: String(b.licensingAuthority ?? ""),
      licensedAddress: String(b.licensedAddress ?? ""),
      form20Title: String(b.form20Title ?? "Form 20"),
      form20StatusBadge: String(b.form20StatusBadge ?? ""),
      form20NewLicenceNo: String(b.form20NewLicenceNo ?? ""),
      form20OldLicenceNo: String(b.form20OldLicenceNo ?? ""),
      form20CertificateNo: String(b.form20CertificateNo ?? ""),
      form20IssueDate: String(b.form20IssueDate ?? ""),
      form20ValidityDate: String(b.form20ValidityDate ?? ""),
      form21Title: String(b.form21Title ?? "Form 21"),
      form21StatusBadge: String(b.form21StatusBadge ?? ""),
      form21NewLicenceNo: String(b.form21NewLicenceNo ?? ""),
      form21OldLicenceNo: String(b.form21OldLicenceNo ?? ""),
      form21CertificateNo: String(b.form21CertificateNo ?? ""),
      form21IssueDate: String(b.form21IssueDate ?? ""),
      form21ValidityDate: String(b.form21ValidityDate ?? ""),
      certificateNo: String(b.certificateNo ?? ""),
      retentionCertificateDate: String(b.retentionCertificateDate ?? ""),
      retentionStatus: String(b.retentionStatus ?? ""),
      regulatoryRule: String(b.regulatoryRule ?? ""),
      sortOrder: Number.isFinite(Number(b.sortOrder)) ? Number(b.sortOrder) : 0,
      isActive: parseBool(b.isActive, true),
    });
    res.status(201).json(created);
  } catch (error) {
    console.error("createLicence error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const updateLicence = async (req, res) => {
  try {
    const b = req.body || {};
    if (b.pharmacyName !== undefined && String(b.pharmacyName).trim() === "") {
      return res.status(400).json({ error: "pharmacyName cannot be empty" });
    }
    const stringFields = [
      "pharmacyName",
      "licensingAuthority",
      "licensedAddress",
      "form20Title",
      "form20StatusBadge",
      "form20NewLicenceNo",
      "form20OldLicenceNo",
      "form20CertificateNo",
      "form20IssueDate",
      "form20ValidityDate",
      "form21Title",
      "form21StatusBadge",
      "form21NewLicenceNo",
      "form21OldLicenceNo",
      "form21CertificateNo",
      "form21IssueDate",
      "form21ValidityDate",
      "certificateNo",
      "retentionCertificateDate",
      "retentionStatus",
      "regulatoryRule",
    ];
    const update = {};
    for (const f of stringFields) {
      if (b[f] !== undefined) update[f] = String(b[f]);
    }
    if (b.sortOrder !== undefined && Number.isFinite(Number(b.sortOrder))) {
      update.sortOrder = Number(b.sortOrder);
    }
    if (b.isActive !== undefined) {
      update.isActive = parseBool(b.isActive, true);
    }

    const updated = await PharmacyLicence.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true, runValidators: true },
    ).lean();
    if (!updated) {
      return res.status(404).json({ error: "Licence record not found" });
    }
    res.json(updated);
  } catch (error) {
    console.error("updateLicence error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const deleteLicence = async (req, res) => {
  try {
    const deleted = await PharmacyLicence.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Licence record not found" });
    }
    res.json({ ok: true });
  } catch (error) {
    console.error("deleteLicence error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// ── Admin: Registered Pharmacists CRUD ───────────────────────────────────────

export const getAdminPharmacists = async (req, res) => {
  try {
    const list = await PharmacyPharmacist.find()
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();
    res.json(list);
  } catch (error) {
    console.error("getAdminPharmacists error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const createPharmacist = async (req, res) => {
  try {
    const b = req.body || {};
    if (!b.name || String(b.name).trim() === "") {
      return res.status(400).json({ error: "name is required" });
    }
    const image = req.file
      ? `/uploads/pharmacy/${req.file.filename}`
      : String(b.image ?? "");

    const created = await PharmacyPharmacist.create({
      name: String(b.name),
      qualification: String(b.qualification ?? ""),
      registrationNo: String(b.registrationNo ?? ""),
      image,
      sortOrder:
        b.sortOrder !== undefined && b.sortOrder !== "" && Number.isFinite(Number(b.sortOrder))
          ? Number(b.sortOrder)
          : 0,
      isActive: parseBool(b.isActive, true),
    });
    res.status(201).json(created);
  } catch (error) {
    console.error("createPharmacist error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const updatePharmacist = async (req, res) => {
  try {
    const b = req.body || {};
    if (b.name !== undefined && String(b.name).trim() === "") {
      return res.status(400).json({ error: "name cannot be empty" });
    }
    const update = {};
    if (b.name !== undefined) update.name = String(b.name);
    if (b.qualification !== undefined) update.qualification = String(b.qualification);
    if (b.registrationNo !== undefined) update.registrationNo = String(b.registrationNo);
    if (req.file) {
      update.image = `/uploads/pharmacy/${req.file.filename}`;
    } else if (b.image !== undefined) {
      update.image = String(b.image);
    }
    if (b.sortOrder !== undefined && b.sortOrder !== "" && Number.isFinite(Number(b.sortOrder))) {
      update.sortOrder = Number(b.sortOrder);
    }
    if (b.isActive !== undefined) {
      update.isActive = parseBool(b.isActive, true);
    }

    const updated = await PharmacyPharmacist.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true, runValidators: true },
    ).lean();
    if (!updated) {
      return res.status(404).json({ error: "Pharmacist record not found" });
    }
    res.json(updated);
  } catch (error) {
    console.error("updatePharmacist error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const deletePharmacist = async (req, res) => {
  try {
    const deleted = await PharmacyPharmacist.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Pharmacist record not found" });
    }
    res.json({ ok: true });
  } catch (error) {
    console.error("deletePharmacist error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// ── Admin: Medicine Price List CRUD ──────────────────────────────────────────

export const getAdminMedicines = async (req, res) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const filter = {};
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ brand: rx }, { generic: rx }];
    }

    const rawLimit = req.query.limit;
    const isAll = rawLimit === "all";
    const limit = isAll
      ? 0
      : Math.min(200, Math.max(1, parseInt(String(rawLimit || "25"), 10) || 25));
    const page = Math.max(1, parseInt(String(req.query.page || "1"), 10) || 1);

    const [total, metaDoc] = await Promise.all([
      PharmacyMedicine.countDocuments(filter),
      PharmacyMeta.findOne({ key: "default" }).lean(),
    ]);

    const totalPages = isAll ? 1 : Math.max(1, Math.ceil(total / limit));
    const safePage = isAll ? 1 : Math.min(page, totalPages);

    let query = PharmacyMedicine.find(filter).sort({ sortOrder: 1, _id: 1 });
    if (!isAll) {
      query = query.skip((safePage - 1) * limit).limit(limit);
    }
    const items = await query.lean();

    res.json({
      items,
      total,
      page: safePage,
      limit: isAll ? total : limit,
      totalPages,
      priceMeta: metaDoc
        ? { updatedOn: metaDoc.updatedOn, note: metaDoc.note }
        : DEFAULT_PRICE_META,
    });
  } catch (error) {
    console.error("getAdminMedicines error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const createMedicine = async (req, res) => {
  try {
    const b = req.body || {};
    if (b.brand === undefined || b.brand === null || String(b.brand) === "") {
      return res.status(400).json({ error: "brand is required" });
    }
    if (
      b.ptr === "" ||
      b.ptr === undefined ||
      b.ptr === null ||
      !Number.isFinite(Number(b.ptr))
    ) {
      return res.status(400).json({ error: "ptr must be a valid number" });
    }
    if (
      b.ptc === "" ||
      b.ptc === undefined ||
      b.ptc === null ||
      !Number.isFinite(Number(b.ptc))
    ) {
      return res.status(400).json({ error: "ptc must be a valid number" });
    }

    let sortOrder = Number(b.sortOrder);
    if (b.sortOrder === undefined || b.sortOrder === "" || !Number.isFinite(sortOrder)) {
      const last = await PharmacyMedicine.findOne()
        .sort({ sortOrder: -1 })
        .select("sortOrder")
        .lean();
      sortOrder = (last?.sortOrder || 0) + 1;
    }

    const created = await PharmacyMedicine.create({
      // Keep exact string without trimming
      generic: b.generic === undefined || b.generic === null ? "" : String(b.generic),
      brand: String(b.brand),
      ptr: Number(b.ptr),
      ptc: Number(b.ptc),
      sortOrder,
      isActive: parseBool(b.isActive, true),
    });
    res.status(201).json(created);
  } catch (error) {
    console.error("createMedicine error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const updateMedicine = async (req, res) => {
  try {
    const b = req.body || {};
    const update = {};
    if (b.generic !== undefined) {
      update.generic = b.generic === null ? "" : String(b.generic);
    }
    if (b.brand !== undefined) {
      if (String(b.brand) === "") {
        return res.status(400).json({ error: "brand cannot be empty" });
      }
      update.brand = String(b.brand);
    }
    if (b.ptr !== undefined) {
      if (b.ptr === "" || b.ptr === null || !Number.isFinite(Number(b.ptr))) {
        return res.status(400).json({ error: "ptr must be a valid number" });
      }
      update.ptr = Number(b.ptr);
    }
    if (b.ptc !== undefined) {
      if (b.ptc === "" || b.ptc === null || !Number.isFinite(Number(b.ptc))) {
        return res.status(400).json({ error: "ptc must be a valid number" });
      }
      update.ptc = Number(b.ptc);
    }
    if (b.sortOrder !== undefined && b.sortOrder !== "" && Number.isFinite(Number(b.sortOrder))) {
      update.sortOrder = Number(b.sortOrder);
    }
    if (b.isActive !== undefined) {
      update.isActive = parseBool(b.isActive, true);
    }

    const updated = await PharmacyMedicine.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true, runValidators: true },
    ).lean();
    if (!updated) {
      return res.status(404).json({ error: "Medicine record not found" });
    }
    res.json(updated);
  } catch (error) {
    console.error("updateMedicine error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const deleteMedicine = async (req, res) => {
  try {
    const deleted = await PharmacyMedicine.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Medicine record not found" });
    }
    res.json({ ok: true });
  } catch (error) {
    console.error("deleteMedicine error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const updatePriceMeta = async (req, res) => {
  try {
    const b = req.body || {};
    const update = {};
    if (b.updatedOn !== undefined) update.updatedOn = String(b.updatedOn);
    if (b.note !== undefined) update.note = String(b.note);

    const doc = await PharmacyMeta.findOneAndUpdate(
      { key: "default" },
      { $set: update, $setOnInsert: { key: "default" } },
      { new: true, upsert: true, runValidators: true },
    ).lean();
    res.json({ updatedOn: doc.updatedOn, note: doc.note });
  } catch (error) {
    console.error("updatePriceMeta error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
