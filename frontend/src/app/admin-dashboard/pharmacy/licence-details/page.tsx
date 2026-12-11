"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Save,
  Trash2,
  Loader2,
  ExternalLink,
  ShieldCheck,
  X,
  AlertTriangle,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

const API_URL = "/api-backend";

interface PharmacyLicence {
  _id: string;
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
  sortOrder: number;
  isActive: boolean;
}

const EMPTY_LICENCE: Omit<PharmacyLicence, "_id"> = {
  pharmacyName: "",
  licensingAuthority: "Food Safety & Drug Administration, UP (District - Varanasi)",
  licensedAddress: "",
  form20Title: "Form 20",
  form20StatusBadge: "",
  form20NewLicenceNo: "",
  form20OldLicenceNo: "",
  form20CertificateNo: "",
  form20IssueDate: "",
  form20ValidityDate: "",
  form21Title: "Form 21",
  form21StatusBadge: "",
  form21NewLicenceNo: "",
  form21OldLicenceNo: "",
  form21CertificateNo: "",
  form21IssueDate: "",
  form21ValidityDate: "",
  certificateNo: "",
  retentionCertificateDate: "",
  retentionStatus: "",
  regulatoryRule: "Rule 63, Drugs & Cosmetics Rules, 1945",
  sortOrder: 1,
  isActive: true,
};

function authHeaders(json = true): Record<string, string> {
  const token = sessionStorage.getItem("admin_token") || "";
  return json
    ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
    : { Authorization: `Bearer ${token}` };
}

function LicenceFields({
  data,
  onChange,
}: {
  data: Omit<PharmacyLicence, "_id">;
  onChange: (field: keyof Omit<PharmacyLicence, "_id">, val: string | number | boolean) => void;
}) {
  const inputCls =
    "w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] bg-white";
  const labelCls =
    "block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1";

  return (
    <div className="space-y-5">
      {/* Premises Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div>
          <label className={labelCls}>Name of the pharmacy *</label>
          <input
            type="text"
            value={data.pharmacyName}
            onChange={(e) => onChange("pharmacyName", e.target.value)}
            className={inputCls}
            required
          />
        </div>
        <div>
          <label className={labelCls}>Licensing authority</label>
          <input
            type="text"
            value={data.licensingAuthority}
            onChange={(e) => onChange("licensingAuthority", e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Address of licensed premises</label>
          <input
            type="text"
            value={data.licensedAddress}
            onChange={(e) => onChange("licensedAddress", e.target.value)}
            className={inputCls}
          />
        </div>
      </div>

      {/* Form 20 & Form 21 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Form 20 */}
        <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Form 20 Heading</label>
              <input
                type="text"
                value={data.form20Title}
                onChange={(e) => onChange("form20Title", e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Status Badge</label>
              <input
                type="text"
                value={data.form20StatusBadge}
                onChange={(e) => onChange("form20StatusBadge", e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>New Licence No.</label>
            <input
              type="text"
              value={data.form20NewLicenceNo}
              onChange={(e) => onChange("form20NewLicenceNo", e.target.value)}
              className={`${inputCls} font-mono`}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Old Licence No.</label>
              <input
                type="text"
                value={data.form20OldLicenceNo}
                onChange={(e) => onChange("form20OldLicenceNo", e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>Certificate No.</label>
              <input
                type="text"
                value={data.form20CertificateNo}
                onChange={(e) => onChange("form20CertificateNo", e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>Licence Issue Date</label>
              <input
                type="text"
                value={data.form20IssueDate}
                onChange={(e) => onChange("form20IssueDate", e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>Licence Validity</label>
              <input
                type="text"
                value={data.form20ValidityDate}
                onChange={(e) => onChange("form20ValidityDate", e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>
        </div>

        {/* Form 21 */}
        <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Form 21 Heading</label>
              <input
                type="text"
                value={data.form21Title}
                onChange={(e) => onChange("form21Title", e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Status Badge</label>
              <input
                type="text"
                value={data.form21StatusBadge}
                onChange={(e) => onChange("form21StatusBadge", e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>New Licence No.</label>
            <input
              type="text"
              value={data.form21NewLicenceNo}
              onChange={(e) => onChange("form21NewLicenceNo", e.target.value)}
              className={`${inputCls} font-mono`}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Old Licence No.</label>
              <input
                type="text"
                value={data.form21OldLicenceNo}
                onChange={(e) => onChange("form21OldLicenceNo", e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>Certificate No.</label>
              <input
                type="text"
                value={data.form21CertificateNo}
                onChange={(e) => onChange("form21CertificateNo", e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>Licence Issue Date</label>
              <input
                type="text"
                value={data.form21IssueDate}
                onChange={(e) => onChange("form21IssueDate", e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>Licence Validity</label>
              <input
                type="text"
                value={data.form21ValidityDate}
                onChange={(e) => onChange("form21ValidityDate", e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Extra Retention Strip & Status */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div>
          <label className={labelCls}>Certificate No. (Bottom Strip)</label>
          <input
            type="text"
            value={data.certificateNo}
            onChange={(e) => onChange("certificateNo", e.target.value)}
            className={`${inputCls} font-mono`}
          />
        </div>
        <div>
          <label className={labelCls}>Retention Certificate Date</label>
          <input
            type="text"
            value={data.retentionCertificateDate}
            onChange={(e) => onChange("retentionCertificateDate", e.target.value)}
            className={`${inputCls} font-mono`}
          />
        </div>
        <div>
          <label className={labelCls}>Retention Status</label>
          <input
            type="text"
            value={data.retentionStatus}
            onChange={(e) => onChange("retentionStatus", e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Regulatory Rule</label>
          <input
            type="text"
            value={data.regulatoryRule}
            onChange={(e) => onChange("regulatoryRule", e.target.value)}
            className={inputCls}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-6 pt-1">
        <div className="w-32">
          <label className={labelCls}>Sort Order</label>
          <input
            type="number"
            value={data.sortOrder}
            onChange={(e) => onChange("sortOrder", Number(e.target.value))}
            className={inputCls}
          />
        </div>
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer pt-4">
          <input
            type="checkbox"
            checked={data.isActive}
            onChange={(e) => onChange("isActive", e.target.checked)}
            className="w-4 h-4 accent-[#0d9488]"
          />
          Visible on live /pharmacy page
        </label>
      </div>
    </div>
  );
}

export default function PharmacyLicenceDetailsAdminPage() {
  const [licences, setLicences] = useState<PharmacyLicence[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingTarget, setDeletingTarget] = useState<PharmacyLicence | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [newLicence, setNewLicence] = useState<Omit<PharmacyLicence, "_id">>({
    ...EMPTY_LICENCE,
  });
  const [creating, setCreating] = useState(false);

  const fetchLicences = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/cms/pharmacy/licences`, {
        headers: authHeaders(false),
      });
      if (!res.ok) throw new Error("Failed to load");
      const data = await res.json();
      setLicences(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Licence details load nahi ho paaye");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLicences();
  }, []);

  const updateField = (
    id: string,
    field: keyof Omit<PharmacyLicence, "_id">,
    val: string | number | boolean,
  ) => {
    setLicences((prev) =>
      prev.map((item) => (item._id === id ? { ...item, [field]: val } : item)),
    );
  };

  const handleSave = async (item: PharmacyLicence) => {
    if (!item.pharmacyName.trim()) {
      toast.error("Pharmacy name zaroori hai");
      return;
    }
    setSavingId(item._id);
    try {
      const res = await fetch(`${API_URL}/cms/pharmacy/licences/${item._id}`, {
        method: "PUT",
        headers: authHeaders(true),
        body: JSON.stringify(item),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Update failed");
      setLicences((prev) => prev.map((x) => (x._id === item._id ? data : x)));
      toast.success("Licence details updated on live site!");
    } catch (e: any) {
      toast.error(e.message || "Save failed");
    } finally {
      setSavingId(null);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLicence.pharmacyName.trim()) {
      toast.error("Pharmacy name zaroori hai");
      return;
    }
    setCreating(true);
    try {
      const res = await fetch(`${API_URL}/cms/pharmacy/licences`, {
        method: "POST",
        headers: authHeaders(true),
        body: JSON.stringify(newLicence),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Create failed");
      setLicences((prev) => [...prev, data]);
      setNewLicence({ ...EMPTY_LICENCE, sortOrder: licences.length + 1 });
      setCreateOpen(false);
      toast.success("New licence card added!");
    } catch (e: any) {
      toast.error(e.message || "Create failed");
    } finally {
      setCreating(false);
    }
  };

  const confirmDelete = async () => {
    if (!deletingTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `${API_URL}/cms/pharmacy/licences/${deletingTarget._id}`,
        {
          method: "DELETE",
          headers: authHeaders(false),
        },
      );
      if (!res.ok) throw new Error("Delete failed");
      setLicences((prev) => prev.filter((x) => x._id !== deletingTarget._id));
      toast.success("Licence card deleted");
      setDeletingTarget(null);
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-[#0d9488]" />
            Pharmacy &amp; Licence Details
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Edit Form 20 &amp; Form 21 drug licence details shown on{" "}
            <Link
              href="/pharmacy#licenses"
              target="_blank"
              className="text-[#0d9488] hover:underline inline-flex items-center gap-1 font-medium"
            >
              /pharmacy#licenses <ExternalLink className="w-3 h-3" />
            </Link>
          </p>
        </div>
        <button
          onClick={() => {
            setNewLicence({ ...EMPTY_LICENCE, sortOrder: licences.length + 1 });
            setCreateOpen(true);
          }}
          className="inline-flex items-center gap-2 bg-[#0b1c43] hover:bg-[#0d2257] text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Licence Card
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-16 flex justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-[#0d9488]" />
        </div>
      ) : licences.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-12 text-center text-gray-500 text-sm">
          Abhi koi licence card nahi hai. Upar &ldquo;Add Licence Card&rdquo; par click karke add karein.
        </div>
      ) : (
        <div className="space-y-6">
          {licences.map((item, idx) => (
            <div
              key={item._id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#0b1c43]/10 text-[#0b1c43]">
                    Card #{idx + 1}
                  </span>
                  <h3 className="font-bold text-gray-900">
                    {item.pharmacyName || "Unnamed Pharmacy"}
                  </h3>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      item.isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {item.isActive ? "Active" : "Hidden"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setDeletingTarget(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                  <button
                    onClick={() => handleSave(item)}
                    disabled={savingId === item._id}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0d9488] hover:bg-[#0b7a70] disabled:opacity-60 rounded-xl transition-colors"
                  >
                    {savingId === item._id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    {savingId === item._id ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>

              <LicenceFields
                data={item}
                onChange={(field, val) => updateField(item._id, field, val)}
              />
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-900">
                Add New Licence Card
              </h3>
              <button
                onClick={() => setCreateOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-5">
              <LicenceFields
                data={newLicence}
                onChange={(field, val) =>
                  setNewLicence((prev) => ({ ...prev, [field]: val }))
                }
              />
              <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0b1c43] hover:bg-[#0d2257] disabled:opacity-60 text-white text-sm font-semibold"
                >
                  {creating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  {creating ? "Adding..." : "Add Licence"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deletingTarget && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-base font-bold text-gray-900 text-center mb-1">
              Delete &ldquo;{deletingTarget.pharmacyName}&rdquo;?
            </h3>
            <p className="text-sm text-gray-500 text-center mb-5">
              This will remove the licence card from the live pharmacy page.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeletingTarget(null)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold"
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
