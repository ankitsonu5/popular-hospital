import mongoose from "mongoose";

const pharmacyPharmacistSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    qualification: { type: String, default: "" },
    registrationNo: { type: String, default: "" },
    image: { type: String, default: "" },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const PharmacyPharmacist = mongoose.model(
  "PharmacyPharmacist",
  pharmacyPharmacistSchema,
);

export default PharmacyPharmacist;
