"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Package,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  FolderTree,
  ExternalLink,
  Flame,
  Star,
  Zap,
  Tag,
  DollarSign,
  Layers,
  Image as ImageIcon,
  KeyRound,
  ShieldCheck,
  Check,
  Award,
} from "lucide-react";
import Link from "next/link";
import { getMainStoreUrl } from "@/lib/urls";

// ─── Interfaces ───────────────────────────────────────────────────────────────

interface Category {
  id: string;
  name: string;
  slug: string;
  color: string | null;
}

interface Group {
  id: string;
  name: string;
  slug: string;
}

interface VariantOption {
  id: string;
  name: string;
  price: number;
  unitPrice?: string;
  discount?: string;
  stock: number;
  isBestValue?: boolean;
}

interface ProductDetails {
  bannerBadge?: string;
  activeViewers?: number;
  soldCountText?: string;
  rating?: number;
  reviewCount?: number;
  aboutText?: string;
  aboutTags?: string[];
  whatYouGet?: string[];
  variants?: VariantOption[];
  features?: { title: string; desc: string; icon?: string }[];
  howItWorks?: { step: string; title: string; desc: string }[];
  deliveryType?: "auto" | "manual";
  stockKeys?: string[];
  [key: string]: unknown;
}

interface Product {
  id: string;
  title: string;
  slug: string;
  desc: string;
  price: number;
  originalPrice: number | null;
  image: string | null;
  tag: string | null;
  stock: number;
  isFeatured?: boolean;
  isTrending?: boolean;
  categoryId: string | null;
  category: Category | null;
  groupId: string | null;
  group: Group | null;
  details: ProductDetails | null;
  createdAt: string;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("");

  // Delete modal state
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteTitle, setDeleteTitle] = useState("");
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  // ─── Update Product Details Modal State ──────────────────────────────────────
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editTab, setEditTab] = useState<"general" | "pricing" | "details" | "variants">("general");
  const [savingEdit, setSavingEdit] = useState(false);

  // Edit form fields
  const [editTitle, setEditTitle] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editOriginalPrice, setEditOriginalPrice] = useState("");
  const [editImage, setEditImage] = useState("");
  const [editTag, setEditTag] = useState("");
  const [editStock, setEditStock] = useState("10");
  const [editCategoryId, setEditCategoryId] = useState("");
  const [editGroupId, setEditGroupId] = useState("");
  const [editIsFeatured, setEditIsFeatured] = useState(false);
  const [editIsTrending, setEditIsTrending] = useState(false);

  // Details fields
  const [editDeliveryType, setEditDeliveryType] = useState<"auto" | "manual">("auto");
  const [editStockKeys, setEditStockKeys] = useState("");
  const [editBannerBadge, setEditBannerBadge] = useState("");
  const [editSoldCountText, setEditSoldCountText] = useState("");
  const [editRating, setEditRating] = useState("5.0");
  const [editReviewCount, setEditReviewCount] = useState("0");
  const [editAboutText, setEditAboutText] = useState("");
  const [editVariants, setEditVariants] = useState<VariantOption[]>([]);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (selectedCategory) params.set("categoryId", selectedCategory);
      if (selectedGroup) params.set("groupId", selectedGroup);

      const [prodRes, catRes, grpRes] = await Promise.all([
        fetch(`/api/admin/products?${params.toString()}`),
        fetch("/api/admin/categories"),
        fetch("/api/admin/groups"),
      ]);

      if (prodRes.ok) {
        const d = await prodRes.json();
        setProducts(d.products || []);
      }
      if (catRes.ok) {
        const d = await catRes.json();
        setCategories(d.categories || []);
      }
      if (grpRes.ok) {
        const d = await grpRes.json();
        setGroups(d.groups || []);
      }
    } catch (e) {
      console.error(e);
      showToast("Failed to load products", "error");
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategory, selectedGroup]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Open Edit Details Modal
  const handleOpenEditModal = (p: Product) => {
    setEditingProduct(p);
    setEditTab("general");
    setEditTitle(p.title);
    setEditSlug(p.slug);
    setEditDesc(p.desc || "");
    setEditPrice(p.price.toString());
    setEditOriginalPrice(p.originalPrice ? p.originalPrice.toString() : "");
    setEditImage(p.image || "");
    setEditTag(p.tag || "");
    setEditStock(p.stock.toString());
    setEditCategoryId(p.categoryId || "");
    setEditGroupId(p.groupId || "");
    setEditIsFeatured(Boolean(p.isFeatured));
    setEditIsTrending(Boolean(p.isTrending));

    const d = p.details || {};
    setEditDeliveryType(d.deliveryType === "manual" ? "manual" : "auto");
    if (Array.isArray(d.stockKeys)) {
      setEditStockKeys(d.stockKeys.join("\n"));
    } else if (typeof d.stockKeys === "string") {
      setEditStockKeys(d.stockKeys);
    } else {
      setEditStockKeys("");
    }
    setEditBannerBadge(d.bannerBadge || "");
    setEditSoldCountText(d.soldCountText || "");
    setEditRating((d.rating !== undefined ? d.rating : 5.0).toString());
    setEditReviewCount((d.reviewCount !== undefined ? d.reviewCount : 0).toString());
    setEditAboutText(d.aboutText || p.desc || "");
    setEditVariants(d.variants ? JSON.parse(JSON.stringify(d.variants)) : []);
  };

  const handleCloseEditModal = () => {
    setEditingProduct(null);
  };

  // Stock keys helpers
  const handleStockKeysChange = (val: string) => {
    setEditStockKeys(val);
    const validLines = val.split("\n").map((l) => l.trim()).filter(Boolean);
    if (editDeliveryType === "auto" && validLines.length > 0) {
      setEditStock(validLines.length.toString());
    }
  };

  const handleDeduplicateKeys = () => {
    const lines = editStockKeys.split("\n").map((l) => l.trim()).filter(Boolean);
    const unique = Array.from(new Set(lines));
    setEditStockKeys(unique.join("\n"));
    setEditStock(unique.length.toString());
    showToast(`Cleaned duplicates (${unique.length} unique keys)`);
  };

  // Variant helpers
  const handleAddVariant = () => {
    const newVar: VariantOption = {
      id: Date.now().toString(),
      name: `Option ${editVariants.length + 1}`,
      price: parseFloat(editPrice) || 9.99,
      stock: parseInt(editStock) || 0,
    };
    setEditVariants([...editVariants, newVar]);
  };

  const handleUpdateVariant = (idx: number, field: keyof VariantOption, val: any) => {
    setEditVariants((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: val };
      return next;
    });
  };

  const handleRemoveVariant = (idx: number) => {
    setEditVariants((prev) => prev.filter((_, i) => i !== idx));
  };

  // Save product details from modal
  const handleSaveProductDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!editTitle.trim() || !editPrice) {
      showToast("Title and Price are required", "error");
      return;
    }

    setSavingEdit(true);
    try {
      const validKeys = editStockKeys
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const calculatedStock =
        editDeliveryType === "auto" && validKeys.length > 0
          ? validKeys.length
          : parseInt(editStock) || 0;

      const detailsPayload: ProductDetails = {
        ...(editingProduct.details || {}),
        deliveryType: editDeliveryType,
        stockKeys: validKeys,
        bannerBadge: editBannerBadge || (editDeliveryType === "manual" ? "Manual Delivery" : "Instant Delivery"),
        soldCountText: editSoldCountText || undefined,
        rating: parseFloat(editRating) || 5.0,
        reviewCount: parseInt(editReviewCount) || 0,
        aboutText: editAboutText || editDesc,
        variants: editVariants,
      };

      const payload = {
        title: editTitle.trim(),
        slug: editSlug.trim() || undefined,
        desc: editDesc.trim(),
        price: parseFloat(editPrice),
        originalPrice: editOriginalPrice ? parseFloat(editOriginalPrice) : null,
        image: editImage.trim() || null,
        tag: editTag.trim() || null,
        stock: calculatedStock,
        isFeatured: editIsFeatured,
        isTrending: editIsTrending,
        categoryId: editCategoryId || null,
        groupId: editGroupId || null,
        details: detailsPayload,
      };

      const res = await fetch(`/api/admin/products/${editingProduct.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Save failed");
      }

      const { product: updated } = await res.json();

      // Update product in local state immediately
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      showToast("Product details updated successfully!");
      handleCloseEditModal();
    } catch (err: any) {
      console.error(err);
      showToast(err.message || "Failed to update product details", "error");
    } finally {
      setSavingEdit(false);
    }
  };

  // Delete product
  const handleDeleteProduct = async () => {
    if (!deleteId) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/products/${deleteId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      showToast("Product deleted");
      setDeleteId(null);
      fetchData();
    } catch {
      showToast("Failed to delete product", "error");
    } finally {
      setSaving(false);
    }
  };

  // Quick toggle for isFeatured or isTrending
  const togglePlacement = async (
    productId: string,
    field: "isFeatured" | "isTrending",
    currentVal: boolean
  ) => {
    const newVal = !currentVal;
    // Optimistic UI update
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, [field]: newVal } : p))
    );

    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: newVal }),
      });
      if (!res.ok) throw new Error();
      showToast(
        `${field === "isFeatured" ? "Popular Subscriptions" : "Trending Now"} status updated!`
      );
    } catch {
      showToast("Failed to update status", "error");
      fetchData();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Toast Notification */}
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

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Package className="text-rose-500" size={26} />
            Products & Listings
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage your digital products, inventory, prices, keys, variants, and storefront placement.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/categories"
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold border border-white/10 transition-all"
          >
            <FolderTree size={14} />
            <span>Categories & Groups</span>
          </Link>
          <Link
            href="/admin/products/new/edit"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-semibold shadow-lg shadow-rose-950/40 transition-all active:scale-95"
          >
            <Plus size={15} />
            <span>Add Product</span>
          </Link>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex flex-col md:flex-row items-center gap-3 p-4 rounded-2xl bg-[#0f0f17] border border-[#1e1e2e]">
        <div className="relative flex-1 w-full">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search products by title or tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
          />
        </div>

        {/* Category Filter */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full md:w-48 px-3 py-2 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs focus:outline-none focus:border-rose-500"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        {/* Group Filter */}
        <select
          value={selectedGroup}
          onChange={(e) => setSelectedGroup(e.target.value)}
          className="w-full md:w-48 px-3 py-2 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs focus:outline-none focus:border-purple-500"
        >
          <option value="">All Groups</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </div>

      {/* Products Table */}
      {loading ? (
        <div className="flex items-center justify-center py-24 text-slate-500">
          <Loader2 size={24} className="animate-spin text-rose-500 mr-3" />
          <span>Loading products catalog...</span>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 px-4 rounded-2xl bg-[#0f0f17] border border-[#1e1e2e]">
          <Package className="mx-auto text-slate-600 mb-3" size={40} />
          <h3 className="text-white font-semibold text-base">No products found</h3>
          <p className="text-slate-400 text-xs mt-1 max-w-sm mx-auto">
            {search || selectedCategory || selectedGroup
              ? "No products match your search criteria. Try resetting the filters."
              : "Create your first product listing to get started."}
          </p>
          <Link
            href="/admin/products/new/edit"
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold"
          >
            <Plus size={14} /> Add Product
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#0f0f17] border border-[#1e1e2e] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#1e1e2e] bg-[#14141f] text-slate-400 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Category & Group</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Stock</th>
                  <th className="px-4 py-3.5">Variants</th>
                  <th className="px-4 py-3.5">Storefront Placement</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1b1b28]">
                {products.map((p) => {
                  const variantCount = p.details?.variants?.length || 0;
                  return (
                    <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(p)}
                            className="w-11 h-11 rounded-xl bg-[#1a1a28] border border-white/5 overflow-hidden relative shrink-0 flex items-center justify-center cursor-pointer hover:border-rose-500/50 transition-all"
                            title="Click to edit details"
                          >
                            {p.image ? (
                              <img src={p.image} alt={p.title} className="w-full h-full object-cover" />
                            ) : (
                              <Package size={18} className="text-slate-500" />
                            )}
                          </button>
                          <div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleOpenEditModal(p)}
                                className="font-bold text-white text-sm hover:text-rose-400 transition-colors text-left cursor-pointer"
                              >
                                {p.title}
                              </button>
                              {p.tag && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30">
                                  {p.tag}
                                </span>
                              )}
                            </div>
                            <a
                              href={getMainStoreUrl(`/products/${p.slug}`)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] text-slate-400 font-mono mt-0.5 hover:text-rose-400 hover:underline transition-colors block"
                              title="View product page on storefront"
                            >
                              /products/{p.slug}
                            </a>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="space-y-1">
                          {p.category ? (
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/5 text-[11px] text-slate-300">
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ background: p.category.color || "#ef4444" }}
                              />
                              {p.category.name}
                            </span>
                          ) : (
                            <span className="text-slate-500 text-[11px]">Uncategorized</span>
                          )}

                          {p.group && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-300 text-[10px] block w-fit">
                              <FolderTree size={10} />
                              {p.group.name}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-white font-bold text-sm">${p.price.toFixed(2)}</span>
                          {p.originalPrice && (
                            <span className="text-slate-500 line-through text-[11px]">
                              ${p.originalPrice.toFixed(2)}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="space-y-1">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                              p.stock > 0
                                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                : "bg-red-500/15 text-red-400 border border-red-500/30"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                p.stock > 0 ? "bg-emerald-400" : "bg-red-400"
                              }`}
                            />
                            {p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}
                          </span>

                          <div>
                            {p.details?.deliveryType === "manual" ? (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-500/15 text-blue-300 border border-blue-500/30">
                                ✋ Manual
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                ⚡ Auto
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <span className="text-slate-300 font-medium">
                          {variantCount > 0 ? `${variantCount} options` : "1 default"}
                        </span>
                      </td>

                      {/* Storefront Placement: Popular & Trending Quick Toggles */}
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => togglePlacement(p.id, "isFeatured", Boolean(p.isFeatured))}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold border transition-all cursor-pointer ${
                              p.isFeatured
                                ? "bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm shadow-amber-950/30 hover:bg-amber-500/30"
                                : "bg-white/5 text-slate-500 border-white/5 hover:border-slate-600 hover:text-slate-300"
                            }`}
                            title={
                              p.isFeatured
                                ? "Featured in Popular Subscriptions (Click to disable)"
                                : "Click to feature in Popular Subscriptions"
                            }
                          >
                            <Star size={11} className={p.isFeatured ? "fill-amber-300" : ""} />
                            <span>Popular</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => togglePlacement(p.id, "isTrending", Boolean(p.isTrending))}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold border transition-all cursor-pointer ${
                              p.isTrending
                                ? "bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-sm shadow-rose-950/30 hover:bg-rose-500/30"
                                : "bg-white/5 text-slate-500 border-white/5 hover:border-slate-600 hover:text-slate-300"
                            }`}
                            title={
                              p.isTrending
                                ? "Featured in Trending Now (Click to disable)"
                                : "Click to feature in Trending Now"
                            }
                          >
                            <Flame size={11} className={p.isTrending ? "fill-rose-300" : ""} />
                            <span>Trending</span>
                          </button>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Quick Edit Details Button */}
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(p)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-medium border border-rose-500/20 transition-all cursor-pointer"
                            title="Update product details"
                          >
                            <Pencil size={13} />
                            <span>Edit Details</span>
                          </button>

                          {/* View Live on Storefront */}
                          <a
                            href={getMainStoreUrl(`/products/${p.slug}`)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
                            title="View product page on storefront"
                          >
                            <ExternalLink size={14} />
                          </a>

                          {/* Delete Product */}
                          <button
                            onClick={() => {
                              setDeleteId(p.id);
                              setDeleteTitle(p.title);
                            }}
                            className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors cursor-pointer"
                            title="Delete product"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          UPDATE PRODUCT DETAILS MODAL
      ══════════════════════════════════════════════════════════════════════════ */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-3xl rounded-2xl bg-[#0e0e17] border border-[#232336] shadow-2xl overflow-hidden my-8 animate-fade-in flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e1e2f] bg-[#12121d]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
                  <Pencil size={16} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <span>Update Product Details</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-slate-400 font-mono">
                      {editingProduct.slug}
                    </span>
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Edit pricing, inventory keys, variants, description, and storefront placement.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseEditModal}
                className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Navigation Tabs */}
            <div className="flex items-center gap-1 px-6 pt-3 border-b border-[#1e1e2f] bg-[#10101a] overflow-x-auto">
              <button
                type="button"
                onClick={() => setEditTab("general")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-t-lg text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                  editTab === "general"
                    ? "border-rose-500 text-white bg-white/5"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Package size={13} />
                <span>General Info</span>
              </button>
              <button
                type="button"
                onClick={() => setEditTab("pricing")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-t-lg text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                  editTab === "pricing"
                    ? "border-rose-500 text-white bg-white/5"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <DollarSign size={13} />
                <span>Pricing & Delivery</span>
              </button>
              <button
                type="button"
                onClick={() => setEditTab("details")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-t-lg text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                  editTab === "details"
                    ? "border-rose-500 text-white bg-white/5"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Zap size={13} />
                <span>Details & Ratings</span>
              </button>
              <button
                type="button"
                onClick={() => setEditTab("variants")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-t-lg text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                  editTab === "variants"
                    ? "border-rose-500 text-white bg-white/5"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Layers size={13} />
                <span>Variants ({editVariants.length})</span>
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleSaveProductDetails} className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* ─── TAB 1: General Info ─── */}
              {editTab === "general" && (
                <div className="space-y-4">
                  {/* Title & Slug */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                        Product Title <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="e.g. Netflix Premium 4K UHD 1 Month"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                        URL Slug
                      </label>
                      <input
                        type="text"
                        value={editSlug}
                        onChange={(e) => setEditSlug(e.target.value)}
                        placeholder="auto-generated-slug"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs font-mono placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>

                  {/* Category & Group */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                        Category
                      </label>
                      <select
                        value={editCategoryId}
                        onChange={(e) => setEditCategoryId(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs focus:outline-none focus:border-rose-500 cursor-pointer"
                      >
                        <option value="">None (Uncategorized)</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                        Group
                      </label>
                      <select
                        value={editGroupId}
                        onChange={(e) => setEditGroupId(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs focus:outline-none focus:border-rose-500 cursor-pointer"
                      >
                        <option value="">None</option>
                        {groups.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Image URL & Tag */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                        Product Image URL
                      </label>
                      <div className="flex gap-2.5 items-center">
                        <div className="relative flex-1">
                          <ImageIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                          <input
                            type="text"
                            value={editImage}
                            onChange={(e) => setEditImage(e.target.value)}
                            placeholder="https://... or /streaming.jpg"
                            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                          />
                        </div>
                        {editImage && (
                          <div className="w-9 h-9 rounded-lg bg-black/40 border border-white/10 overflow-hidden shrink-0">
                            <img src={editImage} alt="Preview" className="w-full h-full object-cover" />
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                        Badge / Tag
                      </label>
                      <input
                        type="text"
                        value={editTag}
                        onChange={(e) => setEditTag(e.target.value)}
                        placeholder="e.g. HOT, 4K UHD"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      Short Description
                    </label>
                    <textarea
                      rows={3}
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      placeholder="Brief overview of the account or digital key service..."
                      className="w-full px-3.5 py-2 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-rose-500 resize-none"
                    />
                  </div>

                  {/* Placement toggles */}
                  <div className="p-4 rounded-xl bg-[#14141f] border border-[#232336] flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="text-xs">
                      <span className="font-semibold text-white">Storefront Placement Highlights</span>
                      <p className="text-[11px] text-slate-400">
                        Feature this product in prominent homepage carousels and top badge sections.
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setEditIsFeatured(!editIsFeatured)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                          editIsFeatured
                            ? "bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm shadow-amber-950/30"
                            : "bg-white/5 text-slate-400 border-white/5"
                        }`}
                      >
                        <Star size={12} className={editIsFeatured ? "fill-amber-300" : ""} />
                        <span>Popular</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditIsTrending(!editIsTrending)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                          editIsTrending
                            ? "bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-sm shadow-rose-950/30"
                            : "bg-white/5 text-slate-400 border-white/5"
                        }`}
                      >
                        <Flame size={12} className={editIsTrending ? "fill-rose-300" : ""} />
                        <span>Trending</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ─── TAB 2: Pricing & Delivery ─── */}
              {editTab === "pricing" && (
                <div className="space-y-4">
                  {/* Price & Compare Price & Stock */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                        Price ($) <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <DollarSign size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input
                          type="number"
                          step="0.01"
                          required
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          placeholder="9.99"
                          className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                        Original Price ($)
                      </label>
                      <div className="relative">
                        <DollarSign size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input
                          type="number"
                          step="0.01"
                          value={editOriginalPrice}
                          onChange={(e) => setEditOriginalPrice(e.target.value)}
                          placeholder="19.99"
                          className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                        Stock Quantity
                      </label>
                      <input
                        type="number"
                        value={editStock}
                        onChange={(e) => setEditStock(e.target.value)}
                        placeholder="10"
                        className="w-full px-3 py-2 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>

                  {/* Delivery Type Switch */}
                  <div className="p-4 rounded-xl bg-[#14141f] border border-[#232336] space-y-3">
                    <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider">
                      Fulfillment & Delivery Method
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setEditDeliveryType("auto")}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          editDeliveryType === "auto"
                            ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-300"
                            : "bg-[#111118] border-[#222233] text-slate-400 hover:text-white"
                        }`}
                      >
                        <div className="flex items-center gap-2 font-bold text-xs mb-1">
                          <Zap size={14} className="text-emerald-400" />
                          <span>⚡ Instant Auto-Delivery</span>
                        </div>
                        <p className="text-[10px] text-slate-400">
                          Automated key pool. Customer receives credentials immediately on screen.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditDeliveryType("manual")}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          editDeliveryType === "manual"
                            ? "bg-blue-500/10 border-blue-500/40 text-blue-300"
                            : "bg-[#111118] border-[#222233] text-slate-400 hover:text-white"
                        }`}
                      >
                        <div className="flex items-center gap-2 font-bold text-xs mb-1">
                          <span>✋ Manual Dispatch</span>
                        </div>
                        <p className="text-[10px] text-slate-400">
                          Custom order. Delivered manually by support or manager after purchase.
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* Instant Stock Keys Pool */}
                  {editDeliveryType === "auto" && (
                    <div className="space-y-2 p-4 rounded-xl bg-[#13131e] border border-emerald-500/20">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <KeyRound size={14} className="text-emerald-400" />
                          <span className="text-xs font-semibold text-white">
                            Digital Key Pool (One key/account per line)
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono">
                            {editStockKeys.split("\n").filter((l) => l.trim()).length} keys ready
                          </span>
                          <button
                            type="button"
                            onClick={handleDeduplicateKeys}
                            className="text-[10px] px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
                          >
                            Clean Duplicates
                          </button>
                        </div>
                      </div>

                      <textarea
                        rows={4}
                        value={editStockKeys}
                        onChange={(e) => handleStockKeysChange(e.target.value)}
                        placeholder={"email:pass\naccount2@domain.com:Pass123!\nLICENSE-KEY-ABC-123"}
                        className="w-full px-3 py-2 rounded-xl bg-[#0c0c14] border border-[#232336] text-emerald-300 font-mono text-xs placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 resize-none"
                      />
                      <p className="text-[10px] text-slate-500">
                        When an order completes, keys are automatically popped and delivered to the buyer.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* ─── TAB 3: Details & Ratings ─── */}
              {editTab === "details" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                        Banner Badge Text
                      </label>
                      <input
                        type="text"
                        value={editBannerBadge}
                        onChange={(e) => setEditBannerBadge(e.target.value)}
                        placeholder="e.g. Instant Delivery, Lifetime"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                        Rating (1.0 – 5.0)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="5"
                        value={editRating}
                        onChange={(e) => setEditRating(e.target.value)}
                        placeholder="4.9"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                        Reviews Count
                      </label>
                      <input
                        type="number"
                        value={editReviewCount}
                        onChange={(e) => setEditReviewCount(e.target.value)}
                        placeholder="1300"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      Sold Count Text (Exudos social proof badge)
                    </label>
                    <input
                      type="text"
                      value={editSoldCountText}
                      onChange={(e) => setEditSoldCountText(e.target.value)}
                      placeholder="e.g. 1,407+ SOLD, 520+ Active Users"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      Storefront &quot;About this Product&quot; Text
                    </label>
                    <textarea
                      rows={4}
                      value={editAboutText}
                      onChange={(e) => setEditAboutText(e.target.value)}
                      placeholder="Full details on product warranty, setup instructions, terms, and features..."
                      className="w-full px-3.5 py-2 rounded-xl bg-[#14141e] border border-[#232336] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-rose-500 resize-none"
                    />
                  </div>
                </div>
              )}

              {/* ─── TAB 4: Variants ─── */}
              {editTab === "variants" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-white">Tier & Duration Variants</h4>
                      <p className="text-[11px] text-slate-400">
                        Provide multiple subscription packages (e.g. 1 Month, 3 Months, 1 Year).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddVariant}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Plus size={13} />
                      <span>Add Option</span>
                    </button>
                  </div>

                  {editVariants.length === 0 ? (
                    <div className="p-8 text-center rounded-xl bg-[#13131e] border border-[#232336]">
                      <Layers size={24} className="mx-auto text-slate-600 mb-2" />
                      <p className="text-xs text-slate-400">No multi-variants defined.</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        The product will use its main price (${editPrice || "0.00"}) as a single option.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {editVariants.map((v, idx) => (
                        <div
                          key={v.id || idx}
                          className="flex items-center gap-3 p-3 rounded-xl bg-[#14141e] border border-[#232336]"
                        >
                          <div className="flex-1">
                            <label className="block text-[10px] text-slate-400 uppercase mb-1">Option Name</label>
                            <input
                              type="text"
                              value={v.name}
                              onChange={(e) => handleUpdateVariant(idx, "name", e.target.value)}
                              placeholder="e.g. 1 Month Private"
                              className="w-full px-2.5 py-1.5 rounded-lg bg-[#0e0e17] border border-[#2a2a3e] text-white text-xs focus:outline-none focus:border-rose-500"
                            />
                          </div>

                          <div className="w-28">
                            <label className="block text-[10px] text-slate-400 uppercase mb-1">Price ($)</label>
                            <input
                              type="number"
                              step="0.01"
                              value={v.price}
                              onChange={(e) => handleUpdateVariant(idx, "price", parseFloat(e.target.value) || 0)}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-[#0e0e17] border border-[#2a2a3e] text-white text-xs focus:outline-none focus:border-rose-500"
                            />
                          </div>

                          <div className="w-24">
                            <label className="block text-[10px] text-slate-400 uppercase mb-1">Stock</label>
                            <input
                              type="number"
                              value={v.stock}
                              onChange={(e) => handleUpdateVariant(idx, "stock", parseInt(e.target.value) || 0)}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-[#0e0e17] border border-[#2a2a3e] text-white text-xs focus:outline-none focus:border-rose-500"
                            />
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveVariant(idx)}
                            className="mt-4 p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 cursor-pointer transition-colors"
                            title="Remove variant"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Modal Footer Controls */}
              <div className="pt-4 border-t border-[#1e1e2f] flex flex-col sm:flex-row items-center justify-between gap-3">
                <Link
                  href={`/admin/products/${editingProduct.id}/edit`}
                  target="_blank"
                  className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors"
                >
                  <ExternalLink size={13} />
                  <span>Open Full Dedicated Editor</span>
                </Link>

                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleCloseEditModal}
                    className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-950/40 disabled:opacity-50 transition-all cursor-pointer"
                  >
                    {savingEdit ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-[#0d0d15] border border-[#1e1e2f] p-6 shadow-2xl">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-500/10 border border-red-500/30 mx-auto mb-4">
              <Trash2 size={20} className="text-red-400" />
            </div>
            <h3 className="text-white font-bold text-center text-base">Delete Product</h3>
            <p className="text-slate-400 text-xs text-center mt-2">
              Are you sure you want to delete{" "}
              <span className="text-white font-semibold">{deleteTitle}</span>? This action is permanent.
            </p>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteProduct}
                disabled={saving}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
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
