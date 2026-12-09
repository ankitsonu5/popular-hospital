import { generatePageMetadata } from "@/lib/seoApi";
import PharmacyClient from "./PharmacyClient";

export async function generateMetadata() {
  return generatePageMetadata("/pharmacy", {
    title:
      "Popular Medical Store | 24×7 Hospital Pharmacy Network — Varanasi & Mirzapur",
    description:
      "Popular Medical Store — 24×7 licensed hospital pharmacy network across BLW Varanasi, Bachhaon, Mirzapur, and City Hospital Sigra. Authentic medicines, cold-chain vaccines, and surgical consumables.",
    alternates: {
      canonical: "https://www.popularhospital.in/pharmacy",
    },
  });
}

export default function PharmacyPage() {
  return <PharmacyClient />;
}
