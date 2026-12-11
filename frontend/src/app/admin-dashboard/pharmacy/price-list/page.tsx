"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  ExternalLink,
  Search,
  Save,
  X,
  Pill,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

const API_URL = "/api-backend";
const PAGE_SIZE = 25;

interface MedicineItem {
  _id: string;
  generic: string;
  brand: string;
  ptr: number;
  ptc: number;
  sortOrder: number;
  isActive: boolean;
}

function authHeaders(json = true): Record<string, string> {
  const token = sessionStorage.getItem("admin_token") || "";
  return json
    ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
    : { Authorization: `Bearer ${token}` };
}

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

export default function PharmacyPriceListAdminPage() {
  const [items, setItems] = useState<MedicineItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Price list meta
  const [updatedOn, setUpdatedOn] = useState("07 Dec 2026");
  const [note, setNote] = useState("Prices are per unit. GST is not included.");
  const [savingMeta, setSavingMeta] = useState(false);

  // Create / Edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MedicineItem | null>(null);
  const [generic, setGeneric] = useState("");
  const [brand, setBrand] = useState("");
  const [ptr, setPtr] = useState("");
  const [ptc, setPtc] = useState("");
  const [sortOrder, setSortOrder] = useState<string>("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  // Delete confirm
  const [deletingTarget, setDeletingTarget] = useState<MedicineItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchMedicines = useCallback(async () => {
    setLoading(true);
    try {
      const sp = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
      });
      if (searchQuery.trim()) sp.set("search", searchQuery.trim());

      const res = await fetch(`${API_URL}/cms/pharmacy/medicines?${sp.toString()}`, {
        headers: authHeaders(false),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setItems(Array.isArray(data.items) ? data.items : []);
      setTotal(Number(data.total || 0));
      setTotalPages(Number(data.totalPages || 1));
      if (data.priceMeta) {
        setUpdatedOn(data.priceMeta.updatedOn ?? "");
        setNote(data.priceMeta.note ?? "");
      }
    } catch {
      toast.error("Price list load nahi ho paayi");
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery]);

  useEffect(() => {
    fetchMedicines();
  }, [fetchMedicines]);

  const handleSaveMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMeta(true);
    try {
      const res = await fetch(`${API_URL}/cms/pharmacy/price-meta`, {
        method: "PUT",
        headers: authHeaders(true),
        body: JSON.stringify({ updatedOn, note }),
      });
      if (!res.ok) throw new Error();
      toast.success("Price list header meta updated!");
    } catch {
      toast.error("Meta update failed");
    } finally {
      setSavingMeta(false);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setGeneric("");
    setBrand("");
    setPtr("");
    setPtc("");
    setSortOrder("");
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (item: MedicineItem) => {
    setEditing(item);
    setGeneric(item.generic ?? "");
    setBrand(item.brand ?? "");
    setPtr(String(item.ptr ?? ""));
    setPtc(String(item.ptc ?? ""));
    setSortOrder(String(item.sortOrder ?? 0));
    setIsActive(item.isActive !== false);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brand) {
      toast.error("Brand Name zaroori hai");
      return;
    }
    if (ptr === "" || !Number.isFinite(Number(ptr))) {
      toast.error("Valid PTR price enter karein");
      return;
    }
    if (ptc === "" || !Number.isFinite(Number(ptc))) {
      toast.error("Valid PTC price enter karein");
      return;
    }

    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        generic,
        brand,
        ptr: Number(ptr),
        ptc: Number(ptc),
        isActive,
      };
      if (sortOrder !== "") {
        payload.sortOrder = Number(sortOrder);
      }

      const url = editing
        ? `${API_URL}/cms/pharmacy/medicines/${editing._id}`
        : `${API_URL}/cms/pharmacy/medicines`;
      const method = editing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: authHeaders(true),
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Save failed");

      toast.success(
        editing
          ? "Medicine updated on live site!"
          : "New medicine added to price list!",
      );
      setModalOpen(false);
      fetchMedicines();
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
        `${API_URL}/cms/pharmacy/medicines/${deletingTarget._id}`,
        {
          method: "DELETE",
          headers: authHeaders(false),
        },
      );
      if (!res.ok) throw new Error();
      toast.success(`"${deletingTarget.brand}" deleted`);
      setDeletingTarget(null);
      fetchMedicines();
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <Pill className="w-6 h-6 text-[#0d9488]" />
            Medicine Price List
            <span className="text-xs font-bold bg-[#0d9488]/10 text-[#0d9488] px-2.5 py-1 rounded-full">
              {total} items
            </span>
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Add, edit, or delete medicines shown in the price table on{" "}
            <Link
              href="/pharmacy#price-list"
              target="_blank"
              className="text-[#0d9488] hover:underline inline-flex items-center gap-1 font-medium"
            >
              /pharmacy#price-list <ExternalLink className="w-3 h-3" />
            </Link>
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-[#0b1c43] hover:bg-[#0d2257] text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Medicine
        </button>
      </div>

      {/* Price Meta Bar */}
      <form
        onSubmit={handleSaveMeta}
        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 grid grid-cols-1 md:grid-cols-[240px_1fr_auto] gap-3 items-end"
      >
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Prices As On
          </label>
          <input
            type="text"
            value={updatedOn}
            onChange={(e) => setUpdatedOn(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Price Table Note
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488]"
          />
        </div>
        <button
          type="submit"
          disabled={savingMeta}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0d9488] hover:bg-[#0b7a70] disabled:opacity-60 rounded-xl transition-colors h-[38px]"
        >
          {savingMeta ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Save Meta
        </button>
      </form>

      {/* Search & Pagination */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by brand or generic drug name..."
            className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488]"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" /> Prev
          </button>
          <span className="text-xs font-semibold text-gray-700 px-2">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-16 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-[#0d9488]" />
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-sm text-gray-500">
            Koi matching medicine nahi mili.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0b1c43] text-white text-xs uppercase tracking-wider">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Generic Drug Name</th>
                  <th className="py-3 px-4">Brand Name</th>
                  <th className="py-3 px-4 text-right">PTR (Hospital)</th>
                  <th className="py-3 px-4 text-right">PTC (Consumer)</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {items.map((item, idx) => (
                  <tr key={item._id} className="hover:bg-gray-50/60">
                    <td className="py-3 px-4 text-xs text-gray-400 font-mono">
                      {(page - 1) * PAGE_SIZE + idx + 1}
                    </td>
                    <td className="py-3 px-4 text-xs text-gray-600 max-w-xs">
                      {item.generic}
                    </td>
                    <td className="py-3 px-4 font-semibold text-gray-900">
                      {item.brand}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-gray-700 whitespace-nowrap">
                      {formatInr(item.ptr)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-[#0d9488] whitespace-nowrap">
                      {formatInr(item.ptc)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          item.isActive !== false
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {item.isActive !== false ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1">
                        <button
                          onClick={() => openEdit(item)}
                          title="Edit"
                          className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeletingTarget(item)}
                          title="Delete"
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-900">
                {editing ? "Edit Medicine" : "Add Medicine"}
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
                  Generic Drug Name
                </label>
                <textarea
                  value={generic}
                  onChange={(e) => setGeneric(e.target.value)}
                  rows={2}
                  placeholder="Optional — leave blank if not available"
                  className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Brand Name *
                </label>
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  required
                  placeholder="e.g. DOLO-650 TAB"
                  className="w-full px-3.5 py-2.5 text-sm font-semibold border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    PTR – Price to Retail *
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={ptr}
                    onChange={(e) => setPtr(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    PTC – Price to Consumer *
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={ptc}
                    onChange={(e) => setPtc(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="w-32">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    placeholder="Auto"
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
                  {saving ? "Saving..." : editing ? "Save Changes" : "Add Medicine"}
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
              Delete &ldquo;{deletingTarget.brand}&rdquo;?
            </h3>
            <p className="text-sm text-gray-500 text-center mb-5">
              This medicine will be permanently removed from the live price list.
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
