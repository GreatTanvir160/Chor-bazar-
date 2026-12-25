"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Layers,
  Plus,
  FolderTree,
  Pencil,
  Trash2,
  X,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Tag,
  Hash,
  Sparkles,
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
  color: string | null;
  _count?: { products: number };
}

interface Group {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  _count?: { products: number };
}

const PRESET_COLORS = [
  "#ef4444", // Red
  "#f97316", // Orange
  "#eab308", // Yellow
  "#22c55e", // Green
  "#14b8a6", // Teal
  "#38bdf8", // Sky
  "#818cf8", // Indigo
  "#a855f7", // Purple
  "#ec4899", // Pink
  "#94a3b8", // Slate
];

export default function AdminCategoriesAndGroupsPage() {
  const [activeTab, setActiveTab] = useState<"categories" | "groups">("categories");

  const [categories, setCategories] = useState<Category[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [catEditing, setCatEditing] = useState<Category | null>(null);
  const [catName, setCatName] = useState("");
  const [catColor, setCatColor] = useState("#ef4444");

  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [groupEditing, setGroupEditing] = useState<Group | null>(null);
  const [groupName, setGroupName] = useState("");
  const [groupDesc, setGroupDesc] = useState("");

  const [deleteConfirm, setDeleteConfirm] = useState<{
    type: "category" | "group";
    id: string;
    name: string;
  } | null>(null);

  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [catRes, groupRes] = await Promise.all([
        fetch("/api/admin/categories"),
        fetch("/api/admin/groups"),
      ]);

      if (catRes.ok) {
        const catData = await catRes.json();
        setCategories(catData.categories || []);
      }
      if (groupRes.ok) {
        const groupData = await groupRes.json();
        setGroups(groupData.groups || []);
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to fetch categories/groups", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Category save
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;

    setSaving(true);
    try {
      const url = catEditing
        ? `/api/admin/categories/${catEditing.id}`
        : "/api/admin/categories";
      const method = catEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: catName, color: catColor }),
      });

      if (!res.ok) throw new Error("Failed to save category");

      showToast(catEditing ? "Category updated" : "Category created");
      setIsCatModalOpen(false);
      setCatEditing(null);
      setCatName("");
      fetchData();
    } catch (err) {
      showToast("Error saving category", "error");
    } finally {
      setSaving(false);
    }
  };

  // Group save
  const handleSaveGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;

    setSaving(true);
    try {
      const url = groupEditing
        ? `/api/admin/groups/${groupEditing.id}`
        : "/api/admin/groups";
      const method = groupEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: groupName, description: groupDesc }),
      });

      if (!res.ok) throw new Error("Failed to save group");

      showToast(groupEditing ? "Group updated" : "Group created");
      setIsGroupModalOpen(false);
      setGroupEditing(null);
      setGroupName("");
      setGroupDesc("");
      fetchData();
    } catch (err) {
      showToast("Error saving group", "error");
    } finally {
      setSaving(false);
    }
  };

  // Delete
  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setSaving(true);
    try {
      const url =
        deleteConfirm.type === "category"
          ? `/api/admin/categories/${deleteConfirm.id}`
          : `/api/admin/groups/${deleteConfirm.id}`;

      const res = await fetch(url, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");

      showToast(`${deleteConfirm.type === "category" ? "Category" : "Group"} deleted`);
      setDeleteConfirm(null);
      fetchData();
    } catch (err) {
      showToast("Failed to delete item", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[9999] flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl text-sm font-medium border ${
            toast.type === "success"
              ? "bg-emerald-950 border-emerald-500/40 text-emerald-300"
              : "bg-red-950 border-red-500/40 text-red-300"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle size={16} className="text-red-400 shrink-0" />
          )}
          {toast.msg}
          <button onClick={() => setToast(null)} className="ml-2 opacity-60 hover:opacity-100">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <FolderTree className="text-rose-500" size={26} />
            Categories & Groups
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Organize catalog classifications, storefront navigation tiles, and SellAuth-style product groupings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === "categories" ? (
            <button
              onClick={() => {
                setCatEditing(null);
                setCatName("");
                setCatColor("#ef4444");
                setIsCatModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-semibold shadow-lg shadow-rose-950/40 transition-all active:scale-95"
            >
              <Plus size={15} />
              <span>New Category</span>
            </button>
          ) : (
            <button
              onClick={() => {
                setGroupEditing(null);
                setGroupName("");
                setGroupDesc("");
                setIsGroupModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-950/40 transition-all active:scale-95"
            >
              <Plus size={15} />
              <span>New Group</span>
            </button>
          )}
        </div>
      </div>

      {/* Nav Tabs */}
      <div className="flex items-center gap-2 border-b border-[#1e1e2e] pb-px">
        <button
          onClick={() => setActiveTab("categories")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all ${
            activeTab === "categories"
              ? "bg-[#14141e] text-white border-t-2 border-rose-500"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Layers size={14} />
          Categories ({categories.length})
        </button>
        <button
          onClick={() => setActiveTab("groups")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all ${
            activeTab === "groups"
              ? "bg-[#14141e] text-white border-t-2 border-purple-500"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <FolderTree size={14} />
          Product Groups ({groups.length})
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-24 text-slate-500">
          <Loader2 size={24} className="animate-spin text-rose-500 mr-3" />
          <span>Loading catalog structure...</span>
        </div>
      ) : activeTab === "categories" ? (
        categories.length === 0 ? (
          <div className="text-center py-16 px-4 rounded-2xl bg-[#0f0f17] border border-[#1e1e2e]">
            <Layers className="mx-auto text-slate-600 mb-3" size={36} />
            <h3 className="text-white font-semibold text-base">No categories yet</h3>
            <p className="text-slate-400 text-xs mt-1">
              Create your first category (e.g. Streaming, Gaming, VPN, AI) to organize your products.
            </p>
            <button
              onClick={() => {
                setCatEditing(null);
                setCatName("");
                setIsCatModalOpen(true);
              }}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold"
            >
              <Plus size={14} /> Add Category
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="p-5 rounded-2xl bg-[#111118] border border-[#1e1e2e] hover:border-[#2e2e42] transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="w-4 h-4 rounded-full shrink-0 shadow-sm"
                    style={{ background: cat.color || "#ef4444" }}
                  />
                  <div>
                    <h3 className="text-sm font-bold text-white">{cat.name}</h3>
                    <p className="text-xs text-slate-400">
                      {cat._count?.products ?? 0} {cat._count?.products === 1 ? "product" : "products"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                  <span className="text-[11px] font-mono text-slate-500 mr-2">/{cat.slug}</span>
                  <button
                    onClick={() => {
                      setCatEditing(cat);
                      setCatName(cat.name);
                      setCatColor(cat.color || "#ef4444");
                      setIsCatModalOpen(true);
                    }}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    onClick={() =>
                      setDeleteConfirm({
                        type: "category",
                        id: cat.id,
                        name: cat.name,
                      })
                    }
                    className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : groups.length === 0 ? (
        <div className="text-center py-16 px-4 rounded-2xl bg-[#0f0f17] border border-[#1e1e2e]">
          <FolderTree className="mx-auto text-slate-600 mb-3" size={36} />
          <h3 className="text-white font-semibold text-base">No product groups yet</h3>
          <p className="text-slate-400 text-xs mt-1">
            Groups allow you to bundle or cluster related products together (e.g. Monthly Subscriptions, Full Access Tiers, Best Sellers).
          </p>
          <button
            onClick={() => {
              setGroupEditing(null);
              setGroupName("");
              setGroupDesc("");
              setIsGroupModalOpen(true);
            }}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold"
          >
            <Plus size={14} /> Add Group
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {groups.map((grp) => (
            <div
              key={grp.id}
              className="p-5 rounded-2xl bg-[#111118] border border-[#1e1e2e] hover:border-[#2e2e42] transition-all flex items-start justify-between group"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                  <h3 className="text-sm font-bold text-white">{grp.name}</h3>
                </div>
                {grp.description && (
                  <p className="text-xs text-slate-400 line-clamp-2 pr-4">{grp.description}</p>
                )}
                <p className="text-[11px] text-purple-400/80 font-medium pt-1">
                  {grp._count?.products ?? 0} {grp._count?.products === 1 ? "product" : "products"} linked
                </p>
              </div>

              <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity shrink-0">
                <button
                  onClick={() => {
                    setGroupEditing(grp);
                    setGroupName(grp.name);
                    setGroupDesc(grp.description || "");
                    setIsGroupModalOpen(true);
                  }}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
                >
                  <Pencil size={13} />
                </button>
                <button
                  onClick={() =>
                    setDeleteConfirm({
                      type: "group",
                      id: grp.id,
                      name: grp.name,
                    })
                  }
                  className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Category Modal */}
      {isCatModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0d0d14] border border-[#1e1e2e] p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Layers size={18} className="text-rose-500" />
                {catEditing ? "Edit Category" : "Create New Category"}
              </h3>
              <button
                onClick={() => setIsCatModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Category Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Streaming, Gaming & Keys, AI Tools"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Color Theme
                </label>
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  {PRESET_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCatColor(c)}
                      className={`w-7 h-7 rounded-full transition-transform ${
                        catColor === c ? "scale-125 ring-2 ring-white ring-offset-2 ring-offset-[#0d0d14]" : "hover:scale-110"
                      }`}
                      style={{ background: c }}
                    />
                  ))}
                </div>
                <input
                  type="text"
                  value={catColor}
                  onChange={(e) => setCatColor(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs font-mono"
                  placeholder="#ef4444"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCatModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {saving && <Loader2 size={13} className="animate-spin" />}
                  {catEditing ? "Update Category" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Group Modal */}
      {isGroupModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0d0d14] border border-[#1e1e2e] p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FolderTree size={18} className="text-purple-500" />
                {groupEditing ? "Edit Product Group" : "Create Product Group"}
              </h3>
              <button
                onClick={() => setIsGroupModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveGroup} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Group Name <span className="text-purple-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Monthly Plans, Annual Pass, Special Bundles"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Description (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Short note or description for this grouping..."
                  value={groupDesc}
                  onChange={(e) => setGroupDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-purple-500 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsGroupModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {saving && <Loader2 size={13} className="animate-spin" />}
                  {groupEditing ? "Update Group" : "Create Group"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-[#0d0d14] border border-[#1e1e2e] p-6 shadow-2xl">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-500/10 border border-red-500/30 mx-auto mb-4">
              <Trash2 size={20} className="text-red-400" />
            </div>
            <h3 className="text-white font-bold text-center text-base">
              Delete {deleteConfirm.type === "category" ? "Category" : "Group"}
            </h3>
            <p className="text-slate-400 text-xs text-center mt-2">
              Are you sure you want to delete{" "}
              <span className="text-white font-semibold">{deleteConfirm.name}</span>? Products
              linked to it will not be deleted, but will become uncategorized.
            </p>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={saving}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {saving && <Loader2 size={13} className="animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
