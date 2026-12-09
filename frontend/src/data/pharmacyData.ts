export interface PharmacyBranch {
  name: string;
  hospitalUnit: string;
  phone: string;
  altPhone: string;
  email: string;
  pharmacyHours: string;
  afterHours: string;
  opdHours?: string;
  mapUrl: string;
  certificateNo?: string;
  certificateDate?: string;
  licenseId: string;
  form20OldNo?: string;
  form20FileNo?: string;
  form20SiteId?: string;
  form20IssueDate: string;
  form20ValidityDate: string;
  form21: string;
  form21OldNo?: string;
  form21FileNo?: string;
  form21SiteId?: string;
  form21IssueDate: string;
  form21ValidityDate: string;
  licenceHolder: string;
  licensedAddress?: string;
  gstin: string;
  fssai: string;
  address: string;
  totalMembers: string;
  registeredCount: string;
  dispensingCount: string;
  supportCount: string;
}

export interface PharmacistMember {
  name: string;
  qualification?: string;
  registrationNo?: string;
  image: string;
  width: number;
  height: number;
}

export interface MedicinePriceItem {
  manufacturer: string;
  brand: string;
  generic: string;
  ptr: number;
  ptc: number;
}

export const POPULAR_BRANCHES: Record<string, PharmacyBranch> = {
  blw: {
    name: "M/s POPULAR MEDICAL STORES",
    hospitalUnit:
      "Popular Hospital — Main Branch, Varanasi (A Unit of Popular Medicare Ltd.)",
    phone: "+91-7800001895",
    altPhone: "+91-7800001896",
    email: "info@popularhospital.in",
    pharmacyHours: "Open 24×7",
    afterHours:
      "Call the helpline to confirm which entrance to use after hours.",
    opdHours: "9 AM – 8 PM",
    mapUrl: "https://maps.app.goo.gl/8KVyxNdETY219tRD6",
    certificateNo: "AKVA333606L",
    certificateDate: "03/08/2022",
    licenseId: "UP65200001503",
    form20OldNo: "VNS/46/20/2002",
    form20IssueDate: "24/07/2002",
    form20ValidityDate: "23/07/2027",
    form21: "UP65210001503",
    form21OldNo: "VNS/46/21/2002",
    form21IssueDate: "24/07/2002",
    form21ValidityDate: "23/07/2027",
    licenceHolder: "M/s POPULAR MEDICAL STORES",
    licensedAddress: "Bazardiha, Kakarmatta, Varanasi, Uttar Pradesh — 221004",
    gstin: "Pending confirmation",
    fssai: "12724000000101",
    address:
      "N-10 / 60, A-2, B.L.W. Road, Kakarmatta, Varanasi — 221004, Uttar Pradesh, India",
    totalMembers: "12 Members",
    registeredCount: "04 Pharmacists",
    dispensingCount: "05 Executives",
    supportCount: "03 Staff",
  },
  bachhaon: {
    name: "Popular Medical Store — Bachhaon",
    hospitalUnit: "Popular Hospital — Bachhaon Branch, Varanasi",
    phone: "+91-7800001895",
    altPhone: "+91-7800001896",
    email: "bachhaon@popularhospital.in",
    pharmacyHours: "Mon–Sat, 9 AM – 8 PM",
    afterHours:
      "Emergency pharmacy support is listed as 24×7. Call first to confirm after-hours access.",
    mapUrl: "https://maps.app.goo.gl/CFB9nVbpv3TwdhddA",
    licenseId: "Pending confirmation",
    form20FileNo: "Pending confirmation",
    form20SiteId: "Pending confirmation",
    form20IssueDate: "Pending confirmation",
    form20ValidityDate: "Pending confirmation",
    form21: "Pending confirmation",
    form21FileNo: "Pending confirmation",
    form21SiteId: "Pending confirmation",
    form21IssueDate: "Pending confirmation",
    form21ValidityDate: "Pending confirmation",
    licenceHolder: "Popular Medicare Ltd.",
    gstin: "Pending confirmation",
    fssai: "12724000000102",
    address: "Chunar Road, Bachhaon, Varanasi, Uttar Pradesh, India",
    totalMembers: "06 Members",
    registeredCount: "02 Pharmacists",
    dispensingCount: "02 Executives",
    supportCount: "02 Staff",
  },
  mirzapur: {
    name: "Popular Medical Store — Mirzapur",
    hospitalUnit: "Popular Hospital — Mirzapur Branch",
    phone: "+91-7800001895",
    altPhone: "+91-7800001896",
    email: "mirzapur@popularhospital.in",
    pharmacyHours: "Open 24×7",
    afterHours:
      "Call the helpline to confirm which entrance to use after hours.",
    opdHours: "9 AM – 7 PM",
    mapUrl: "https://maps.app.goo.gl/6AD3AFtXKYpPyvQA7",
    licenseId: "Pending confirmation",
    form20FileNo: "Pending confirmation",
    form20SiteId: "Pending confirmation",
    form20IssueDate: "Pending confirmation",
    form20ValidityDate: "Pending confirmation",
    form21: "Pending confirmation",
    form21FileNo: "Pending confirmation",
    form21SiteId: "Pending confirmation",
    form21IssueDate: "Pending confirmation",
    form21ValidityDate: "Pending confirmation",
    licenceHolder: "Popular Medicare Ltd.",
    gstin: "Pending confirmation",
    fssai: "12724000000103",
    address:
      "Near Natwan Police Chowki, Jangi Road, Mirzapur, Uttar Pradesh, India",
    totalMembers: "08 Members",
    registeredCount: "03 Pharmacists",
    dispensingCount: "03 Executives",
    supportCount: "02 Staff",
  },
  sigra: {
    name: "Popular Medical Store — City Hospital, Sigra",
    hospitalUnit: "City Hospital — Sigra Branch, Varanasi",
    phone: "+91-7800001895",
    altPhone: "+91-7800001896",
    email: "sigra@popularhospital.in",
    pharmacyHours: "Mon–Sat, 8 AM – 9 PM; Sun, 9 AM – 2 PM",
    afterHours: "Call before travelling outside the listed pharmacy hours.",
    mapUrl: "https://maps.app.goo.gl/qzDBKggToLk9PEpKA",
    licenseId: "Pending confirmation",
    form20FileNo: "Pending confirmation",
    form20SiteId: "Pending confirmation",
    form20IssueDate: "Pending confirmation",
    form20ValidityDate: "Pending confirmation",
    form21: "Pending confirmation",
    form21FileNo: "Pending confirmation",
    form21SiteId: "Pending confirmation",
    form21IssueDate: "Pending confirmation",
    form21ValidityDate: "Pending confirmation",
    licenceHolder: "Popular Medicare Ltd.",
    gstin: "Pending confirmation",
    fssai: "12724000000104",
    address: "Chandrika Nagar Colony, Sigra, Varanasi, Uttar Pradesh, India",
    totalMembers: "06 Members",
    registeredCount: "02 Pharmacists",
    dispensingCount: "02 Executives",
    supportCount: "02 Staff",
  },
};

export const REGISTERED_PHARMACISTS: PharmacistMember[] = [
  {
    name: "Mr. Shivam Prajapati",
    qualification: "B. Pharma",
    registrationNo: "REG/301126/0246987",
    image: "/images/pharmacy/medical_staffone_shivam.jpg",
    width: 480,
    height: 600,
  },
  {
    name: "Manish Kumar",
    qualification: "D. Pharma",
    registrationNo: "Reg/080925/0172244",
    image: "/images/pharmacy/medical_stafffour_manish.jpg",
    width: 480,
    height: 617,
  },
  {
    name: "Mr. Ambuj Pal",
    qualification: "B. Pharma",
    registrationNo: "Reg/240725/0166720",
    image: "/images/pharmacy/medical_stafftwo_ambuj_pal.png",
    width: 480,
    height: 600,
  },
];

export const POPULAR_PRICE_LIST_META = {
  orderNo: "UPFSDA Order No. FSDA/Drug/2026–27/838, dated 01/10/2026",
  updatedOn: "07 Dec 2026",
  note: "Prices are per unit. GST is not included.",
};

export const POPULAR_MEDICINE_PRICES: MedicinePriceItem[] = [
  {
    manufacturer: "CIPLA LTD.",
    brand: "AUGMENTIN 625 DUO TAB.",
    generic: "AMOXYCILLIN IP 500MG + CLAVULANIC ACID IP 125MG",
    ptr: 16.4,
    ptc: 20.15,
  },
  {
    manufacturer: "ALKEM LABS",
    brand: "PAN-40 TAB.",
    generic: "PANTOPRAZOLE SODIUM IP 40MG",
    ptr: 10.2,
    ptc: 13.5,
  },
  {
    manufacturer: "ALKEM LABS",
    brand: "PAN-D CAP.",
    generic: "PANTOPRAZOLE IP 40MG + DOMPERIDONE IP 30MG SR",
    ptr: 13.85,
    ptc: 18.2,
  },
  {
    manufacturer: "SUN PHARMA",
    brand: "MONO-CEF 1GM INJ.",
    generic: "CEFTRIAXONE SODIUM IP 1000MG I.V./I.M.",
    ptr: 42.5,
    ptc: 64.9,
  },
  {
    manufacturer: "MICRO LABS",
    brand: "DOLO-650 TAB.",
    generic: "PARACETAMOL IP 650MG",
    ptr: 1.65,
    ptc: 2.25,
  },
  {
    manufacturer: "ARISTO PHARMA",
    brand: "PARACIP IV 100ML INFUSION",
    generic: "PARACETAMOL IP 1000MG / 100ML I.V.",
    ptr: 88.0,
    ptc: 210.0,
  },
  {
    manufacturer: "IPCA LABS",
    brand: "ZERODOL-SP TAB.",
    generic: "ACECLOFENAC 100MG + PARACETAMOL 325MG + SERRATIOPEPTIDASE 15MG",
    ptr: 8.95,
    ptc: 11.4,
  },
  {
    manufacturer: "IPCA LABS",
    brand: "ZERODOL-P TAB.",
    generic: "ACECLOFENAC IP 100MG + PARACETAMOL IP 325MG",
    ptr: 4.9,
    ptc: 6.45,
  },
  {
    manufacturer: "MACLEODS PHARMA",
    brand: "MEROMAC 1GM INJ.",
    generic: "MEROPENEM IP 1000MG I.V. INJECTION",
    ptr: 310.0,
    ptc: 695.0,
  },
  {
    manufacturer: "CIPLA LTD.",
    brand: "PIPTAZ 4.5GM INJ.",
    generic: "PIPERACILLIN IP 4000MG + TAZOBACTAM IP 500MG I.V.",
    ptr: 168.0,
    ptc: 342.0,
  },
  {
    manufacturer: "GLENMARK PHARMA",
    brand: "TELMA 40MG TAB.",
    generic: "TELMISARTAN IP 40MG",
    ptr: 11.6,
    ptc: 14.95,
  },
  {
    manufacturer: "USV PVT. LTD.",
    brand: "ECOSPRIN 75MG TAB.",
    generic: "ASPIRIN IP 75MG GASTRO-RESISTANT",
    ptr: 0.34,
    ptc: 0.42,
  },
  {
    manufacturer: "USV PVT. LTD.",
    brand: "GLYCOMET-GP 1 TAB.",
    generic: "GLIMEPIRIDE IP 1MG + METFORMIN HCL IP 500MG SR",
    ptr: 8.75,
    ptc: 11.2,
  },
  {
    manufacturer: "NOVO NORDISK",
    brand: "HUMAN MIXTARD 30/70 40IU VIAL",
    generic: "INSULIN HUMAN (BIPHASIC ISOPHANE) 40IU/ML 10ML",
    ptr: 138.4,
    ptc: 164.5,
  },
  {
    manufacturer: "SUN PHARMA",
    brand: "ROSUVAS 10MG TAB.",
    generic: "ROSUVASTATIN CALCIUM IP 10MG",
    ptr: 13.9,
    ptc: 17.8,
  },
  {
    manufacturer: "CIPLA LTD.",
    brand: "AZEE 500MG TAB.",
    generic: "AZITHROMYCIN IP 500MG",
    ptr: 19.2,
    ptc: 23.9,
  },
  {
    manufacturer: "CIPLA LTD.",
    brand: "MONTAIR-LC TAB.",
    generic: "MONTELUKAST SODIUM IP 10MG + LEVOCETIRIZINE IP 5MG",
    ptr: 15.8,
    ptc: 19.65,
  },
  {
    manufacturer: "CIPLA LTD.",
    brand: "BUDECORT 0.5MG RESPULES",
    generic: "BUDESONIDE IP 0.5MG / 2ML NEBULISER SUSPENSION",
    ptr: 21.4,
    ptc: 26.85,
  },
  {
    manufacturer: "ALKEM LABS",
    brand: "A TO Z NS TAB.",
    generic: "MULTIVITAMIN, MULTIMINERAL & ANTIOXIDANTS",
    ptr: 8.7,
    ptc: 11.1,
  },
  {
    manufacturer: "TORRENT PHARMA",
    brand: "SHELCAL 500 TAB.",
    generic: "ELEMENTAL CALCIUM 500MG + VITAMIN D3 IP 250IU",
    ptr: 7.45,
    ptc: 9.6,
  },
  {
    manufacturer: "ABBOTT INDIA",
    brand: "THYRONORM 50MCG TAB.",
    generic: "LEVOTHYROXINE SODIUM IP 50MCG",
    ptr: 1.52,
    ptc: 1.92,
  },
  {
    manufacturer: "DR. REDDY'S",
    brand: "OMEE 20MG CAP.",
    generic: "OMEPRAZOLE IP 20MG",
    ptr: 2.6,
    ptc: 3.35,
  },
  {
    manufacturer: "CADILA PHARMA",
    brand: "ACILOC 150MG TAB.",
    generic: "RANITIDINE IP 150MG",
    ptr: 1.18,
    ptc: 1.48,
  },
  {
    manufacturer: "NEON LABS",
    brand: "ADRENALIN 1MG/ML INJ.",
    generic: "ADRENALINE BITARTRATE IP 1MG/ML",
    ptr: 10.8,
    ptc: 12.1,
  },
  {
    manufacturer: "OTSUKA PHARMA",
    brand: "NS 0.9% 500ML I.V. BOTTLE",
    generic: "SODIUM CHLORIDE IP 0.9% W/V INTRAVENOUS INFUSION",
    ptr: 24.5,
    ptc: 38.0,
  },
];
