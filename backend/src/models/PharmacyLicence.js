import mongoose from "mongoose";

const pharmacyLicenceSchema = new mongoose.Schema(
  {
    pharmacyName: { type: String, required: true, default: "" },
    licensingAuthority: { type: String, default: "" },
    licensedAddress: { type: String, default: "" },
    form20Title: { type: String, default: "Form 20" },
    form20StatusBadge: { type: String, default: "" },
    form20NewLicenceNo: { type: String, default: "" },
    form20OldLicenceNo: { type: String, default: "" },
    form20CertificateNo: { type: String, default: "" },
    form20IssueDate: { type: String, default: "" },
    form20ValidityDate: { type: String, default: "" },
    form21Title: { type: String, default: "Form 21" },
    form21StatusBadge: { type: String, default: "" },
    form21NewLicenceNo: { type: String, default: "" },
    form21OldLicenceNo: { type: String, default: "" },
    form21CertificateNo: { type: String, default: "" },
    form21IssueDate: { type: String, default: "" },
    form21ValidityDate: { type: String, default: "" },
    certificateNo: { type: String, default: "" },
    retentionCertificateDate: { type: String, default: "" },
    retentionStatus: { type: String, default: "" },
    regulatoryRule: { type: String, default: "" },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const PharmacyLicence = mongoose.model("PharmacyLicence", pharmacyLicenceSchema);

export default PharmacyLicence;
