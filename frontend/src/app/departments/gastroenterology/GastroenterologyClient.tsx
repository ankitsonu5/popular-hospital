"use client";

import Image from "next/image";
import Link from "next/link";
import DepartmentMedicalExperts from "@/components/DepartmentMedicalExperts";
import { CImage, T } from "@/components/content/Editable";
import DepartmentHero from "@/components/DepartmentHero";

/* ─── Data ─── */

const facilities = [
  "Upper & Lower GI Endoscopy",
  "Colonoscopy",
  "Gastroscopy",
  "B.D Stone(ERCP)",
  "Oesophageal & Rectal Dilation",
  "Biliary Stenting, Oesophageal Stenting",
];

const conditions = [
  "Acid Reflux (GERD)",
  "Chronic Constipation",
  "Irritable Bowel Syndrome (IBS)",
  "Fatty Liver Disease",
  "Gallstones",
  "Crohn's Disease",
  "Ulcerative Colitis",
  "Pancreatitis",
  "Hemorrhoids",
  "Celiac Disease",
  "Hepatitis B & C",
  "Cirrhosis of Liver",
];

interface DoctorCard {
  name: string;
  qualifications: string;
  designation?: string;
  slug: string;
  image: string;
}

const facilityIcons = [
  <svg
    key={0}
    className="w-6 h-6"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.8}
      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
    />
  </svg>,
  <svg
    key={1}
    className="w-6 h-6"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.8}
      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
    />
  </svg>,
  <svg
    key={2}
    className="w-6 h-6"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.8}
      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.8}
      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
    />
  </svg>,
  <svg
    key={3}
    className="w-6 h-6"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.8}
      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
    />
  </svg>,
  <svg
    key={4}
    className="w-6 h-6"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.8}
      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
    />
  </svg>,
  <svg
    key={5}
    className="w-6 h-6"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.8}
      d="M13 10V3L4 14h7v7l9-11h-7z"
    />
  </svg>,
];

/* ─── Page ─── */

export default function GastroenterologyClient({
  doctors,
}: {
  doctors: DoctorCard[];
}) {
  return (
    <main className="min-h-screen bg-white overflow-x-hidden">
      {/* ═══════ HERO SECTION ═══════ */}
      <DepartmentHero
        eyebrow="Comprehensive Digestive & Liver Care"
        h1Prefix="Department of"
        h1Highlight={<T k="departments-gastroenterology_a30000" d={"Gastroenterology & Hepatology"} />}
        subtitle="Expert care in Varanasi for liver, stomach, pancreas, and GI disorders with advanced Endoscopy, ERCP, and therapeutic GI procedures."
        highlights={["Advanced Endoscopy","ERCP & Colonoscopy","Liver & Pancreas Care","24×7 GI Bleed Support"]}
        emergencyLabel="24x7 Gastro Helpline: +91-7800001895"
        image={
          <CImage
            k="departments-gastroenterology_6d3a4a"
            src="/images/banners/gastroenterology.png"
            alt="Gastroenterology Banner"
            fill
            sizes="320px"
            priority
            className="object-cover object-right"
          />
        }
        callbackDepartment="Gastroenterology"
        specialitySlug="gastroenterology"
        teamLabel="Gastroenterology"
        searchPlaceholder="Search for Gastroenterologists"
      />

      {/* ═══════ OUR MEDICAL EXPERTS (DIRECTLY UNDER BANNER) ═══════ */}
      <DepartmentMedicalExperts doctors={doctors} />


      {/* ═══════ CONTENT SECTION ═══════ */}
      <section className="py-16 xl:py-10 2xl:py-20 bg-white">
        <div className="mx-auto w-full max-w-5xl 2xl:max-w-7xl px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Left Content */}
            <div className="lg:col-span-12 space-y-12">
              {/* Department Intro */}
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-1 h-8 rounded-full bg-[#1e3a8a] inline-block" />
                  <h2 className="text-2xl md:text-3xl 2xl:text-4xl font-bold text-[#0b1c43] font-heading"><T k="departments-gastroenterology_4c5284" d={"Department of"} />{" "}
                    <span className="text-[#1e3a8a]"><T k="departments-gastroenterology_aba2a5" d={"Gastroenterology"} /></span>
                  </h2>
                </div>
                <div className="h-[2px] w-full bg-gradient-to-r from-blue-100 to-transparent mb-6" />
                <p className="text-gray-700 leading-relaxed text-base md:text-[15px] font-medium"><T k="departments-gastroenterology_d2a799" d={"The Dept. of Gastroenterology and liver services has the input of the best medical and surgical gastroenterologists. Interventional Endoscopy relating to the biliary tract and management of complications of portal hypertension. In addition to Oesophageal and Rectal dilation, Colonic Polypectomics and the placement of feeding gastrostomies, Oesophageal stents continues to expand and comprises a greater percentage of the total endoscopy work of the department."} /></p>
              </div>

              {/* Facilities */}
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-1 h-8 rounded-full bg-[#1e3a8a] inline-block" />
                  <h2 className="text-2xl md:text-3xl 2xl:text-4xl font-bold text-[#0b1c43] font-heading"><T k="departments-gastroenterology_280e31" d={"Department Facilities"} /></h2>
                </div>
                <div className="h-[2px] w-full bg-gradient-to-r from-blue-100 to-transparent mb-6" />
                <div className="space-y-4">
                <p className="font-semibold text-[#0b1c43] bg-blue-50 p-4 md:p-5 rounded-xl border border-blue-100/60 mb-6 text-left shadow-sm"><T k="departments-gastroenterology_eb7346" d={"Popular Hospital is widely recognized as the "} /><strong><T k="departments-gastroenterology_8fd015" d={"best Gastroenterology & Hepatology hospital in Varanasi"} /></strong><T k="departments-gastroenterology_4d7c26" d={". We are committed to delivering world-class healthcare and advanced medical facilities to patients across "} /><strong><T k="departments-gastroenterology_200859" d={"Purvanchal"} /></strong><T k="departments-gastroenterology_4f4133" d={" and "} /><strong><T k="departments-gastroenterology_81b1a8" d={"Uttar Pradesh"} /></strong>.
                </p>
                  {facilities.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-[#1e3a8a] text-white flex items-center justify-center mt-0.5">
                        {facilityIcons[idx]}
                      </div>
                      <p className="text-gray-700 leading-relaxed text-base md:text-[15px] font-medium mt-2">
                        {item}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ═══════ CONDITIONS WE TREAT ═══════ */}
      <section className="py-16 xl:py-12 2xl:py-20 bg-slate-50">
        <div className="mx-auto w-full max-w-5xl 2xl:max-w-7xl px-4">
          <div className="flex items-center gap-3 mb-2">
            <span className="w-1 h-8 rounded-full bg-[#1e3a8a] inline-block" />
            <h2 className="text-2xl md:text-3xl 2xl:text-4xl font-bold text-[#0b1c43] font-heading"><T k="departments-gastroenterology_c18ad5" d={"Conditions We "} /><span className="text-[#1e3a8a]"><T k="departments-gastroenterology_e80f05" d={"Treat"} /></span>
            </h2>
          </div>
          <div className="h-[2px] w-full bg-gradient-to-r from-blue-100 to-transparent mb-8" />
          <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {conditions.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-gray-700 text-[15px] font-medium"
              >
                <span className="mt-1 flex-shrink-0 w-5 h-5 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1e3a8a] inline-block" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
