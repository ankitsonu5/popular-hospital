import { generatePageMetadata } from "@/lib/seoApi";
import PharmacyClient, {
  PharmacyLicenceItem,
  PharmacyPharmacistItem,
  PharmacyPriceMeta,
} from "./PharmacyClient";
import type { MedicinePriceItem } from "@/data/pharmacyData";

export const dynamic = "force-dynamic";

const SITE_URL = "https://www.popularhospital.in";

function getBackendBaseUrl() {
  if (process.env.BACKEND_API_URL) return process.env.BACKEND_API_URL;
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/api\/?$/, "");
  }
  return "http://localhost:5100";
}

export async function generateMetadata() {
  return generatePageMetadata("/pharmacy", {
    title:
      "Popular Medical Store | 24×7 Licensed Hospital Pharmacy & Medicine Price List — Varanasi & Mirzapur",
    description:
      "Official UPFSDA public disclosure of Popular Medical Store (Popular Hospital, Varanasi & Mirzapur). View Form 20 & Form 21 drug licence details, registered pharmacists, and transparent PTR/PTC medicine price list.",
    keywords: [
      "Popular Medical Store",
      "Popular Hospital Pharmacy",
      "24x7 Pharmacy Varanasi",
      "UPFSDA Medicine Price List",
      "Hospital Pharmacy Varanasi Mirzapur",
      "PTR PTC Medicine Price List",
      "Form 20 Form 21 Drug Licence",
    ],
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title:
        "Popular Medical Store | 24×7 Licensed Hospital Pharmacy — Popular Hospital",
      description:
        "View UPFSDA Form 20 & Form 21 pharmacy licence details, registered pharmacists, and transparent PTR/PTC medicine price list at Popular Hospital, Varanasi & Mirzapur.",
      url: `${SITE_URL}/pharmacy`,
      siteName: "Popular Hospital",
      type: "website",
      images: [
        {
          url: `${SITE_URL}/images/banners/pharmacy.png`,
          width: 1200,
          height: 630,
          alt: "Popular Medical Store — 24×7 Hospital Pharmacy",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title:
        "Popular Medical Store | 24×7 Licensed Hospital Pharmacy — Popular Hospital",
      description:
        "UPFSDA Form 20 & Form 21 drug licence details, registered pharmacists, and PTR/PTC medicine price list.",
      images: [`${SITE_URL}/images/banners/pharmacy.png`],
    },
    alternates: {
      canonical: `${SITE_URL}/pharmacy`,
    },
  });
}

async function fetchInitialPharmacyData(): Promise<{
  licences?: PharmacyLicenceItem[];
  pharmacists?: PharmacyPharmacistItem[];
  medicines?: MedicinePriceItem[];
  priceMeta?: PharmacyPriceMeta;
}> {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/pharmacy`, {
      cache: "no-store",
    });
    if (!res.ok) return {};
    return await res.json();
  } catch {
    return {};
  }
}

async function fetchPharmacySchemaOverride(): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/schemas/pharmacy`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.jsonLd || null;
  } catch {
    return null;
  }
}

export default async function PharmacyPage() {
  const [pharmacyData, customSchema] = await Promise.all([
    fetchInitialPharmacyData(),
    fetchPharmacySchemaOverride(),
  ]);

  const defaultSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Pharmacy",
        "@id": `${SITE_URL}/pharmacy#pharmacy`,
        name: "M/s Popular Medical Stores",
        url: `${SITE_URL}/pharmacy`,
        telephone: "+91-7800001895",
        image: `${SITE_URL}/images/banners/pharmacy.png`,
        openingHours: "Mo-Su 00:00-23:59",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Bazardiha, Kakarmatta, B.L.W. Road",
          addressLocality: "Varanasi",
          addressRegion: "Uttar Pradesh",
          postalCode: "221004",
          addressCountry: "IN",
        },
        parentOrganization: {
          "@type": "Hospital",
          name: "Popular Hospital",
          url: SITE_URL,
        },
      },
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/pharmacy#webpage`,
        url: `${SITE_URL}/pharmacy`,
        name: "Public Disclosure of Popular Medical Store Pharmacy",
        description:
          "UPFSDA Form 20 & Form 21 licence details, registered pharmacists, and medicine price list (PTR & PTC) for Popular Medical Store.",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/pharmacy#pharmacy` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Pharmacy",
            item: `${SITE_URL}/pharmacy`,
          },
        ],
      },
    ],
  };

  const jsonLd = customSchema || defaultSchema;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PharmacyClient
        initialLicences={pharmacyData.licences}
        initialPharmacists={pharmacyData.pharmacists}
        initialMedicines={pharmacyData.medicines}
        initialPriceMeta={pharmacyData.priceMeta}
      />
    </>
  );
}
