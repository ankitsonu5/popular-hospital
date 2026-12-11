"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Check } from "lucide-react";
import DepartmentMedicalExperts from "@/components/DepartmentMedicalExperts";
import { CImage, T } from "@/components/content/Editable";
import DepartmentHero from "@/components/DepartmentHero";

/* ─── Data ─── */

const introParas = [
  "Neurosurgery is a speciality of surgery that involves surgical treatment of the disorders of the brain, spinal cord, and the peripheral nerves. With the advent of microsurgery techniques and ultra-modern technology, neurosurgery has grown from making burr holes in the skull for mere lifesaving in the olden days to the most complex surgical procedures involving the brain, spinal cord, and the nerves.",
  "Neurosurgery is one of the most challenging specialties in the field of medicine, which deals with the diseases of the Brain, Skull, Spinal Cord and Spinal Column as well as the Peripheral Nerves. Advances In Neurosurgical Techniques along with the latest technological innovation in tools and equipments have resulted in excellent treatment outcome. Minimally Invasive and Endoscopic Neurosurgery contributes to a much shorter Hospital stay, better patient comfort while maximising the efficacy of the procedure. With the availability of a qualified and highly experienced team and latest state-of-the-art equipments We are committed to provide excellent results in Neuro surgical Procedures.",
  "The Centre of Neuro and Spine Surgery is well supported by experienced NeurologistAnesthesiolologists, Critical Care Specialists, Radiologists, Pathologists and Rehabilitation therapists.",
  "Popular Hospital is the only centre in this region where endoscopic spine surgery is being done successfully.",
];

const peripheralNerveList = [
  "Peripheral Nerve Injury including Brachial Plexus Injury",
  "Release of Nerve Entrapments",
  "Peripheral Nerve Tumors",
];

const brainSurgeryList = [
  "Head Injury",
  "Stroke with Intracranial Bleeding",
  "Microsurgical Excision of Brain Tumours",
  "Endoscopic Treatment of Hydrocephalus",
  "Clipping of Intracranial Aneurysm and excision of AVM'S",
  "Transsphenoidal Endoscopic/ Microscopic excision Pituitary Tumors",
  "Microvascular decompression for Trigeminal Neuralgia",
];

const spinalSurgeryList = [
  "Spinal Trauma",
  "Microsurgical Excision of Spinal Cord Tumours",
  "Cervical and Lumber Microdiscectomy",
  "Cervical Disc Replacement",
  "Endoscopic Discectomy",
  "Spinal Decompression and Fusion",
  "Minimally Invasive Spinal Surgery for Listhesis",
  "Kyphoplasty and Vertebroplasty",
];

// Doctors data is now fetched from the backend and passed as a prop

/* ─── Components ─── */
const SectionHeader = ({
  title,
  highlight,
}: {
  title: string;
  highlight?: string;
}) => (
  <div className="mb-6 2xl:mb-8">
    <h2 className="text-3xl 2xl:text-4xl font-bold text-[#0b1c43] font-heading">
      {title} <span className="text-[#1e3a8a]">{highlight}</span>
    </h2>
    <div className="flex items-center gap-2 mt-2">
      <div className="w-2 h-2 rounded-full bg-[#1e3a8a]" />
      <div className="h-[2px] w-12 bg-gray-300" />
    </div>
  </div>
);

const ListItem = ({ text }: { text: string }) => (
  <li className="group flex min-h-[64px] items-start gap-3 rounded-2xl border border-slate-100 bg-white p-4 text-base font-semibold text-slate-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E85222]/30 hover:shadow-md md:text-lg 2xl:text-xl">
    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E85222]/10 text-sm font-black text-[#E85222] transition-colors group-hover:bg-[#E85222] group-hover:text-white">
      <Check className="w-4 h-4" />
    </span>
    <span className="leading-relaxed">{text}</span>
  </li>
);

/* ─── Page ─── */

export default function NeurosurgeryClient({ doctors }: { doctors: any[] }) {
  return (
    <main className="min-h-screen bg-white">
      {/* ═══════ HERO ═══════ */}
      <DepartmentHero
        eyebrow="Precision Brain & Spine Care"
        h1Prefix="Department of"
        h1Highlight={<T k="departments-neurosurgery_2e0769" d={"Neurosurgery"} />}
        subtitle="Advanced microsurgical and endoscopic brain & spine surgery in Varanasi for head injuries, brain tumours, aneurysms, and slipped disc."
        highlights={["Endoscopic Spine Surgery","Microsurgical Brain Care","Head Injury & Trauma","24×7 Neuro ICU"]}
        emergencyLabel="24x7 Neuro Emergency: +91-7800001895"
        image={
          <CImage
            k="departments-neurosurgery_fec49c"
            src="/images/banners/neurosurgery.png"
            alt="Neurosurgery Banner"
            fill
            sizes="320px"
            priority
            className="object-cover object-right"
          />
        }
        callbackDepartment="Neurosurgery"
        specialitySlug="neurosurgery"
        teamLabel="Neurosurgery"
        searchPlaceholder="Search for Neurosurgeons"
      />

      {/* ═══════ OUR MEDICAL EXPERTS (DIRECTLY UNDER BANNER) ═══════ */}
      <DepartmentMedicalExperts doctors={doctors} />


      {/* ═══════ CONTENT SECTION ═══════ */}
      <section className="pt-16 pb-6 xl:pt-10 2xl:pt-20 2xl:pb-12 bg-gray-50/50">
        <div className="mx-auto w-full max-w-5xl 2xl:max-w-7xl px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Left Content (8 cols) */}
            <div className="lg:col-span-12">
              <SectionHeader title="Department of" highlight="Neurosurgery" />
              <div className="prose prose-blue max-w-none text-gray-800 space-y-4 mb-10 leading-relaxed text-base md:text-lg xl:text-[15px] 2xl:text-xl font-medium text-justify">
                {introParas.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>

          </div>

          <div className="mt-12">
            <div className="p-6 sm:p-7 pb-0">
              <SectionHeader title="Service" highlight="Offered:" />
              <p className="rounded-2xl border-l-4 border-[#E85222] px-5 py-4 text-base font-semibold leading-relaxed text-slate-700 md:text-lg 2xl:text-xl"><T k="departments-neurosurgery_8ab9e4" d={"We at Popular Hospital successfully provide all Neurosurgical solutions under one roof."} /></p>
            </div>

            <div className="p-6 sm:p-7">
              <SectionHeader title="Peripheral Nerve" highlight="Surgery:" />
              <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {peripheralNerveList.map((item, idx) => (
                  <ListItem key={idx} text={item} />
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════ BRAIN SURGERY SECTION ═══════ */}
      <section className="pt-8 pb-20 xl:pb-12 2xl:pb-24 bg-white overflow-hidden">
        <div className="mx-auto w-full max-w-5xl 2xl:max-w-7xl px-4">
          <div className="grid grid-cols-1 items-center gap-10 rounded-[30px] border border-slate-100 bg-[#fbfdff] p-6 shadow-[0_24px_70px_-55px_rgba(15,23,42,0.6)] sm:p-8 lg:grid-cols-2 lg:gap-16">
            <div className="order-2 lg:order-1">
              <SectionHeader title="Brain" highlight="Surgery:" />
              <ul className="mt-6 grid grid-cols-1 gap-4">
                {brainSurgeryList.map((item, idx) => (
                  <ListItem key={idx} text={item} />
                ))}
              </ul>
            </div>

            <div className="order-1 lg:order-2 relative">
              <div className="relative mx-auto aspect-[4/3] w-full max-w-md">
                <div className="absolute -inset-3 rounded-[32px] bg-gradient-to-br from-[#eaf3ff] via-white to-[#fff1eb]" />
                <div className="relative h-full w-full overflow-hidden rounded-[28px] border-4 border-white shadow-2xl">
                  <CImage k="departments-neurosurgery_e67541"
                    src="/images/departments-images/brain_surgery.jpg"
                    alt="Brain Surgery Technology"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════ SPINAL SURGERY SECTION ═══════ */}
      <section className="py-20 xl:py-12 2xl:py-24 bg-gray-50 overflow-hidden">
        <div className="mx-auto w-full max-w-5xl 2xl:max-w-7xl px-4">
          <div className="grid grid-cols-1 items-center gap-10 rounded-[30px] border border-slate-100 bg-white p-6 shadow-[0_24px_70px_-55px_rgba(15,23,42,0.6)] sm:p-8 lg:grid-cols-2 lg:gap-16">
            <div className="relative">
              <div className="relative mx-auto aspect-[4/3] w-full max-w-md">
                <div className="absolute -inset-3 rounded-[32px] bg-gradient-to-br from-[#fff1eb] via-white to-[#eaf3ff]" />
                <div className="relative h-full w-full overflow-hidden rounded-[28px] border-4 border-white shadow-2xl">
                  <CImage k="departments-neurosurgery_b579ca"
                    src="/images/departments-images/spinal_surgery_realistic.jpeg"
                    alt="Spinal Surgery Model"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            </div>

            <div>
              <SectionHeader title="Spinal" highlight="Surgery:" />
              <ul className="mt-6 grid grid-cols-1 gap-4">
                {spinalSurgeryList.map((item, idx) => (
                  <ListItem key={idx} text={item} />
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
