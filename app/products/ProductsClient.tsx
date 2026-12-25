"use client";

import React, { useState, useEffect, useTransition, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  X,
  Check,
  ShoppingCart,
  Zap,
  ShieldCheck,
  Clock,
  Headphones,
  ChevronDown,
  Layers,
  LayoutGrid,
  List,
  Bot,
  Cloud,
  GraduationCap,
  Gamepad2,
  Music,
  Tv,
  Palette,
  Shield,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useCurrency } from "../context/CurrencyContext";

/* ─── Types ────────────────────────────────────────── */

interface CategoryAPI {
  id: string;
  name: string;
  slug: string;
  color: string | null;
  count: number;
  products: { id: string; title: string; slug: string; image: string | null; tag: string | null }[];
}

interface ProductItem {
  id: string;
  title: string;
  slug: string;
  desc: string;
  price: number;
  originalPrice?: number | null;
  image?: string | null;
  tag?: string | null;
  rating?: number;
  reviews?: number;
  stock?: number;
  isFeatured?: boolean;
  isTrending?: boolean;
  details?: any;
  categoryId?: string | null;
  category?: {
    id: string;
    name: string;
    slug: string;
    color?: string | null;
  } | null;
}

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "best", label: "Best Sellers" },
  { value: "price_asc", label: "Price: Low → High" },
  { value: "price_desc", label: "Price: High → Low" },
  { value: "newest", label: "Newest" },
  { value: "name", label: "Name: A–Z" },
];

/* ── Tiny colored icon for each product in sidebar ── */
function ProductIcon({ title, color, image }: { title: string; color: string; image?: string | null }) {
  if (image) {
    return (
      <span className="w-6 h-6 rounded-full flex-shrink-0 overflow-hidden bg-white/5">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </span>
    );
  }

  const initials = title
    .split(/[\s\-–]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");

  return (
    <span
      className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0"
      style={{ background: color + "22", color }}
    >
      {initials || "?"}
    </span>
  );
}

/* ── Category icon & color mapping ── */
const CATEGORY_STYLE: Record<string, { icon: React.ElementType; color: string }> = {
  "ai-tools":           { icon: Bot,           color: "#a78bfa" },  // violet
  "cloud-storage":      { icon: Cloud,         color: "#38bdf8" },  // sky blue
  "education-learning": { icon: GraduationCap, color: "#fbbf24" },  // amber
  "gaming-gift-cards":  { icon: Gamepad2,      color: "#f87171" },  // red
  "music-audio":        { icon: Music,         color: "#34d399" },  // emerald
  "ott-platforms":      { icon: Tv,            color: "#f472b6" },  // pink
  "software-os":        { icon: Palette,       color: "#60a5fa" },  // blue
  "vpn-subscriptions":  { icon: Shield,        color: "#4ade80" },  // green
  "productivity-design": { icon: Palette,      color: "#fb923c" },  // orange
  "social-others":      { icon: Zap,           color: "#c084fc" },  // purple
};

function getCategoryStyle(slug: string) {
  return CATEGORY_STYLE[slug] || { icon: Layers, color: "#94a3b8" };
}

/* ─── Component ────────────────────────────────────── */

interface ProductsClientProps {
  initialCategories?: CategoryAPI[];
}

export default function ProductsClient({ initialCategories = [] }: ProductsClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addToCart } = useCart();
  const { format } = useCurrency();

  const rawCategory = searchParams.get("category") || searchParams.get("cat") || "all";
  const currentSearch = searchParams.get("search") || "";
  const currentSort = searchParams.get("sort") || "featured";

  const [categories, setCategories] = useState<CategoryAPI[]>(initialCategories);

  // Resolve category aliases (e.g. streaming -> ott-platforms, ai -> ai-tools, etc.)
  const currentCategory = useMemo(() => {
    if (!rawCategory || rawCategory === "all") return "all";
    const low = rawCategory.toLowerCase();
    const exact = categories.find((c) => c.slug === rawCategory || c.id === rawCategory);
    if (exact) return exact.slug;

    if (low === "streaming" || low === "ott") {
      const match = categories.find((c) => c.slug.includes("ott") || c.slug.includes("stream"));
      if (match) return match.slug;
    }
    if (low === "ai") {
      const match = categories.find((c) => c.slug.includes("ai"));
      if (match) return match.slug;
    }
    if (low === "music") {
      const match = categories.find((c) => c.slug.includes("music"));
      if (match) return match.slug;
    }
    if (low === "software" || low === "productivity" || low === "tools") {
      const match = categories.find((c) => c.slug.includes("product") || c.slug.includes("soft"));
      if (match) return match.slug;
    }
    if (low === "vpn" || low === "privacy") {
      const match = categories.find((c) => c.slug.includes("vpn"));
      if (match) return match.slug;
    }
    if (low === "games" || low === "gaming") {
      const match = categories.find((c) => c.slug.includes("gam"));
      if (match) return match.slug;
    }
    if (low === "cloud" || low === "storage") {
      const match = categories.find((c) => c.slug.includes("cloud"));
      if (match) return match.slug;
    }
    if (low === "education" || low === "learning") {
      const match = categories.find((c) => c.slug.includes("educ"));
      if (match) return match.slug;
    }
    return rawCategory;
  }, [rawCategory, categories]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState(currentSearch);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({});
  const [mobileView, setMobileView] = useState<"grid" | "list">("grid");
  const [, startTransition] = useTransition();

  /* Fetch categories */
  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => {
        if (d.categories) {
          setCategories(d.categories);
          // Auto-expand the active category
          if (currentCategory !== "all") {
            setExpandedCats((prev) => ({ ...prev, [currentCategory]: true }));
          }
        }
      })
      .catch(() => {});
  }, []);

  /* Sync search input when URL changes */
  useEffect(() => setSearchInput(currentSearch), [currentSearch]);

  /* Fetch products */
  useEffect(() => {
    setLoading(true);
    const p = new URLSearchParams();
    if (currentCategory !== "all") p.set("category", currentCategory);
    if (currentSearch.trim()) p.set("search", currentSearch.trim());
    if (currentSort) p.set("sort", currentSort);

    fetch(`/api/products?${p.toString()}`)
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [currentCategory, currentSearch, currentSort]);

  /* Total product count across all categories */
  const totalCount = useMemo(
    () => (categories.length ? categories.reduce((s, c) => s + c.count, 0) : products.length),
    [categories, products]
  );

  /* Helper: push query params */
  const updateParams = (next: { category?: string; search?: string; sort?: string }) => {
    const p = new URLSearchParams(searchParams.toString());
    if (next.category !== undefined) {
      next.category === "all" ? p.delete("category") : p.set("category", next.category);
    }
    if (next.search !== undefined) {
      next.search.trim() ? p.set("search", next.search.trim()) : p.delete("search");
    }
    if (next.sort !== undefined) {
      next.sort === "featured" ? p.delete("sort") : p.set("sort", next.sort);
    }
    startTransition(() => {
      const q = p.toString();
      router.push(`/products${q ? `?${q}` : ""}`, { scroll: false });
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ search: searchInput });
  };

  const handleClearSearch = () => {
    setSearchInput("");
    updateParams({ search: "" });
  };

  const handleAdd = (product: ProductItem, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    addToCart(
      {
        id: product.id,
        title: product.title,
        desc: product.desc,
        price: Number(product.price),
        originalPrice: product.originalPrice ? Number(product.originalPrice) : undefined,
        image: product.image || "/logo.png",
        tag: product.tag || "Instant",
      },
      false
    );
    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => setAddedIds((prev) => ({ ...prev, [product.id]: false })), 1200);
  };

  const toggleCategory = (slug: string) => {
    setExpandedCats((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  const activeCat = categories.find((c) => c.slug === currentCategory);

  /* ─── Sidebar content (shared between desktop & mobile drawer) ─── */
  const sidebarContent = (
    <>
      {/* Search */}
      <form onSubmit={handleSearchSubmit} className="relative mb-5">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
        <input
          type="text"
          placeholder="Search products..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onBlur={() => updateParams({ search: searchInput })}
          className="w-full bg-[#16161f] border border-white/8 rounded-lg pl-9 pr-8 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-white/20 transition-all"
        />
        {searchInput && (
          <button
            type="button"
            onClick={handleClearSearch}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
            aria-label="Clear search"
          >
            <X size={13} />
          </button>
        )}
      </form>

      {/* Category list with products */}
      <nav className="space-y-0.5">
        {/* All products */}
        <button
          onClick={() => { updateParams({ category: "all" }); setSidebarOpen(false); }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-all cursor-pointer ${
            currentCategory === "all"
              ? "bg-white/10 text-white"
              : "text-slate-400 hover:text-white hover:bg-white/5"
          }`}
        >
          <Layers size={14} className="flex-shrink-0 text-emerald-400" />
          <span>All products</span>
        </button>

        {/* Categories with collapsible product lists */}
        {categories.map((cat) => {
          const isExpanded = !!expandedCats[cat.slug];
          const isActive = currentCategory === cat.slug;
          const catStyle = getCategoryStyle(cat.slug);
          const CatIcon = catStyle.icon;
          const catColor = catStyle.color;

          return (
            <div key={cat.id}>
              {/* Category header row */}
              <button
                onClick={() => {
                  toggleCategory(cat.slug);
                  updateParams({ category: cat.slug });
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-all cursor-pointer group ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <span
                  className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 text-[10px]"
                  style={{ background: catColor + "22", color: catColor }}
                >
                  <CatIcon size={11} />
                </span>
                <span className="truncate flex-1 text-left">{cat.name}</span>

                {/* Count + Chevron */}
                <span className="flex items-center gap-1.5 flex-shrink-0">
                  {cat.count > 0 && (
                    <span className="text-[10px] text-slate-500 font-medium">{cat.count}</span>
                  )}
                  <ChevronDown
                    size={12}
                    className={`text-slate-600 transition-transform duration-200 ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </span>
              </button>

              {/* Expanded product list under category */}
              {isExpanded && cat.products.length > 0 && (
                <div className="ml-2 mt-0.5 mb-1 space-y-0.5 border-l border-white/5 pl-2">
                  {cat.products.map((p) => (
                    <Link
                      key={p.id}
                      href={`/products/${p.slug}`}
                      onClick={() => setSidebarOpen(false)}
                      className="flex items-center gap-2.5 px-2 py-1.5 rounded-md text-[12px] text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                    >
                      <ProductIcon title={p.title} color={catColor} image={p.image} />
                      <span className="truncate">{p.title}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </>
  );

  /* ─── JSX ────────────────────────────────────────── */
  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-2">
      <div className="flex gap-6 lg:h-[calc(100vh-8rem)] lg:items-start">
        {/* ═══ Left Sidebar (desktop) ═══ */}
        <aside className="hidden lg:block w-[220px] flex-shrink-0 h-full sticky top-28 self-start overflow-y-auto scrollbar-none pb-8">
          {sidebarContent}
        </aside>

        {/* ═══ Mobile sidebar toggle ═══ */}
        <button
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden fixed bottom-6 left-6 z-40 w-12 h-12 rounded-2xl bg-[#1a1a26] border border-white/10 shadow-2xl shadow-black/60 flex items-center justify-center text-white hover:bg-white/10 transition-all"
          aria-label="Open category sidebar"
        >
          <Layers size={18} />
        </button>

        {/* ═══ Mobile sidebar drawer ═══ */}
        {sidebarOpen && (
          <>
            <div
              className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
            <div className="lg:hidden fixed left-0 top-0 bottom-0 z-50 w-[260px] bg-[#0d0d14] border-r border-white/8 p-5 pt-6 overflow-y-auto animate-slide-in-left">
              <div className="flex items-center justify-between mb-5">
                <span className="text-xs font-bold text-white tracking-wider uppercase">Categories</span>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-slate-400 hover:text-white"
                >
                  <X size={14} />
                </button>
              </div>
              {sidebarContent}
            </div>
          </>
        )}

        {/* ═══ Main content ═══ */}
        <div className="flex-1 min-w-0 lg:h-full lg:overflow-y-auto lg:pr-2 product-scrollbar">
          {/* Mobile Category Pills Strip (Fast 1-touch category filtering on phone) */}
          <div className="lg:hidden mb-4 -mx-1 px-1">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
              <button
                onClick={() => updateParams({ category: "all" })}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 cursor-pointer transition-all ${
                  currentCategory === "all"
                    ? "bg-emerald-500 text-black shadow-md shadow-emerald-500/20 font-bold"
                    : "bg-[#14141f] border border-white/10 text-slate-300 hover:text-white"
                }`}
              >
                All ({totalCount || products.length})
              </button>
              {categories.map((cat) => {
                const isActive = currentCategory === cat.slug;
                return (
                  <button
                    key={cat.id}
                    onClick={() => updateParams({ category: cat.slug })}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 cursor-pointer transition-all flex items-center gap-1.5 ${
                      isActive
                        ? "bg-emerald-500 text-black shadow-md shadow-emerald-500/20 font-bold"
                        : "bg-[#14141f] border border-white/10 text-slate-300 hover:text-white"
                    }`}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ background: isActive ? "#000" : cat.color || "#10b981" }}
                    />
                    <span>{cat.name}</span>
                    <span className={isActive ? "text-black/75 text-[10px]" : "text-slate-500 text-[10px]"}>
                      ({cat.count})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Top bar: result count, view switcher & sort */}
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2.5">
            <div className="text-xs text-slate-400">
              {currentCategory !== "all" && activeCat ? (
                <span>
                  Showing{" "}
                  <strong className="text-white">{products.length}</strong>{" "}
                  {products.length === 1 ? "product" : "products"} in{" "}
                  <span className="text-white font-semibold">{activeCat.name}</span>
                </span>
              ) : currentSearch ? (
                <span>
                  <strong className="text-white">{products.length}</strong>{" "}
                  {products.length === 1 ? "result" : "results"} for &quot;
                  <span className="text-white">{currentSearch}</span>&quot;
                </span>
              ) : (
                <span>
                  <strong className="text-white">{totalCount || products.length}</strong> products •{" "}
                  <strong className="text-white">{categories.length}</strong> categories •{" "}
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Instant
                  </span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Mobile Grid/List View Switcher (phone only) */}
              <div className="sm:hidden flex items-center p-0.5 rounded-lg bg-[#14141e] border border-white/8">
                <button
                  type="button"
                  onClick={() => setMobileView("grid")}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    mobileView === "grid" ? "bg-white/15 text-white" : "text-slate-500 hover:text-slate-300"
                  }`}
                  aria-label="Grid View"
                  title="Grid View"
                >
                  <LayoutGrid size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setMobileView("list")}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    mobileView === "list" ? "bg-white/15 text-white" : "text-slate-500 hover:text-slate-300"
                  }`}
                  aria-label="List View"
                  title="List View"
                >
                  <List size={14} />
                </button>
              </div>

              {/* Sort Dropdown */}
              <div className="relative">
                <select
                  value={currentSort}
                  onChange={(e) => updateParams({ sort: e.target.value })}
                  className="appearance-none bg-[#14141e] border border-white/8 text-slate-300 text-xs font-medium rounded-lg pl-3 pr-8 py-2 focus:outline-none focus:border-white/20 cursor-pointer"
                  aria-label="Sort products"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value} className="bg-[#14141e] text-white">
                      {o.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="rounded-xl bg-[#111119] border border-white/5 animate-pulse overflow-hidden">
                  <div className="w-full aspect-[4/3] bg-white/5" />
                  <div className="p-2.5 sm:p-3.5 space-y-2">
                    <div className="w-3/4 h-3 sm:h-4 bg-white/5 rounded" />
                    <div className="w-1/3 h-2.5 sm:h-3 bg-white/5 rounded" />
                    <div className="w-full h-7 sm:h-8 bg-white/5 rounded-lg mt-2 sm:mt-3" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 px-6 rounded-2xl bg-[#0d0d16] border border-white/5 max-w-md mx-auto my-8">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto mb-3 text-rose-400">
                <Search size={22} />
              </div>
              <h3 className="text-base font-bold text-white mb-1">No products match your filters</h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto mb-5">
                Try clearing the search or selecting a different category.
              </p>
              <button
                onClick={() => { setSearchInput(""); updateParams({ category: "all", search: "", sort: "featured" }); }}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white text-xs font-semibold transition-all cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className={
              mobileView === "list"
                ? "flex flex-col gap-3 sm:grid sm:grid-cols-2 xl:grid-cols-4 sm:gap-4"
                : "grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4"
            }>
              {products.map((product) => {
                const isAdded = !!addedIds[product.id];
                const productHref = `/products/${product.slug || product.id}`;
                const inStock = (product.stock ?? 0) > 0;

                return (
                  <div
                    key={product.id}
                    className={`group rounded-xl bg-[#111119] border border-white/5 hover:border-white/12 transition-all duration-300 overflow-hidden hover:shadow-xl hover:shadow-black/40 ${
                      mobileView === "list"
                        ? "flex flex-row sm:flex-col sm:hover:-translate-y-0.5"
                        : "flex flex-col hover:-translate-y-0.5"
                    }`}
                  >
                    {/* Image */}
                    <Link
                      href={productHref}
                      className={`relative block bg-[#0e0e17] overflow-hidden ${
                        mobileView === "list"
                          ? "w-[110px] sm:w-full aspect-square sm:aspect-[4/3] shrink-0"
                          : "w-full aspect-[4/3]"
                      }`}
                    >
                      <Image
                        src={product.image || "/logo.png"}
                        alt={product.title}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#111119]/80 via-transparent to-transparent" />

                      {/* Stock badge */}
                      <div className={`absolute ${mobileView === "list" ? "top-1.5 right-1.5" : "top-2.5 right-2.5"}`}>
                        <span
                          className={`px-1.5 sm:px-2 py-[2px] sm:py-[3px] rounded text-[8px] sm:text-[9px] font-bold tracking-wider uppercase ${
                            inStock
                              ? "bg-emerald-500/90 text-black"
                              : "bg-red-500/90 text-white"
                          }`}
                        >
                          {inStock ? "IN STOCK" : "OUT OF STOCK"}
                        </span>
                      </div>

                      {/* Best price / tag badge */}
                      {product.originalPrice && product.originalPrice > product.price && (
                        <div className={`absolute ${mobileView === "list" ? "top-1.5 left-1.5" : "top-2.5 left-2.5"}`}>
                          <span className="px-1.5 sm:px-2 py-[2px] sm:py-[3px] rounded text-[8px] sm:text-[9px] font-bold tracking-wider uppercase bg-amber-500/90 text-black">
                            BestPrice
                          </span>
                        </div>
                      )}
                    </Link>

                    {/* Body */}
                    <div className={`flex-1 flex flex-col justify-between ${
                      mobileView === "list"
                        ? "p-2.5 sm:p-3.5 min-w-0"
                        : "p-2.5 sm:p-3.5"
                    }`}>
                      {/* Title */}
                      <Link href={productHref}>
                        <h3 className="font-semibold text-[12px] sm:text-[13px] text-white group-hover:text-emerald-300 transition-colors line-clamp-1 mb-1.5 sm:mb-3 cursor-pointer">
                          {product.title}
                        </h3>
                      </Link>

                      {/* Footer: Price + Actions */}
                      <div className={`flex items-end justify-between gap-1.5 sm:gap-2 flex-wrap pt-1.5 sm:pt-2 border-t border-white/5 ${
                        mobileView === "list" ? "mt-auto" : ""
                      }`}>
                        <div className="min-w-0">
                          <span className="block text-[8px] sm:text-[9px] font-semibold tracking-widest uppercase text-slate-500 mb-0.5">
                            Starting at
                          </span>
                          <div className="flex items-baseline gap-1 sm:gap-1.5 flex-wrap">
                            {product.originalPrice && product.originalPrice > product.price && (
                              <span className="text-[10px] sm:text-[11px] text-slate-500 line-through">
                                {format(Number(product.originalPrice))}
                              </span>
                            )}
                            <span className="text-sm sm:text-base font-extrabold text-white">
                              {format(Number(product.price))}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 ml-auto">
                          {/* Cart icon button */}
                          <button
                            onClick={(e) => handleAdd(product, e)}
                            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer border ${
                              isAdded
                                ? "bg-emerald-500 border-emerald-500 text-black"
                                : "bg-white/5 border-white/8 text-slate-400 hover:text-white hover:border-white/20"
                            }`}
                            aria-label={`Add ${product.title} to cart`}
                          >
                            {isAdded ? <Check size={13} className="stroke-[3]" /> : <ShoppingCart size={13} />}
                          </button>

                          {/* Buy now link */}
                          <Link
                            href={productHref}
                            className="h-7 sm:h-8 px-2 sm:px-3 rounded-lg bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-[10px] sm:text-[11px] font-bold flex items-center gap-1 sm:gap-1.5 transition-all shadow-md shadow-rose-950/40 shrink-0"
                          >
                            <ShoppingCart size={10} className="sm:w-[11px]" />
                            <span className="hidden min-[420px]:inline">Buy</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Bottom assurance strip */}
          <div className="mt-12 mb-4 rounded-xl bg-[#111119] border border-white/5 px-6 py-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="flex items-center gap-2.5">
                <Clock size={16} className="text-emerald-400 flex-shrink-0" />
                <div>
                  <div className="text-[11px] font-bold text-white">Instant Delivery</div>
                  <div className="text-[10px] text-slate-500">≈ 9 seconds</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Headphones size={16} className="text-sky-400 flex-shrink-0" />
                <div>
                  <div className="text-[11px] font-bold text-white">24/7 Support</div>
                  <div className="text-[10px] text-slate-500">Discord & Tickets</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck size={16} className="text-indigo-400 flex-shrink-0" />
                <div>
                  <div className="text-[11px] font-bold text-white">Verified & Active</div>
                  <div className="text-[10px] text-slate-500">100% Guaranteed</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Zap size={16} className="text-yellow-400 flex-shrink-0" />
                <div>
                  <div className="text-[11px] font-bold text-white">Best Price</div>
                  <div className="text-[10px] text-slate-500">Direct wholesale</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
