"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import {
  POPULAR_MEDICINE_PRICES,
  POPULAR_PRICE_LIST_META,
  REGISTERED_PHARMACISTS,
  MedicinePriceItem,
} from "@/data/pharmacyData";
import { getImageUrl } from "@/lib/api";
import "./pharmacy.css";
import { T } from "@/components/content/Editable";

const PAGE_SIZE = 25;

export interface PharmacyLicenceItem {
  _id?: string;
  pharmacyName: string;
  licensingAuthority: string;
  licensedAddress: string;
  form20Title: string;
  form20StatusBadge: string;
  form20NewLicenceNo: string;
  form20OldLicenceNo: string;
  form20CertificateNo: string;
  form20IssueDate: string;
  form20ValidityDate: string;
  form21Title: string;
  form21StatusBadge: string;
  form21NewLicenceNo: string;
  form21OldLicenceNo: string;
  form21CertificateNo: string;
  form21IssueDate: string;
  form21ValidityDate: string;
  certificateNo: string;
  retentionCertificateDate: string;
  retentionStatus: string;
  regulatoryRule: string;
}

export interface PharmacyPharmacistItem {
  _id?: string;
  name: string;
  qualification?: string;
  registrationNo?: string;
  image: string;
}

export interface PharmacyPriceMeta {
  updatedOn: string;
  note: string;
}

const DEFAULT_LICENCES: PharmacyLicenceItem[] = [
  {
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
  },
];

function formatInr(val: number): string {
  const num = Number(val);
  if (Number.isNaN(num)) return "—";
  return (
    "₹" +
    num.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

export default function PharmacyClient({
  initialLicences,
  initialPharmacists,
  initialMedicines,
  initialPriceMeta,
}: {
  initialLicences?: PharmacyLicenceItem[];
  initialPharmacists?: PharmacyPharmacistItem[];
  initialMedicines?: MedicinePriceItem[];
  initialPriceMeta?: PharmacyPriceMeta;
}) {
  const [licences, setLicences] = useState<PharmacyLicenceItem[]>(
    initialLicences ?? DEFAULT_LICENCES,
  );
  const [pharmacists, setPharmacists] = useState<PharmacyPharmacistItem[]>(
    initialPharmacists ?? REGISTERED_PHARMACISTS,
  );
  const [medicines, setMedicines] = useState<MedicinePriceItem[]>(
    initialMedicines ?? POPULAR_MEDICINE_PRICES,
  );
  const [priceMeta, setPriceMeta] = useState<PharmacyPriceMeta>(
    initialPriceMeta ?? {
      updatedOn: POPULAR_PRICE_LIST_META.updatedOn,
      note: POPULAR_PRICE_LIST_META.note,
    },
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Client-side fresh fetch so admin edits reflect immediately even on soft navigation
  useEffect(() => {
    let active = true;
    fetch(`/api-backend/pharmacy?t=${Date.now()}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (Array.isArray(data.licences)) setLicences(data.licences);
        if (Array.isArray(data.pharmacists)) setPharmacists(data.pharmacists);
        if (Array.isArray(data.medicines)) setMedicines(data.medicines);
        if (data.priceMeta) setPriceMeta(data.priceMeta);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const showToast = (message: string) => {
    setToastMessage(message);
    setToastVisible(true);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastVisible(false);
    }, 2800);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsFullscreen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFullscreen]);

  const handleCopyId = (value: string) => {
    if (!value) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(value)
        .then(() => {
          showToast("Copied ID: " + value);
        })
        .catch(() => {
          showToast("ID: " + value);
        });
    } else {
      showToast("ID: " + value);
    }
  };

  const filteredMedicines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return medicines;
    return medicines.filter(
      (item) =>
        item.brand.toLowerCase().includes(q) ||
        item.generic.toLowerCase().includes(q),
    );
  }, [searchQuery, medicines]);

  const total = filteredMedicines.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pageItems = filteredMedicines.slice(startIdx, startIdx + PAGE_SIZE);

  const showingText =
    total === 0
      ? `Showing 0 of ${medicines.length} items`
      : `Showing ${startIdx + 1}–${Math.min(startIdx + pageItems.length, total)} of ${total} items`;

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  return (
    <>
      <section
        className="relative overflow-hidden bg-[#0b1c43] text-white"
        style={{ fontFamily: '"Plus Jakarta Sans", "Segoe UI", sans-serif' }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(232,82,34,0.22),transparent_34%),linear-gradient(135deg,rgba(40,74,145,0.95),rgba(11,28,67,1))]" />
        <div className="relative mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-12 lg:py-14">
          <div className="flex flex-col justify-center">
            <p className="font-jakarta text-xs font-extrabold uppercase tracking-[0.22em] text-[#FFAB73]">
              <T k="pharmacy_banner_eyebrow" d={"24×7 Hospital Pharmacy"} />
            </p>
            <h1 className="mt-3 max-w-3xl font-jakarta text-3xl font-black leading-tight tracking-normal sm:text-4xl lg:text-5xl">
              <T k="pharmacy_banner_title" d={"Popular Medical Store Pharmacy"} />
            </h1>
            <p className="mt-4 max-w-2xl text-base font-medium leading-7 text-white/78 sm:text-lg">
              <T
                k="pharmacy_banner_desc"
                d={"24×7 licensed hospital pharmacy of Popular Medicare Ltd. across Varanasi and Mirzapur — view UPFSDA Form 20 & Form 21 licence details, registered pharmacists, and transparent PTR/PTC medicine prices."}
              />
            </p>
          </div>
        </div>
      </section>

      <div className="pharmacy-theme-root">
      {/* UPFSDA Public Disclosure Card */}
      <section
        className="disclosure-section"
        id="public-disclosure"
        aria-labelledby="disclosure-heading"
      >
        <div className="container">
          <div className="disclosure-card">
            <div className="disclosure-accent-bar" aria-hidden="true" />
            <div className="disclosure-body">
              <span className="disclosure-icon" aria-hidden="true">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
                  <path d="m8.5 8.5 7 7" />
                </svg>
              </span>
              <div className="disclosure-content">
                <h2 className="disclosure-title" id="disclosure-heading"><T k="pharmacy_a95a20" d={"Public Disclosure of Popular Medical Store Pharmacy"} /></h2>
                <p className="disclosure-lead"><T k="pharmacy_3bbe77" d={"Licence and medicine price information of Popular Medical Store (A Unit of Popular Medicare Ltd.) across our Varanasi and Mirzapur hospital branches, published for public awareness."} /></p>
                <p className="disclosure-order-pill">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
                    <path d="M14 2v5a1 1 0 0 0 1 1h5" />
                    <path d="M10 9H8" />
                    <path d="M16 13H8" />
                    <path d="M16 17H8" />
                  </svg>
                  <span><T k="pharmacy_80784d" d={"UPFSDA Order No. FSDA/Drug/2026–27/838, dated 01/10/2026"} /></span>
                </p>
                <nav
                  className="disclosure-nav"
                  aria-label="On this page"
                  data-no-edit="true"
                >
                  <a href="#licenses" className="disclosure-pill-link">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      aria-hidden="true"
                    >
                      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                    Licence
                  </a>
                  <a href="#pharmacists" className="disclosure-pill-link">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      aria-hidden="true"
                    >
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                      <path d="M16 3.128a4 4 0 0 1 0 7.744" />
                      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                      <circle cx="9" cy="7" r="4" />
                    </svg>
                    Pharmacists
                  </a>
                  <a href="#price-list" className="disclosure-pill-link">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      aria-hidden="true"
                    >
                      <path d="M6 3h12" />
                      <path d="M6 8h12" />
                      <path d="m6 13 8.5 8" />
                      <path d="M6 13h3" />
                      <path d="M9 13c6.667 0 6.667-10 0-10" />
                    </svg>
                    Price list
                  </a>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pharmacy & Licence Details Section */}
      <section
        className="section"
        id="licenses"
        aria-labelledby="licence-heading"
      >
        <div className="container">
          <div className="section-header" style={{ marginBottom: "1.25rem" }}>
            <h2 className="section-title" id="licence-heading"><T k="pharmacy_348692" d={"Pharmacy & Licence Details"} /></h2>
            <p className="section-desc"><T k="pharmacy_631a8e" d={"Statutory Form 20 and Form 21 drug licence details issued by Food Safety and Drug Administration, UP (District - Varanasi) under the Drugs and Cosmetics Act, 1940 & Rules, 1945."} /></p>
          </div>

          <div style={{ display: "grid", gap: "1.5rem" }} data-no-edit="true">
            {licences.map((lic, idx) => (
              <div
                className="upfsda-licence-card"
                id={idx === 0 ? "homeLicenceCard" : undefined}
                key={lic._id || `${lic.pharmacyName}-${idx}`}
              >
                <dl className="upfsda-premises-grid">
                  <div>
                    <dt className="upfsda-dl-label">Name of the pharmacy</dt>
                    <dd className="upfsda-dl-value">{lic.pharmacyName}</dd>
                  </div>
                  <div>
                    <dt className="upfsda-dl-label">Licensing authority</dt>
                    <dd className="upfsda-dl-value">{lic.licensingAuthority}</dd>
                  </div>
                  <div>
                    <dt className="upfsda-dl-label">
                      Address of the licensed premises
                    </dt>
                    <dd className="upfsda-dl-value">{lic.licensedAddress}</dd>
                  </div>
                </dl>

                <div className="upfsda-forms-grid">
                  <div className="upfsda-form-box">
                    <p className="upfsda-form-title">
                      <span>{lic.form20Title || "Form 20"}</span>
                      {lic.form20StatusBadge && (
                        <span className="status-badge">
                          {lic.form20StatusBadge}
                        </span>
                      )}
                    </p>
                    <dl className="upfsda-form-dl">
                      <div className="span-2">
                        <dt className="upfsda-dl-label">New Licence No.</dt>
                        <dd className="upfsda-dl-value">
                          <button
                            type="button"
                            className="copy-id-btn"
                            title="Click to copy Form 20 Licence No."
                            onClick={(e) =>
                              handleCopyId(
                                e.currentTarget.textContent?.trim() ||
                                  lic.form20NewLicenceNo,
                              )
                            }
                          >
                            <span className="mono">{lic.form20NewLicenceNo}</span>
                          </button>
                        </dd>
                      </div>
                      <div>
                        <dt className="upfsda-dl-label">Old Licence No.</dt>
                        <dd className="upfsda-dl-value mono">
                          {lic.form20OldLicenceNo}
                        </dd>
                      </div>
                      <div>
                        <dt className="upfsda-dl-label">Certificate No.</dt>
                        <dd className="upfsda-dl-value mono">
                          {lic.form20CertificateNo}
                        </dd>
                      </div>
                      <div>
                        <dt className="upfsda-dl-label">Licence Issue Date</dt>
                        <dd className="upfsda-dl-value mono">
                          {lic.form20IssueDate}
                        </dd>
                      </div>
                      <div>
                        <dt className="upfsda-dl-label">Licence Validity</dt>
                        <dd className="upfsda-dl-value mono">
                          {lic.form20ValidityDate}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="upfsda-form-box">
                    <p className="upfsda-form-title">
                      <span>{lic.form21Title || "Form 21"}</span>
                      {lic.form21StatusBadge && (
                        <span className="status-badge">
                          {lic.form21StatusBadge}
                        </span>
                      )}
                    </p>
                    <dl className="upfsda-form-dl">
                      <div className="span-2">
                        <dt className="upfsda-dl-label">New Licence No.</dt>
                        <dd className="upfsda-dl-value">
                          <button
                            type="button"
                            className="copy-id-btn"
                            title="Click to copy Form 21 Licence No."
                            onClick={(e) =>
                              handleCopyId(
                                e.currentTarget.textContent?.trim() ||
                                  lic.form21NewLicenceNo,
                              )
                            }
                          >
                            <span className="mono">{lic.form21NewLicenceNo}</span>
                          </button>
                        </dd>
                      </div>
                      <div>
                        <dt className="upfsda-dl-label">Old Licence No.</dt>
                        <dd className="upfsda-dl-value mono">
                          {lic.form21OldLicenceNo}
                        </dd>
                      </div>
                      <div>
                        <dt className="upfsda-dl-label">Certificate No.</dt>
                        <dd className="upfsda-dl-value mono">
                          {lic.form21CertificateNo}
                        </dd>
                      </div>
                      <div>
                        <dt className="upfsda-dl-label">Licence Issue Date</dt>
                        <dd className="upfsda-dl-value mono">
                          {lic.form21IssueDate}
                        </dd>
                      </div>
                      <div>
                        <dt className="upfsda-dl-label">Licence Validity</dt>
                        <dd className="upfsda-dl-value mono">
                          {lic.form21ValidityDate}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                <dl className="upfsda-extra-strip">
                  <div>
                    <dt className="upfsda-dl-label">Certificate No.</dt>
                    <dd className="upfsda-dl-value mono">{lic.certificateNo}</dd>
                  </div>
                  <div>
                    <dt className="upfsda-dl-label">
                      Retention Certificate Date
                    </dt>
                    <dd className="upfsda-dl-value mono">
                      {lic.retentionCertificateDate}
                    </dd>
                  </div>
                  <div>
                    <dt className="upfsda-dl-label">Retention Status</dt>
                    <dd className="upfsda-dl-value">{lic.retentionStatus}</dd>
                  </div>
                  <div>
                    <dt className="upfsda-dl-label">Regulatory Rule</dt>
                    <dd className="upfsda-dl-value">{lic.regulatoryRule}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Registered Pharmacists Section */}
      <section
        className="section"
        id="pharmacists"
        aria-labelledby="pharmacist-heading"
      >
        <div className="container">
          <div className="section-header" style={{ marginBottom: "1.5rem" }}>
            <h2 className="section-title" id="pharmacist-heading"><T k="pharmacy_10c8b5" d={"Registered Pharmacists"} /></h2>
            <p className="section-desc"><T k="pharmacy_6a389b" d={"Pharmacy team & UP State Pharmacy Council registered pharmacists at Popular Medical Store."} /></p>
          </div>

          <ul className="fatima-pharmacists-grid" data-no-edit="true">
            {pharmacists.map((p, idx) => (
              <li
                className="fatima-pharmacist-card"
                key={p._id || `${p.name}-${idx}`}
              >
                <div className="fatima-portrait-box">
                  {p.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getImageUrl(p.image)}
                      alt={p.name}
                      width={480}
                      height={600}
                    />
                  ) : (
                    <span>{p.name?.charAt(0) || "P"}</span>
                  )}
                </div>
                <div>
                  <p className="fatima-pharmacist-name">{p.name}</p>
                  {p.qualification && (
                    <p className="fatima-pharmacist-qual">{p.qualification}</p>
                  )}
                  {p.registrationNo && (
                    <p className="fatima-pharmacist-reg">
                      <span>Registration No.: </span>
                      <span>{p.registrationNo}</span>
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* UPFSDA Medicine Price List Section */}
      <section
        className="section section-alt"
        id="price-list"
        aria-labelledby="price-list-heading"
      >
        <div className="container">
          <div className="section-header" style={{ marginBottom: "1.25rem" }}>
            <h2 className="section-title" id="price-list-heading"><T k="pharmacy_94b1d6" d={"Medicine Price List"} /></h2>
            <p className="section-desc"><T k="pharmacy_97f328" d={"Search by brand or generic drug name."} /></p>
          </div>

          <div
            className={`price-list-panel${isFullscreen ? " is-fullscreen" : ""}`}
            id="priceListPanel"
            data-no-edit="true"
          >
            <form
              id="priceSearchForm"
              className="price-search-form"
              role="search"
              onSubmit={handleSearchSubmit}
            >
              <div className="price-search-wrap">
                <label htmlFor="priceSearchInput" className="sr-only">
                  Search by brand or generic drug name
                </label>
                <input
                  type="text"
                  id="priceSearchInput"
                  className="price-search-input"
                  placeholder="Search by brand or generic drug name..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                />
              </div>
              <button type="submit" className="price-search-submit">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.34-4.34" />
                </svg>
                Search
              </button>
              <button
                type="button"
                id="priceFullscreenBtn"
                className="price-fullscreen-pill"
                aria-pressed={isFullscreen}
                onClick={() => setIsFullscreen((prev) => !prev)}
              >
                {isFullscreen ? "Exit full screen" : "Full screen"}
              </button>
            </form>

            <div className="price-meta-bar" aria-live="polite">
              <span id="priceShowingCount">{showingText}</span>
              <span id="priceUpdatedOn">
                Prices as on {priceMeta.updatedOn}
              </span>
            </div>
            <p className="price-gst-line">{priceMeta.note}</p>

            <div className="price-pagination">
              <button
                type="button"
                id="pricePrevBtn"
                className="price-page-btn"
                aria-label="Previous page"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                &#8249; Previous
              </button>
              <span className="price-page-label" id="pricePageInfo">
                Page {safePage} of {totalPages}
              </span>
              <button
                type="button"
                id="priceNextBtn"
                className="price-page-btn"
                aria-label="Next page"
                disabled={safePage >= totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
              >
                Next &#8250;
              </button>
            </div>

            <div
              className="price-table-wrap"
              tabIndex={0}
              role="region"
              aria-label="Medicine Price List Table"
            >
              <table className="price-table">
                <thead>
                  <tr>
                    <th>Generic Drug Name</th>
                    <th>Brand Name</th>
                    <th className="num">PTR – Price to Retail (Hospital)</th>
                    <th className="num">PTC – Price to Consumer</th>
                  </tr>
                </thead>
                <tbody id="priceTableBody">
                  {pageItems.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="price-empty-row">
                        No matching medicines found. Try another brand or
                        generic drug name.
                      </td>
                    </tr>
                  ) : (
                    pageItems.map((item, idx) => (
                      <tr key={`${startIdx + idx}-${item.brand}`}>
                        <td className="price-generic">{item.generic}</td>
                        <td className="price-brand">{item.brand}</td>
                        <td className="price-num mono">
                          {formatInr(item.ptr)}
                        </td>
                        <td className="price-num price-ptc mono">
                          {formatInr(item.ptc)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="ptr-legend-card">
            <p><T k="pharmacy_c96612" d={"Price to Retail (PTR) is the price at which the hospital pharmacy purchases the medicine from the manufacturer or marketer."} /></p>
            <p><T k="pharmacy_4291f5" d={"Price to Consumer (PTC) is the price fixed by the hospital pharmacy for selling the medicine to the patient."} /></p>
            <p className="ptr-legend-bold"><T k="pharmacy_ee1598" d={"Prices are per unit. GST is not included."} /></p>
          </div>
        </div>
      </section>

      {/* Pre-Footer CTA & Popular Hospital Network Stats */}
      <section
        className="popular-prefooter"
        aria-label="Connect with Popular Hospital and Medical Store"
      >
        <div className="popular-cta-band">
          <div className="container popular-cta-inner">
            <div className="popular-cta-copy">
              <p className="popular-cta-eyebrow"><T k="pharmacy_af41ca" d={"Get in touch today"} /></p>
              <h2 className="popular-cta-title"><T k="pharmacy_85b1d6" d={"Your health is our top priority."} />{" "}
                <span><T k="pharmacy_3c2279" d={"Book your appointment or call our 24×7 pharmacy helpline."} /></span>
              </h2>
            </div>
            <div className="popular-cta-actions">
              <Link href="/book" className="popular-cta-btn">
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg><T k="pharmacy_003d87" d={"Book Appointment"} /></Link>
              <a href="tel:+917800001895" className="popular-phone-btn">
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg><T k="pharmacy_951297" d={"+91-7800001895"} /></a>
            </div>
          </div>
        </div>

        <div className="popular-trust-strip">
          <div className="container">
            <ul className="popular-trust-grid">
              <li className="popular-trust-item">
                <span className="popular-trust-icon" aria-hidden="true">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="8" r="6" />
                    <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
                  </svg>
                </span>
                <div>
                  <div className="popular-trust-val"><T k="pharmacy_859a7b" d={"32+"} /></div>
                  <div className="popular-trust-label"><T k="pharmacy_09c6b1" d={"Years of Service"} /></div>
                </div>
              </li>
              <li className="popular-trust-item">
                <span className="popular-trust-icon" aria-hidden="true">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                  </svg>
                </span>
                <div>
                  <div className="popular-trust-val"><T k="pharmacy_c41127" d={"24/7"} /></div>
                  <div className="popular-trust-label"><T k="pharmacy_73e348" d={"Emergency Pharmacy"} /></div>
                </div>
              </li>
              <li className="popular-trust-item">
                <span className="popular-trust-icon" aria-hidden="true">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </span>
                <div>
                  <div className="popular-trust-val"><T k="pharmacy_1b6453" d={"4"} /></div>
                  <div className="popular-trust-label"><T k="pharmacy_14928c" d={"Pharmacy Branches"} /></div>
                </div>
              </li>
              <li className="popular-trust-item">
                <span className="popular-trust-icon" aria-hidden="true">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                </span>
                <div>
                  <div className="popular-trust-val"><T k="pharmacy_d6537c" d={"450+"} /></div>
                  <div className="popular-trust-label"><T k="pharmacy_eedb18" d={"Hospital Beds"} /></div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Toast Notification */}
      <div
        className={`toast${toastVisible ? " show" : ""}`}
        id="toast"
        role="status"
        aria-live="polite"
      >
        {toastMessage}
      </div>
    </div>
    </>
  );
}
