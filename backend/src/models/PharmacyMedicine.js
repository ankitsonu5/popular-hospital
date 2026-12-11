import mongoose from "mongoose";

const pharmacyMedicineSchema = new mongoose.Schema(
  {
    // Intentionally no trim: true so verbatim Excel strings are preserved
    generic: { type: String, default: "" },
    brand: { type: String, required: true, index: true },
    ptr: { type: Number, required: true },
    ptc: { type: Number, required: true },
    sortOrder: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const PharmacyMedicine = mongoose.model(
  "PharmacyMedicine",
  pharmacyMedicineSchema,
);

export default PharmacyMedicine;
