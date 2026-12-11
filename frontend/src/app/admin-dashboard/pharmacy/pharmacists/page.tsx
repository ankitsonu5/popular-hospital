"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  ExternalLink,
  Users,
  Upload,
  X,
  Save,
  AlertTriangle,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { getImageUrl } from "@/lib/api";

const API_URL = "/api-backend";

interface Pharmacist {
  _id: string;
  name: string;
  qualification: string;
  registrationNo: string;
  image: string;
  sortOrder: number;
  isActive: boolean;
}

function authHeaders(): Record<string, string> {
  return { Authorization: `Bearer ${sessionStorage.getItem("admin_token") || ""}` };
}

export default function PharmacyPharmacistsAdminPage() {
  const [pharmacists, setPharmacists] = useState<Pharmacist[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Pharmacist | null>(null);
  const [name, setName] = useState("");
  const [qualification, setQualification] = useState("");
  const [registrationNo, setRegistrationNo] = useState("");
  const [image, setImage] = useState("");
  const [sortOrder, setSortOrder] = useState(1);
  const [isActive, setIsActive] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const [deletingTarget, setDeletingTarget] = useState<Pharmacist | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchPharmacists = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/cms/pharmacy/pharmacists`, {
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setPharmacists(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Pharmacists list load nahi ho paayi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPharmacists();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setQualification("");
    setRegistrationNo("");
    setImage("");
    setSortOrder(pharmacists.length + 1);
    setIsActive(true);
    setImageFile(null);
    setPreviewUrl("");
    setModalOpen(true);
  };

  const openEdit = (p: Pharmacist) => {
    setEditing(p);
    setName(p.name || "");
    setQualification(p.qualification || "");
    setRegistrationNo(p.registrationNo || "");
    setImage(p.image || "");
    setSortOrder(p.sortOrder ?? 0);
    setIsActive(p.isActive !== false);
    setImageFile(null);
    setPreviewUrl(p.image ? getImageUrl(p.image) : "");
    setModalOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Pharmacist name zaroori hai");
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", name);
      fd.append("qualification", qualification);
      fd.append("registrationNo", registrationNo);
      fd.append("sortOrder", String(sortOrder));
      fd.append("isActive", String(isActive));
      if (imageFile) {
        fd.append("image", imageFile);
      } else {
        fd.append("image", image);
      }

      const url = editing
        ? `${API_URL}/cms/pharmacy/pharmacists/${editing._id}`
        : `${API_URL}/cms/pharmacy/pharmacists`;
      const method = editing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Save failed");

      if (editing) {
        setPharmacists((prev) =>
          prev
            .map((p) => (p._id === editing._id ? data : p))
            .sort((a, b) => a.sortOrder - b.sortOrder),
        );
        toast.success("Pharmacist updated on live site!");
      } else {
        setPharmacists((prev) =>
          [...prev, data].sort((a, b) => a.sortOrder - b.sortOrder),
        );
        toast.success("Pharmacist added!");
      }
      setModalOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deletingTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `${API_URL}/cms/pharmacy/pharmacists/${deletingTarget._id}`,
        {
          method: "DELETE",
          headers: authHeaders(),
        },
      );
      if (!res.ok) throw new Error();
      setPharmacists((prev) => prev.filter((p) => p._id !== deletingTarget._id));
      toast.success("Pharmacist deleted");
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
            <Users className="w-6 h-6 text-[#0d9488]" />
            Registered Pharmacists
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Manage registered pharmacists displayed on{" "}
            <Link
              href="/pharmacy#pharmacists"
              target="_blank"
              className="text-[#0d9488] hover:underline inline-flex items-center gap-1 font-medium"
            >
              /pharmacy#pharmacists <ExternalLink className="w-3 h-3" />
            </Link>
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-[#0b1c43] hover:bg-[#0d2257] text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Pharmacist
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-16 flex justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-[#0d9488]" />
        </div>
      ) : pharmacists.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-12 text-center text-gray-500 text-sm">
          Abhi koi pharmacist nahi hai. Upar &ldquo;Add Pharmacist&rdquo; par click karein.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {pharmacists.map((p) => (
            <div
              key={p._id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex gap-4 items-start"
            >
              <div className="w-20 h-24 rounded-xl bg-gray-100 border border-gray-200 overflow-hidden shrink-0 flex items-center justify-center">
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={getImageUrl(p.image)}
                    alt={p.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Users className="w-7 h-7 text-gray-300" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-gray-900 truncate">{p.name}</h3>
                    <p className="text-xs font-semibold text-[#0d9488] mt-0.5">
                      {p.qualification || "—"}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      p.isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {p.isActive ? "Active" : "Hidden"}
                  </span>
                </div>
                <p className="text-xs text-gray-500 font-mono mt-1.5 truncate">
                  Reg: {p.registrationNo || "—"}
                </p>
                <p className="text-[11px] text-gray-400 mt-1">
                  Order: {p.sortOrder}
                </p>
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                  <button
                    onClick={() => openEdit(p)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => setDeletingTarget(p)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-900">
                {editing ? "Edit Pharmacist" : "Add Registered Pharmacist"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Pharmacist Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="e.g. Mr. Shivam Prajapati"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Qualification
                  </label>
                  <input
                    type="text"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    placeholder="e.g. B. Pharma / D. Pharma"
                    className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Registration No.
                  </label>
                  <input
                    type="text"
                    value={registrationNo}
                    onChange={(e) => setRegistrationNo(e.target.value)}
                    placeholder="e.g. REG/301126/0246987"
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                  Portrait Photo
                </label>
                <div className="flex items-start gap-3.5">
                  <div className="w-20 h-24 rounded-xl border border-gray-200 bg-gray-50 overflow-hidden shrink-0 flex items-center justify-center">
                    {previewUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Users className="w-6 h-6 text-gray-300" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2 min-w-0">
                    <input
                      type="text"
                      value={image}
                      onChange={(e) => {
                        setImage(e.target.value);
                        setImageFile(null);
                        setPreviewUrl(e.target.value ? getImageUrl(e.target.value) : "");
                      }}
                      placeholder="/images/pharmacy/..."
                      className="w-full px-3 py-2 text-xs font-mono border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488]"
                    />
                    <label className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      Upload New Photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="w-28">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488]"
                  />
                </div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer pt-4">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 accent-[#0d9488]"
                  />
                  Active on live site
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0d9488] hover:bg-[#0b7a70] disabled:opacity-60 text-white text-sm font-semibold"
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {saving ? "Saving..." : editing ? "Save Changes" : "Add Pharmacist"}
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
              Delete &ldquo;{deletingTarget.name}&rdquo;?
            </h3>
            <p className="text-sm text-gray-500 text-center mb-5">
              This pharmacist card will be removed from the live page.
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
