"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { getMainStoreUrl } from "@/lib/urls";
import {
  Package,
  ArrowLeft,
  Save,
  Search,
  Pencil,
  Trash2,
  X,
  Loader2,
  AlertTriangle,
  ChevronDown,
  Tag,
  DollarSign,
  Layers,
  Hash,
  Image as ImageIcon,
  Upload,
  CheckCircle2,
  FolderTree,
  Eye,
  Check,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  HelpCircle,
  Clock,
  Award,
  Plus,
  Flame,
  Star,
  Zap,
  KeyRound,
  UserCheck,
} from "lucide-react";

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
}

// ─── Defaults ─────────────────────────────────────────────────────────────────

const DEFAULT_VARIANTS: VariantOption[] = [
  { id: "1", name: "Standard License", price: 9.99, stock: 10 },
];

const DEFAULT_ABOUT_TAGS = ["Instant Delivery", "Official License", "Warranty Included"];

const DEFAULT_WHAT_YOU_GET = [
  "Full product access credentials or activation key",
  "Instant automated delivery after payment",
  "Dedicated customer support and replacement guarantee",
];

const DEFAULT_FEATURES = [
  { title: "Instant Delivery", desc: "Access details delivered automatically upon completed checkout.", icon: "clock" },
  { title: "Verified Access", desc: "Provided with tested credentials or official activation key.", icon: "mail" },
  { title: "Order Support", desc: "If you encounter any issues, reach out with your invoice for quick assistance.", icon: "headphones" },
];

const DEFAULT_HOW_IT_WORKS = [
  { step: "01", title: "Select & Pay", desc: "Choose your desired plan and complete secure checkout." },
  { step: "02", title: "Receive Details", desc: "Access your credentials or digital key instantly on screen and via email." },
  { step: "03", title: "Activate & Enjoy", desc: "Follow the setup guide and start using your product immediately." },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function ProductEditorPage() {
  const router = useRouter();
  const params = useParams();
  const rawId = params?.id as string | undefined;
  const productId = rawId || "new";
  const isNew = !rawId || rawId === "new";

  const [categories, setCategories] = useState<Category[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "general" | "pricing" | "content" | "guarantees" | "media"
  >("general");

  // Form states
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [image, setImage] = useState("");
  const [tag, setTag] = useState("");
  const [stock, setStock] = useState("10");
  const [categoryId, setCategoryId] = useState("");
  const [groupId, setGroupId] = useState("");
  const [productSlug, setProductSlug] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isTrending, setIsTrending] = useState(false);

  // Delivery options state: auto (instant key pool) vs manual (dispatch by seller)
  const [deliveryType, setDeliveryType] = useState<"auto" | "manual">("auto");
  const [stockKeys, setStockKeys] = useState("");

  // Details JSON states
  const [bannerBadge, setBannerBadge] = useState("Instant Delivery");
  const [activeViewers, setActiveViewers] = useState("12");
  const [soldCountText, setSoldCountText] = useState("New Release");
  const [rating, setRating] = useState("5.0");
  const [reviewCount, setReviewCount] = useState("0");
  const [aboutText, setAboutText] = useState("");
  const [aboutTagsInput, setAboutTagsInput] = useState(DEFAULT_ABOUT_TAGS.join(", "));
  const [whatYouGetItems, setWhatYouGetItems] = useState<string[]>([...DEFAULT_WHAT_YOU_GET]);
  const [variants, setVariants] = useState<VariantOption[]>([...DEFAULT_VARIANTS]);
  const [features, setFeatures] = useState([...DEFAULT_FEATURES]);
  const [howItWorks, setHowItWorks] = useState([...DEFAULT_HOW_IT_WORKS]);

  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.url) {
        setImage(data.url);
        showToast("Product image uploaded successfully!");
      } else {
        showToast(data.error || "Failed to upload image", "error");
      }
    } catch {
      showToast("Network error uploading file", "error");
    } finally {
      setIsUploadingImage(false);
    }
  };

  // Stock keys helpers for auto-delivery
  const handleStockKeysChange = (val: string) => {
    setStockKeys(val);
    const validLines = val.split("\n").map((l) => l.trim()).filter(Boolean);
    if (deliveryType === "auto" && validLines.length > 0) {
      setStock(validLines.length.toString());
    }
  };

  const handleDeduplicateKeys = () => {
    const lines = stockKeys.split("\n").map((l) => l.trim()).filter(Boolean);
    const unique = Array.from(new Set(lines));
    const text = unique.join("\n");
    setStockKeys(text);
    setStock(unique.length.toString());
    showToast(`Removed duplicates (${unique.length} unique keys in stock)`);
  };

  const handleCleanLines = () => {
    const lines = stockKeys.split("\n").map((l) => l.trim()).filter(Boolean);
    const text = lines.join("\n");
    setStockKeys(text);
    setStock(lines.length.toString());
    showToast(`Cleaned blank lines (${lines.length} keys in stock)`);
  };

  const handleClearKeys = () => {
    setStockKeys("");
    setStock("0");
    showToast("Cleared stock keys");
  };

  // Fetch categories, groups, and product data
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [catRes, grpRes] = await Promise.all([
        fetch("/api/admin/categories"),
        fetch("/api/admin/groups"),
      ]);

      if (catRes.ok) {
        const d = await catRes.json();
        setCategories(d.categories || []);
      }
      if (grpRes.ok) {
        const d = await grpRes.json();
        setGroups(d.groups || []);
      }

      // If editing, fetch the product
      if (!isNew) {
        const prodRes = await fetch(`/api/admin/products/${productId}`);
        if (!prodRes.ok) {
          showToast("Product not found", "error");
          router.push("/admin/products");
          return;
        }
        const { product: p } = await prodRes.json();

        // Populate form with product data
        setTitle(p.title);
        setDesc(p.desc);
        setPrice(p.price.toString());
        setOriginalPrice(p.originalPrice ? p.originalPrice.toString() : "");
        setImage(p.image || "");
        setTag(p.tag || "");
        setStock(p.stock.toString());
        setCategoryId(p.categoryId || "");
        setGroupId(p.groupId || "");
        setProductSlug(p.slug || "");
        setIsFeatured(Boolean(p.isFeatured));
        setIsTrending(Boolean(p.isTrending));

        const d = p.details || {};
        setBannerBadge(d.bannerBadge || "Instant Delivery");
        setActiveViewers((d.activeViewers || 28).toString());
        setSoldCountText(d.soldCountText || "1,407+ SOLD");
        setRating((d.rating || 4.9).toString());
        setReviewCount((d.reviewCount || 1300).toString());
        setAboutText(d.aboutText || p.desc);
        setAboutTagsInput((d.aboutTags || DEFAULT_ABOUT_TAGS).join(", "));
        setWhatYouGetItems(d.whatYouGet || [...DEFAULT_WHAT_YOU_GET]);
        setVariants(d.variants || [...DEFAULT_VARIANTS]);
        setFeatures(d.features || [...DEFAULT_FEATURES]);
        setHowItWorks(d.howItWorks || [...DEFAULT_HOW_IT_WORKS]);

        // Load delivery type & stock keys for future editing and mode toggling
        setDeliveryType(d.deliveryType === "manual" ? "manual" : "auto");
        if (Array.isArray(d.stockKeys)) {
          setStockKeys(d.stockKeys.join("\n"));
        } else if (typeof d.stockKeys === "string") {
          setStockKeys(d.stockKeys);
        } else {
          setStockKeys("");
        }
      }
    } catch (e) {
      console.error(e);
      showToast("Failed to load data", "error");
    } finally {
      setLoading(false);
    }
  }, [isNew, productId, router]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Save product (create or update)
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !price) {
      showToast("Title and price are required", "error");
      return;
    }

    setSaving(true);
    try {
      const validKeys = stockKeys
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      // In auto delivery, if keys are entered, sync stock to valid key count; otherwise keep user-specified stock
      const calculatedStock =
        deliveryType === "auto" && validKeys.length > 0
          ? validKeys.length
          : parseInt(stock) || 0;

      const detailsPayload: ProductDetails = {
        bannerBadge:
          deliveryType === "manual" && (bannerBadge === "Instant Delivery" || !bannerBadge)
            ? "Manual Delivery"
            : bannerBadge,
        activeViewers: parseInt(activeViewers) || 28,
        soldCountText,
        rating: parseFloat(rating) || 5.0,
        reviewCount: parseInt(reviewCount) || 100,
        aboutText,
        aboutTags: aboutTagsInput
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        whatYouGet: whatYouGetItems.filter((s) => s.trim()),
        variants,
        features,
        howItWorks,
        deliveryType,
        stockKeys: validKeys,
      };

      const payload = {
        title,
        desc,
        price: parseFloat(price),
        originalPrice: originalPrice ? parseFloat(originalPrice) : null,
        image: image || null,
        tag: tag || null,
        stock: calculatedStock,
        isFeatured,
        isTrending,
        categoryId: categoryId || null,
        groupId: groupId || null,
        details: detailsPayload,
      };

      const url = isNew ? "/api/admin/products" : `/api/admin/products/${productId}`;
      const method = isNew ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Save failed");
      }

      showToast(isNew ? "Product created successfully!" : "Product updated successfully!");

      if (isNew) {
        // Redirect to the products list after creation
        setTimeout(() => router.push("/admin/products"), 800);
      }
    } catch (e: unknown) {
      const err = e as Error;
      showToast(err.message || "Failed to save product", "error");
    } finally {
      setSaving(false);
    }
  };

  // Variant helpers
  const handleAddVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        id: `var-${Date.now()}`,
        name: "New Option",
        price: parseFloat(price) || 1.0,
        unitPrice: "$1.00/mo",
        stock: 0,
      },
    ]);
  };

  const handleUpdateVariant = (index: number, field: keyof VariantOption, val: string | number | boolean) => {
    setVariants((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: val };
      return next;
    });
  };

  const handleRemoveVariant = (index: number) => {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  // Tab definitions
  const tabs = [
    { key: "general" as const, label: "General Info", icon: Tag },
    { key: "pricing" as const, label: `Pricing & Variants (${variants.length})`, icon: DollarSign },
    { key: "content" as const, label: "About & Checklist", icon: CheckCircle2 },
    { key: "guarantees" as const, label: "Guarantees & Steps", icon: ShieldCheck },
    { key: "media" as const, label: "Media & Social Proof", icon: Sparkles },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32 text-slate-500">
        <Loader2 size={28} className="animate-spin text-rose-500 mr-3" />
        <span className="text-sm">{isNew ? "Preparing editor..." : "Loading product..."}</span>
      </div>
    );
  }

  return (
    <div className="space-y-0 animate-fade-in pb-12">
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

      {/* ─── TOP HEADER ─── */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 to-rose-600 flex items-center justify-center text-white shadow-lg shadow-rose-950/50">
                <Package size={18} />
              </div>
              {isNew ? "Create New Product" : "Edit Product"}
            </h1>
            <p className="text-[11px] text-slate-400 mt-0.5 ml-[3.25rem]">
              {isNew
                ? "Configure your product listing with storefront layout, variants, and guarantee cards."
                : `Editing: ${title || "..."} ${productSlug ? `• /products/${productSlug}` : ""}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isNew && productSlug && (
            <a
              href={getMainStoreUrl(`/products/${productSlug}`)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300 transition-colors border border-white/10"
            >
              <ExternalLink size={13} />
              <span>Preview Live</span>
            </a>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-950/40 disabled:opacity-50 transition-all active:scale-95"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            <span>{isNew ? "Create Product" : "Save Changes"}</span>
          </button>
        </div>
      </div>

      {/* ─── EDITOR CONTAINER ─── */}
      <div className="rounded-2xl bg-[#0d0d15] border border-[#1e1e2f] overflow-hidden">
        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-6 border-b border-[#1e1e2f] bg-[#0f0f19] overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-3.5 text-xs font-semibold border-b-2 transition-all whitespace-nowrap ${
                  activeTab === tab.key
                    ? "border-rose-500 text-white bg-white/[0.03]"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Icon size={13} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Editor Body */}
        <form onSubmit={handleSave} className="p-6 space-y-6">
          {/* ─── TAB 1: GENERAL ─── */}
          {activeTab === "general" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Product Title <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Netflix Subscription - 1 Month"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#141422] border border-[#232338] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Badge Tag (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. HOT, INSTANT, STREAMING, 4K UHD"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#141422] border border-[#232338] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Category Selector */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-300">Category</label>
                    <Link
                      href="/admin/categories"
                      target="_blank"
                      className="text-[11px] text-rose-400 hover:underline"
                    >
                      + Manage
                    </Link>
                  </div>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#141422] border border-[#232338] text-white text-xs focus:outline-none focus:border-rose-500"
                  >
                    <option value="">None (Uncategorized)</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Group Selector */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-300">Product Group</label>
                    <Link
                      href="/admin/categories"
                      target="_blank"
                      className="text-[11px] text-purple-400 hover:underline"
                    >
                      + Manage
                    </Link>
                  </div>
                  <select
                    value={groupId}
                    onChange={(e) => setGroupId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#141422] border border-[#232338] text-white text-xs focus:outline-none focus:border-purple-500"
                  >
                    <option value="">None (No Group)</option>
                    {groups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Short Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Short Overview / Subtitle
                </label>
                <textarea
                  rows={2}
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="Brief headline or warranty summary for catalog cards..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#141422] border border-[#232338] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-rose-500 resize-none"
                />
              </div>

              {/* ─── DELIVERY OPTION & STOCK MANAGEMENT ─── */}
              <div className="p-5 rounded-2xl bg-[#12121f] border border-[#202033] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Zap size={16} className="text-amber-400" />
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                        Delivery Method & Stock
                      </h3>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Select delivery mechanism: Automated instant license keys or manual fulfillment.
                    </p>
                  </div>

                  {/* Delivery Status Indicator Pill */}
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all ${
                        deliveryType === "auto"
                          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                          : "bg-blue-500/15 text-blue-400 border-blue-500/30"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          deliveryType === "auto" ? "bg-emerald-400 animate-pulse" : "bg-blue-400"
                        }`}
                      />
                      {deliveryType === "auto" ? "⚡ Auto Delivery" : "✋ Manual Delivery"}
                    </span>
                  </div>
                </div>

                {/* 2 Delivery Option Cards (Auto vs Manual) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Auto Delivery Card */}
                  <div
                    onClick={() => setDeliveryType("auto")}
                    className={`cursor-pointer p-4 rounded-xl border transition-all relative flex flex-col justify-between gap-3 ${
                      deliveryType === "auto"
                        ? "bg-emerald-500/10 border-emerald-500/50 shadow-lg shadow-emerald-950/30"
                        : "bg-[#161626] border-[#25253b] hover:border-slate-700 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            deliveryType === "auto"
                              ? "bg-emerald-500/20 text-emerald-400"
                              : "bg-white/5 text-slate-400"
                          }`}
                        >
                          <Zap size={18} className={deliveryType === "auto" ? "fill-emerald-400" : ""} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">Auto Delivery</span>
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                              INSTANT
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                            Instant digital delivery via automated license/serial stock pool upon checkout.
                          </p>
                        </div>
                      </div>

                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                          deliveryType === "auto"
                            ? "bg-emerald-500 border-emerald-500 text-white"
                            : "border-slate-600 bg-black/20 text-transparent"
                        }`}
                      >
                        <Check size={12} strokeWidth={3} />
                      </div>
                    </div>

                    <div className="text-[10px] text-emerald-400/90 font-mono flex items-center gap-1.5 pt-2 border-t border-white/5">
                      <KeyRound size={12} />
                      <span>Stock keys dispatched automatically 24/7</span>
                    </div>
                  </div>

                  {/* Manual Delivery Card */}
                  <div
                    onClick={() => setDeliveryType("manual")}
                    className={`cursor-pointer p-4 rounded-xl border transition-all relative flex flex-col justify-between gap-3 ${
                      deliveryType === "manual"
                        ? "bg-blue-500/10 border-blue-500/50 shadow-lg shadow-blue-950/30"
                        : "bg-[#161626] border-[#25253b] hover:border-slate-700 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            deliveryType === "manual"
                              ? "bg-blue-500/20 text-blue-400"
                              : "bg-white/5 text-slate-400"
                          }`}
                        >
                          <UserCheck size={18} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">Manual Delivery</span>
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                              MANUAL
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                            Order placed in queue for manual dispatch. You provide custom credentials.
                          </p>
                        </div>
                      </div>

                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                          deliveryType === "manual"
                            ? "bg-blue-500 border-blue-500 text-white"
                            : "border-slate-600 bg-black/20 text-transparent"
                        }`}
                      >
                        <Check size={12} strokeWidth={3} />
                      </div>
                    </div>

                    <div className="text-[10px] text-blue-400/90 font-mono flex items-center gap-1.5 pt-2 border-t border-white/5">
                      <CheckCircle2 size={12} />
                      <span>Fulfill manually via dashboard / tickets</span>
                    </div>
                  </div>
                </div>

                {/* Dynamic Delivery & Stock Box */}
                {deliveryType === "auto" ? (
                  /* AUTO: DEDICATED STOCK BOX */
                  <div className="p-4 rounded-xl bg-[#0d0d17] border border-emerald-500/30 space-y-3.5 animate-fade-in">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                          <KeyRound size={13} />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-white uppercase tracking-wider block">
                            Add Stock / License Keys (One per line)
                          </label>
                          <span className="text-[10px] text-slate-400">
                            Each line represents 1 license key, login credential, or serial code.
                          </span>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          {stockKeys.split("\n").map((l) => l.trim()).filter(Boolean).length} In Stock
                        </span>
                        <button
                          type="button"
                          onClick={handleDeduplicateKeys}
                          title="Remove duplicate keys"
                          className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 text-[10px] font-semibold border border-white/5 transition-colors cursor-pointer"
                        >
                          Deduplicate
                        </button>
                        <button
                          type="button"
                          onClick={handleCleanLines}
                          title="Clean blank lines"
                          className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 text-[10px] font-semibold border border-white/5 transition-colors cursor-pointer"
                        >
                          Trim
                        </button>
                        {stockKeys && (
                          <button
                            type="button"
                            onClick={handleClearKeys}
                            title="Clear all keys"
                            className="px-2 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-[10px] font-semibold transition-colors cursor-pointer"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Textarea for Stock Keys */}
                    <div className="relative">
                      <textarea
                        rows={6}
                        value={stockKeys}
                        onChange={(e) => handleStockKeysChange(e.target.value)}
                        placeholder={"XXXXX-XXXXX-XXXXX-XXXXX\nuser@gmail.com:password123\nACTIVATE-KEY-9992-ALPHA"}
                        className="w-full px-4 py-3 rounded-xl bg-[#090910] border border-[#232338] text-xs font-mono text-emerald-400 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 transition-colors leading-relaxed selection:bg-emerald-500/30"
                      />
                    </div>

                    {/* Bottom Sync Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-white/5 text-xs">
                      <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                        <Sparkles size={13} className="text-amber-400 shrink-0" />
                        <span>
                          {stockKeys.split("\n").map((l) => l.trim()).filter(Boolean).length > 0
                            ? `Stock count is auto-synced to ${stockKeys.split("\n").map((l) => l.trim()).filter(Boolean).length} available items.`
                            : "Paste digital keys/serials above to populate stock, or adjust units manually."}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <label className="text-[11px] font-semibold text-slate-300">Stock Units:</label>
                        <input
                          type="number"
                          min="0"
                          value={stock}
                          onChange={(e) => setStock(e.target.value)}
                          className="w-20 px-2.5 py-1 rounded-lg bg-[#141422] border border-[#232338] text-white text-xs font-mono text-center focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  /* MANUAL: INFORMATIONAL AND MANUAL STOCK BOX */
                  <div className="p-4 rounded-xl bg-[#0d0d17] border border-blue-500/30 space-y-3.5 animate-fade-in">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                        <UserCheck size={16} />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-white">Manual Delivery Mode Active</h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          Purchased orders will appear in your orders dashboard requiring manual fulfillment. You dispatch the account or service details directly to the buyer.
                        </p>
                        <p className="text-[10px] text-blue-300/90 mt-1">
                          💡 You can move this product to <strong>Auto Delivery</strong> anytime in the future by clicking Auto above and adding stock keys.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-white/5 text-xs">
                      <span className="text-[11px] text-slate-400">
                        Available quantity you can manually fulfill:
                      </span>
                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <label className="text-[11px] font-semibold text-slate-300">Manual Stock Quantity:</label>
                        <input
                          type="number"
                          min="0"
                          value={stock}
                          onChange={(e) => setStock(e.target.value)}
                          className="w-20 px-2.5 py-1 rounded-lg bg-[#141422] border border-[#232338] text-white text-xs font-mono text-center focus:outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Homepage Placements: Popular & Trending */}
              <div className="p-4 rounded-2xl bg-[#12121f] border border-[#202033] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles size={15} className="text-amber-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Storefront Homepage Placement
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Control which storefront sections feature this product
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {/* Popular Subscriptions Toggle */}
                  <div
                    onClick={() => setIsFeatured(!isFeatured)}
                    className={`cursor-pointer p-3.5 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                      isFeatured
                        ? "bg-amber-500/10 border-amber-500/40 shadow-lg shadow-amber-950/20"
                        : "bg-[#161626] border-[#25253b] hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          isFeatured
                            ? "bg-amber-500/20 text-amber-400"
                            : "bg-white/5 text-slate-400"
                        }`}
                      >
                        <Star size={16} className={isFeatured ? "fill-amber-400" : ""} />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-white">Popular Subscriptions</span>
                          {isFeatured && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                          Featured in the top Popular Subscriptions row on the home page.
                        </p>
                      </div>
                    </div>
                    <div
                      className={`w-10 h-5 rounded-full p-0.5 transition-colors relative shrink-0 mt-0.5 ${
                        isFeatured ? "bg-amber-500" : "bg-slate-700"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-white transition-transform ${
                          isFeatured ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </div>
                  </div>

                  {/* Trending Now Toggle */}
                  <div
                    onClick={() => setIsTrending(!isTrending)}
                    className={`cursor-pointer p-3.5 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                      isTrending
                        ? "bg-rose-500/10 border-rose-500/40 shadow-lg shadow-rose-950/20"
                        : "bg-[#161626] border-[#25253b] hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          isTrending
                            ? "bg-rose-500/20 text-rose-400"
                            : "bg-white/5 text-slate-400"
                        }`}
                      >
                        <Flame size={16} className={isTrending ? "fill-rose-400" : ""} />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-white">Trending Now</span>
                          {isTrending && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                          Highlighted in the Trending Now grid on the home page.
                        </p>
                      </div>
                    </div>
                    <div
                      className={`w-10 h-5 rounded-full p-0.5 transition-colors relative shrink-0 mt-0.5 ${
                        isTrending ? "bg-rose-500" : "bg-slate-700"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-white transition-transform ${
                          isTrending ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ─── TAB 2: PRICING & VARIANTS ─── */}
          {activeTab === "pricing" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-[#12121f] border border-[#202033]">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Base Price ($) <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.57"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#141422] border border-[#232338] text-white text-xs font-mono focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Original Price ($ strikethrough)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="1.57"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#141422] border border-[#232338] text-white text-xs font-mono focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-300">
                      Total Stock
                    </label>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${
                        deliveryType === "auto"
                          ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                          : "bg-blue-500/20 text-blue-300 border-blue-500/30"
                      }`}
                    >
                      {deliveryType === "auto" ? "⚡ Auto" : "✋ Manual"}
                    </span>
                  </div>
                  <input
                    type="number"
                    min="0"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#141422] border border-[#232338] text-white text-xs font-mono focus:outline-none focus:border-rose-500"
                  />
                  {deliveryType === "auto" && (
                    <p className="text-[10px] text-emerald-400/80 mt-1">
                      {stockKeys.split("\n").map((l) => l.trim()).filter(Boolean).length} keys in digital stock pool
                    </p>
                  )}
                </div>
              </div>

              {/* Variants Tile Repeater */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Layers size={14} className="text-rose-400" />
                      Storefront Variant Tiles (Select Option Grid)
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      These options appear in the 2x2 grid on the product page (e.g. 1 Month, 3 Months, 12 Months).
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddVariant}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 text-xs font-semibold border border-rose-500/30 transition-colors"
                  >
                    <Plus size={13} />
                    Add Option Tile
                  </button>
                </div>

                <div className="space-y-2.5">
                  {variants.map((v, idx) => (
                    <div
                      key={v.id || idx}
                      className="flex flex-col md:flex-row items-start md:items-center gap-3 p-3.5 rounded-xl bg-[#12121f] border border-[#202033]"
                    >
                      <div className="flex-1 w-full">
                        <label className="text-[10px] text-slate-400 block mb-1">Option Name</label>
                        <input
                          type="text"
                          value={v.name}
                          onChange={(e) => handleUpdateVariant(idx, "name", e.target.value)}
                          placeholder="e.g. 1 Month"
                          className="w-full px-3 py-1.5 rounded-lg bg-[#161626] border border-[#27273f] text-white text-xs"
                        />
                      </div>

                      <div className="w-full md:w-28">
                        <label className="text-[10px] text-slate-400 block mb-1">Price ($)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={v.price}
                          onChange={(e) =>
                            handleUpdateVariant(idx, "price", parseFloat(e.target.value) || 0)
                          }
                          className="w-full px-3 py-1.5 rounded-lg bg-[#161626] border border-[#27273f] text-white text-xs font-mono"
                        />
                      </div>

                      <div className="w-full md:w-28">
                        <label className="text-[10px] text-slate-400 block mb-1">Unit / Mo Note</label>
                        <input
                          type="text"
                          value={v.unitPrice || ""}
                          onChange={(e) => handleUpdateVariant(idx, "unitPrice", e.target.value)}
                          placeholder="$0.57/mo"
                          className="w-full px-3 py-1.5 rounded-lg bg-[#161626] border border-[#27273f] text-white text-xs"
                        />
                      </div>

                      <div className="w-full md:w-24">
                        <label className="text-[10px] text-slate-400 block mb-1">Discount Tag</label>
                        <input
                          type="text"
                          value={v.discount || ""}
                          onChange={(e) => handleUpdateVariant(idx, "discount", e.target.value)}
                          placeholder="-46%"
                          className="w-full px-3 py-1.5 rounded-lg bg-[#161626] border border-[#27273f] text-emerald-400 text-xs"
                        />
                      </div>

                      <div className="w-full md:w-20">
                        <label className="text-[10px] text-slate-400 block mb-1">Stock</label>
                        <input
                          type="number"
                          value={v.stock}
                          onChange={(e) =>
                            handleUpdateVariant(idx, "stock", parseInt(e.target.value) || 0)
                          }
                          className="w-full px-3 py-1.5 rounded-lg bg-[#161626] border border-[#27273f] text-white text-xs font-mono"
                        />
                      </div>

                      <div className="flex items-center gap-2 pt-2 md:pt-4">
                        <label className="flex items-center gap-1.5 text-[11px] text-yellow-300 font-semibold cursor-pointer">
                          <input
                            type="checkbox"
                            checked={!!v.isBestValue}
                            onChange={(e) =>
                              handleUpdateVariant(idx, "isBestValue", e.target.checked)
                            }
                            className="rounded text-yellow-500 bg-[#161626] border-[#27273f]"
                          />
                          Best Value
                        </label>

                        <button
                          type="button"
                          onClick={() => handleRemoveVariant(idx)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors ml-2"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ─── TAB 3: CONTENT & CHECKLIST ─── */}
          {activeTab === "content" && (
            <div className="space-y-6">
              {/* About This Account Card */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Tag size={14} className="text-rose-400" />
                  About This Account Text
                </label>
                <p className="text-[11px] text-slate-400">
                  Renders in the left-hand &quot;About this account&quot; panel on the product page.
                </p>
                <textarea
                  rows={4}
                  value={aboutText}
                  onChange={(e) => setAboutText(e.target.value)}
                  placeholder="Account origin, warranty conditions, NFA/FA details..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#141422] border border-[#232338] text-white text-xs focus:outline-none focus:border-rose-500 resize-none"
                />
              </div>

              {/* Pill Badges */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Account Pill Badges (Comma-separated)
                </label>
                <input
                  type="text"
                  value={aboutTagsInput}
                  onChange={(e) => setAboutTagsInput(e.target.value)}
                  placeholder="NFA, Browser login, TV not guaranteed, Country supplied"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#141422] border border-[#232338] text-white text-xs focus:outline-none focus:border-rose-500"
                />
                <div className="flex gap-2 flex-wrap mt-2">
                  {aboutTagsInput
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean)
                    .map((badge, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-white/5 border border-white/10 text-slate-300"
                      >
                        • {badge}
                      </span>
                    ))}
                </div>
              </div>

              {/* What You Get Checklist */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-emerald-400" />
                    &quot;What You Get&quot; Checklist
                  </label>
                  <button
                    type="button"
                    onClick={() => setWhatYouGetItems((prev) => [...prev, "New benefit item"])}
                    className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:underline"
                  >
                    <Plus size={12} /> Add Item
                  </button>
                </div>

                <div className="space-y-2">
                  {whatYouGetItems.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => {
                          const next = [...whatYouGetItems];
                          next[idx] = e.target.value;
                          setWhatYouGetItems(next);
                        }}
                        className="flex-1 px-3 py-1.5 rounded-xl bg-[#141422] border border-[#232338] text-white text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setWhatYouGetItems((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="p-1 text-slate-500 hover:text-red-400"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ─── TAB 4: GUARANTEES & HOW IT WORKS ─── */}
          {activeTab === "guarantees" && (
            <div className="space-y-6">
              {/* 6 Guarantee Cards */}
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 mb-1">
                  <ShieldCheck size={14} className="text-rose-400" />
                  6 Guarantee & FAQ Tiles
                </h4>
                <p className="text-[11px] text-slate-400 mb-3">
                  These 6 cards render below the main product hero on the storefront.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {features.map((feat, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-[#12121f] border border-[#202033] space-y-2"
                    >
                      <input
                        type="text"
                        value={feat.title}
                        onChange={(e) => {
                          const next = [...features];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setFeatures(next);
                        }}
                        placeholder="Card Title"
                        className="w-full px-2.5 py-1 rounded-lg bg-[#161626] border border-[#27273f] text-white text-xs font-semibold"
                      />
                      <textarea
                        rows={2}
                        value={feat.desc}
                        onChange={(e) => {
                          const next = [...features];
                          next[idx] = { ...next[idx], desc: e.target.value };
                          setFeatures(next);
                        }}
                        placeholder="Explanation / terms..."
                        className="w-full px-2.5 py-1 rounded-lg bg-[#161626] border border-[#27273f] text-slate-300 text-[11px] resize-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* 3 Step Guide */}
              <div className="pt-2">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 mb-1">
                  <Clock size={14} className="text-rose-400" />
                  &quot;How Does It Work?&quot; 3-Step Guide
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                  {howItWorks.map((hw, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-[#12121f] border border-[#202033] space-y-2"
                    >
                      <span className="text-xs font-black text-rose-500 block">{hw.step}</span>
                      <input
                        type="text"
                        value={hw.title}
                        onChange={(e) => {
                          const next = [...howItWorks];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setHowItWorks(next);
                        }}
                        placeholder="Step Title"
                        className="w-full px-2.5 py-1 rounded-lg bg-[#161626] border border-[#27273f] text-white text-xs font-semibold"
                      />
                      <textarea
                        rows={2}
                        value={hw.desc}
                        onChange={(e) => {
                          const next = [...howItWorks];
                          next[idx] = { ...next[idx], desc: e.target.value };
                          setHowItWorks(next);
                        }}
                        placeholder="Step instruction..."
                        className="w-full px-2.5 py-1 rounded-lg bg-[#161626] border border-[#27273f] text-slate-300 text-[11px] resize-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ─── TAB 5: MEDIA & SOCIAL PROOF ─── */}
          {activeTab === "media" && (
            <div className="space-y-5">
              {/* Product Hero Image / Poster */}
              <div className="p-4 rounded-xl bg-[#0e0e1a] border border-[#232338] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <ImageIcon size={14} className="text-rose-400" />
                    Product Poster / Hero Banner Image
                  </label>
                  {image && (
                    <button
                      type="button"
                      onClick={() => setImage("")}
                      className="text-[11px] text-red-400 hover:text-red-300 transition-colors"
                    >
                      Remove image
                    </button>
                  )}
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  This image appears on the storefront product cards and as the main hero banner on the product details page. Upload an image file or enter a path/URL.
                </p>

                {/* Upload or enter URL */}
                <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
                  <label className="relative inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white text-xs font-semibold cursor-pointer transition-all shadow-md shadow-rose-950/30 shrink-0">
                    {isUploadingImage ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload size={14} />
                        <span>Upload Image File</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={isUploadingImage}
                      onChange={handleImageFileUpload}
                      className="hidden"
                    />
                  </label>

                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Or enter path / URL (e.g. /netflix.png, /streaming.jpg, https://...)"
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#141422] border border-[#232338] text-white text-xs focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>

                {/* Live Image Preview */}
                {image && (
                  <div className="relative mt-3 rounded-xl overflow-hidden border border-white/10 aspect-[16/9] max-w-md bg-black/40">
                    <img
                      src={image}
                      alt="Product preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 px-2.5 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[10px] font-semibold text-emerald-400 border border-emerald-500/30">
                      Active Image Preview
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Banner Subtitle / Watermark Badge
                  </label>
                  <input
                    type="text"
                    value={bannerBadge}
                    onChange={(e) => setBannerBadge(e.target.value)}
                    placeholder="e.g. Netflix NFA"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#141422] border border-[#232338] text-white text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Sold Count Text
                  </label>
                  <input
                    type="text"
                    value={soldCountText}
                    onChange={(e) => setSoldCountText(e.target.value)}
                    placeholder="1,407+ SOLD"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#141422] border border-[#232338] text-white text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Active Live Viewers
                  </label>
                  <input
                    type="number"
                    value={activeViewers}
                    onChange={(e) => setActiveViewers(e.target.value)}
                    placeholder="28"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#141422] border border-[#232338] text-white text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Rating (out of 5)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                    placeholder="4.9"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#141422] border border-[#232338] text-white text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Review Count
                  </label>
                  <input
                    type="number"
                    value={reviewCount}
                    onChange={(e) => setReviewCount(e.target.value)}
                    placeholder="1300"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#141422] border border-[#232338] text-white text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-[#1e1e2f]">
            <Link
              href="/admin/products"
              className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold transition-colors"
            >
              ← Back to Products
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-950/40 disabled:opacity-50 transition-all active:scale-95"
            >
              {saving && <Loader2 size={14} className="animate-spin" />}
              <span>{isNew ? "Create Product" : "Save Changes"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
