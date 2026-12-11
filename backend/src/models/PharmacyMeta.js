import mongoose from "mongoose";

const pharmacyMetaSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: "default" },
    updatedOn: { type: String, default: "07 Dec 2026" },
    note: { type: String, default: "Prices are per unit. GST is not included." },
  },
  { timestamps: true },
);

const PharmacyMeta = mongoose.model("PharmacyMeta", pharmacyMetaSchema);

export default PharmacyMeta;
