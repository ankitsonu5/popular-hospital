import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import mongoose from "mongoose";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

import PharmacyLicence from "../models/PharmacyLicence.js";
import PharmacyPharmacist from "../models/PharmacyPharmacist.js";
import PharmacyMedicine from "../models/PharmacyMedicine.js";
import PharmacyMeta from "../models/PharmacyMeta.js";
import SeoMetadata from "../models/SeoMetadata.js";

function loadVerbatimMedicinesFromTs() {
  const tsPath = path.resolve(
    __dirname,
    "../../../frontend/src/data/pharmacyData.ts",
  );
  const content = fs.readFileSync(tsPath, "utf8");
  const marker = "export const POPULAR_MEDICINE_PRICES: MedicinePriceItem[] = ";
  const idx = content.indexOf(marker);
  if (idx === -1) {
    throw new Error("Could not find POPULAR_MEDICINE_PRICES in pharmacyData.ts");
  }
  const arraySrc = content.slice(idx + marker.length).trim().replace(/;$/, "");
  const items = vm.runInNewContext("(" + arraySrc + ")");
  if (!Array.isArray(items) || items.length !== 611) {
    throw new Error(`Expected 611 medicines in pharmacyData.ts, got ${items?.length}`);
  }
  return items;
}

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not set in backend/.env");
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  // 1. PharmacyLicence
  const licenceCount = await PharmacyLicence.countDocuments();
  if (licenceCount === 0) {
    await PharmacyLicence.create({
      pharmacyName: "M/s POPULAR MEDICAL STORES",
      licensingAuthority:
        "Food Safety & Drug Administration, UP (District - Varanasi)",
      licensedAddress:
        "Bazardiha, Kakarmatta, Varanasi, Uttar Pradesh — 221004",
      form20Title: "Form 20",
      form20StatusBadge: "Valid till 23/07/2027",
      form20NewLicenceNo: "UP65200001503",
      form20OldLicenceNo: "VNS/46/20/2002",
      form20CertificateNo: "AKVA333606L",
      form20IssueDate: "24/07/2002",
      form20ValidityDate: "23/07/2027",
      form21Title: "Form 21",
      form21StatusBadge: "Valid till 23/07/2027",
      form21NewLicenceNo: "UP65210001503",
      form21OldLicenceNo: "VNS/46/21/2002",
      form21CertificateNo: "AKVA333606L",
      form21IssueDate: "24/07/2002",
      form21ValidityDate: "23/07/2027",
      certificateNo: "AKVA333606L",
      retentionCertificateDate: "03/08/2022",
      retentionStatus: "5-Year Retention Fee Submitted",
      regulatoryRule: "Rule 63, Drugs & Cosmetics Rules, 1945",
      sortOrder: 1,
      isActive: true,
    });
    console.log("Seeded PharmacyLicence: 1");
  } else {
    console.log(`Skipped PharmacyLicence (already ${licenceCount})`);
  }

  // 2. PharmacyPharmacist
  const pharmacistCount = await PharmacyPharmacist.countDocuments();
  if (pharmacistCount === 0) {
    await PharmacyPharmacist.insertMany([
      {
        name: "Mr. Shivam Prajapati",
        qualification: "B. Pharma",
        registrationNo: "REG/301126/0246987",
        image: "/images/pharmacy/medical_staffone_shivam.jpg",
        sortOrder: 1,
        isActive: true,
      },
      {
        name: "Manish Kumar",
        qualification: "D. Pharma",
        registrationNo: "Reg/080925/0172244",
        image: "/images/pharmacy/medical_stafffour_manish.jpg",
        sortOrder: 2,
        isActive: true,
      },
      {
        name: "Mr. Ambuj Pal",
        qualification: "B. Pharma",
        registrationNo: "Reg/240725/0166720",
        image: "/images/pharmacy/medical_stafftwo_ambuj_pal.png",
        sortOrder: 3,
        isActive: true,
      },
    ]);
    console.log("Seeded PharmacyPharmacist: 3");
  } else {
    console.log(`Skipped PharmacyPharmacist (already ${pharmacistCount})`);
  }

  // 3. PharmacyMedicine (611 verbatim items)
  const medicineCount = await PharmacyMedicine.countDocuments();
  if (medicineCount === 0) {
    const items = loadVerbatimMedicinesFromTs();
    const docs = items.map((item, idx) => ({
      generic: item.generic,
      brand: item.brand,
      ptr: item.ptr,
      ptc: item.ptc,
      sortOrder: idx + 1,
      isActive: true,
    }));
    await PharmacyMedicine.insertMany(docs);
    console.log(`Seeded PharmacyMedicine: ${docs.length}`);
  } else {
    console.log(`Skipped PharmacyMedicine (already ${medicineCount})`);
  }

  // 4. PharmacyMeta
  const metaCount = await PharmacyMeta.countDocuments({ key: "default" });
  if (metaCount === 0) {
    await PharmacyMeta.create({
      key: "default",
      updatedOn: "07 Dec 2026",
      note: "Prices are per unit. GST is not included.",
    });
    console.log("Seeded PharmacyMeta: 1");
  } else {
    console.log(`Skipped PharmacyMeta (already ${metaCount})`);
  }

  // 5. SeoMetadata for /pharmacy
  const existingSeo = await SeoMetadata.findOne({ page_route: "/pharmacy" });
  if (!existingSeo) {
    await SeoMetadata.create({
      page_route: "/pharmacy",
      meta_title:
        "Popular Medical Store | 24×7 Licensed Hospital Pharmacy & Medicine Price List — Varanasi & Mirzapur",
      meta_description:
        "Official UPFSDA public disclosure of Popular Medical Store (Popular Hospital, Varanasi & Mirzapur). View Form 20 & Form 21 drug licence details, registered pharmacists, and transparent PTR/PTC medicine price list.",
      og_title:
        "Popular Medical Store | 24×7 Licensed Hospital Pharmacy — Popular Hospital",
      og_description:
        "View UPFSDA Form 20 & Form 21 pharmacy licence details, registered pharmacists, and transparent PTR/PTC medicine price list at Popular Hospital, Varanasi & Mirzapur.",
      og_image: "https://www.popularhospital.in/images/banners/pharmacy.png",
      canonical_url: "https://www.popularhospital.in/pharmacy",
      robots_meta: "index, follow",
    });
    console.log("Seeded SeoMetadata for /pharmacy: 1");
  } else {
    console.log("Skipped SeoMetadata for /pharmacy (already exists)");
  }

  const finalCounts = {
    licences: await PharmacyLicence.countDocuments(),
    pharmacists: await PharmacyPharmacist.countDocuments(),
    medicines: await PharmacyMedicine.countDocuments(),
    meta: await PharmacyMeta.countDocuments(),
    seoPharmacy: await SeoMetadata.countDocuments({ page_route: "/pharmacy" }),
  };
  console.log("Final DB counts:", finalCounts);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
