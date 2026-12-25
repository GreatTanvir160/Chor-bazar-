"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Star,
  Flame,
  CheckCircle2,
  Lock,
  Unlock,
  ShoppingCart,
  ShieldCheck,
  ChevronRight,
  Eye,
  CreditCard,
  Plus,
  Minus,
  Check,
  Share2,
  FileText,
  Zap,
  Sparkles,
  Smartphone,
  Tv,
  Headphones,
  KeyRound,
  ExternalLink,
} from "lucide-react";
import { useCart } from "@/app/context/CartContext";
import { useCurrency } from "@/app/context/CurrencyContext";

interface VariantOption {
  id: string;
  name: string;
  price: number;
  unitPrice?: string;
  discount?: string;
  stock: number;
  isBestValue?: boolean;
}

interface ProductProps {
  product: {
    id: string;
    title: string;
    slug: string;
    desc: string;
    price: number;
    originalPrice?: number | null;
    image?: string | null;
    tag?: string | null;
    stock: number;
    category?: { id: string; name: string; slug: string; color?: string | null } | null;
    group?: { id: string; name: string; slug: string } | null;
    details?: {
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
      addons?: any[];
      [key: string]: any;
    } | null;
  };
  relatedProducts?: any[];
  reviews?: Array<{ id: string; rating: number; title: string | null; body: string; createdAt: string; customer: { name: string } }>;
}

export default function ProductDetailClient({ product, relatedProducts = [], reviews: initialReviews = [] }: ProductProps) {
  const { addToCart, openCart } = useCart();
  const { format } = useCurrency();

  const details = product.details || {};
  const variants: VariantOption[] =
    details.variants && details.variants.length > 0
      ? details.variants
      : [
          {
            id: "opt-1",
            name: "Standard License",
            price: Number(product.price),
            unitPrice: format(Number(product.price)),
            stock: product.stock,
          },
        ];

  // Active states
  const [selectedVariant, setSelectedVariant] = useState<VariantOption>(variants[0] || { id: "1", name: "Default", price: product.price, stock: product.stock });
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [unlockedAddons, setUnlockedAddons] = useState<Record<string, boolean>>({});
  const [reviews, setReviews] = useState(initialReviews);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewBody, setReviewBody] = useState("");
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);

  // Calculations
  const unitPrice = selectedVariant.price;
  const subtotal = unitPrice * quantity;
  const discountPercent = selectedVariant.discount
    ? parseInt(selectedVariant.discount.replace(/[^0-9]/g, "")) || 0
    : 0;
  const savingsAmount = discountPercent > 0 ? (subtotal * (discountPercent / 100)) : 0;
  const totalDue = subtotal;

  // Metadata
  const activeViewers = details.activeViewers || 28;
  const soldCountText = details.soldCountText || "1,407+ SOLD";
  const publishedRating = reviews.length > 0
    ? reviews.reduce((total, review) => total + review.rating, 0) / reviews.length
    : null;
  const rating = publishedRating ?? details.rating ?? 4.9;
  const reviewCount = reviews.length > 0 ? reviews.length : details.reviewCount || 0;
  const bannerBadge = details.bannerBadge || `${product.title} NFA`;

  const aboutText =
    details.aboutText ||
    product.desc ||
    "Standard subscription terms with instant digital credentials. Fast replacement warranty and verified origin access.";

  const aboutTags =
    details.aboutTags && details.aboutTags.length > 0
      ? details.aboutTags
      : ["NFA", "Browser login", "TV not guaranteed", "Country supplied"];

  const whatYouGet =
    details.whatYouGet && details.whatYouGet.length > 0
      ? details.whatYouGet
      : [
          `${product.title} access for ${selectedVariant.name}`,
          "Email:password and account origin",
          "A login link when platform security requires one",
          "A checked replacement when supplied access fails",
        ];

  const features =
    details.features && details.features.length > 0
      ? details.features
      : [
          { title: "NFA Account", desc: "The email and password cannot be changed on standard terms." },
          { title: "Login Details", desc: "Delivery includes email:password and the account's country of origin." },
          { title: "Login Link When Needed", desc: "A browser or device-specific link may be included when security requires one." },
          { title: "Use a Browser First", desc: "Chrome, Brave, Firefox or Safari for the initial login. If challenged, connect to supplied origin country." },
          { title: "TV Not Guaranteed", desc: "Smart TV and TV apps may work, but TV access is not part of the standard guarantee." },
          { title: "Order Support", desc: "If the delivered item itself is incorrect, contact support with the invoice and clear proof." },
        ];

  const howItWorks =
    details.howItWorks && details.howItWorks.length > 0
      ? details.howItWorks
      : [
          { step: "01", title: "Pay", desc: "Choose the listing and term, then complete checkout." },
          { step: "02", title: "Get the login", desc: "Open the delivered email:password details and any country or device note included with them." },
          { step: "03", title: "Sign in", desc: "Use the supplied credentials without changing them. Send support your invoice and proof if the login fails." },
        ];

  const handleAddToCart = (openDrawer = false) => {
    addToCart(
      {
        id: `${product.id}-${selectedVariant.id}`,
        title: `${product.title} (${selectedVariant.name})`,
        desc: product.desc,
        price: selectedVariant.price,
        originalPrice: product.originalPrice || undefined,
        image: product.image || "/streaming.jpg",
        tag: product.tag || "Instant",
      },
      openDrawer
    );

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleBuyNow = () => {
    handleAddToCart(true);
  };

  const submitReview = async (event: React.FormEvent) => {
    event.preventDefault();
    setReviewLoading(true);
    const response = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: product.id, rating: reviewRating, title: reviewTitle, body: reviewBody }) });
    const data = await response.json();
    setReviewMessage(response.ok ? "Review submitted for approval." : data.error || "Unable to submit review.");
    if (response.ok) { setReviewBody(""); setReviewTitle(""); }
    setReviewLoading(false);
  };

  const handleAddAddon = (addon: any) => {
    addToCart(
      {
        id: addon.id,
        title: `${addon.title} (Addon Deal)`,
        price: addon.fromPrice * 0.95, // 5% discount
        image: addon.image,
        tag: "-5% Addon",
      },
      false
    );
    setUnlockedAddons((prev) => ({ ...prev, [addon.id]: true }));
  };

  // Determine items for "You may also like" â€” ONLY real related products from the database
  const recommendationItems =
    relatedProducts && relatedProducts.length > 0 ? relatedProducts : [];

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-16 space-y-8">
      {/* â”€â”€â”€ 1. BREADCRUMBS â”€â”€â”€ */}
      <nav className="flex items-center gap-2 text-xs text-neutral-400 font-medium">
        <Link href="/" className="hover:text-white transition-colors">
          Home
        </Link>
        <ChevronRight size={13} className="text-neutral-600" />
        <span className="hover:text-white transition-colors cursor-pointer">
          {product.category?.name || "Subscriptions"}
        </span>
        <ChevronRight size={13} className="text-neutral-600" />
        <span className="text-white font-semibold truncate max-w-[280px] sm:max-w-md">
          {product.title}
        </span>
      </nav>

      {/* â”€â”€â”€ 2. MAIN HERO SECTION (2-COLUMN GRID) â”€â”€â”€ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: HERO BANNER & SPECIFICATION CARDS (7 COLS) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Big Hero Banner Box */}
          <div className="relative w-full aspect-[16/9] rounded-2xl md:rounded-3xl bg-[#0b0b12] border border-white/[0.08] shadow-2xl overflow-hidden select-none group">
            {product.image ? (
              <div className="relative w-full h-full">
                <Image
                  src={product.image}
                  alt={product.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20 pointer-events-none" />

                {/* Sub-badge top right */}
                {bannerBadge && (
                  <div className="absolute top-4 right-4 z-10 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-neutral-200 flex items-center gap-1.5 shadow-lg">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    {bannerBadge}
                  </div>
                )}
              </div>
            ) : (
              <div className="relative w-full h-full bg-gradient-to-br from-[#12080a] via-[#0d0d15] to-[#08080c] flex flex-col justify-between p-6 sm:p-8">
                {/* Ambient Background Glows */}
                <div className="absolute -top-16 -left-16 w-72 h-72 rounded-full bg-red-600/15 blur-3xl pointer-events-none" />
                <div className="absolute -bottom-16 -right-16 w-80 h-80 rounded-full bg-rose-600/10 blur-3xl pointer-events-none" />

                {/* Top Bar inside Banner */}
                <div className="relative z-10 flex items-center justify-between">
                  {/* Product Logo / Monogram */}
                  <div className="flex items-center gap-2">
                    <span className="text-red-600 font-black text-2xl tracking-tighter drop-shadow-[0_2px_12px_rgba(220,38,38,0.5)]">
                      {product.title ? product.title.charAt(0).toUpperCase() : "⚡"}
                    </span>
                    <span className="text-white font-bold text-sm tracking-wide">
                      {product.title.split("-")[0].trim()}
                    </span>
                  </div>

                  {/* Sub-badge top right */}
                  <div className="px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/10 text-[11px] font-semibold text-neutral-300 flex items-center gap-1.5 shadow-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                    {bannerBadge}
                  </div>
                </div>

                {/* Center Graphic */}
                <div className="relative z-10 flex flex-col items-center justify-center my-auto py-4">
                  <div className="relative flex flex-col items-center justify-center text-center">
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-red-500/20 to-rose-500/5 border border-red-500/30 flex items-center justify-center shadow-[0_0_50px_rgba(239,68,68,0.2)] mb-3">
                      <span className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-red-400">
                        {product.title ? product.title.charAt(0).toUpperCase() : "⚡"}
                      </span>
                    </div>
                    <span className="text-white font-extrabold text-xl sm:text-2xl tracking-tight">
                      {product.title}
                    </span>
                  </div>
                </div>

                {/* Bottom Watermark */}
                <div className="relative z-10 flex items-center justify-between text-[11px] font-bold tracking-widest text-neutral-500">
                  <span className="uppercase text-[10px] tracking-wider text-neutral-400">
                    Official Digital Store
                  </span>
                  <span className="text-neutral-500 font-mono">
                    SOLAR <span className="text-red-500/80">MARKET</span>
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Metadata Row */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
            {/* Stock indicator */}
            <div className="flex items-center gap-1.5 font-bold tracking-wider text-emerald-400">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              {selectedVariant.stock > 0 ? "IN STOCK" : "OUT OF STOCK"}
            </div>

            <div className="text-neutral-600 hidden sm:inline">•</div>

            {/* Delivery Mode Badge */}
            <div>
              {details.deliveryType === "manual" ? (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/15 border border-blue-500/30 text-blue-300">
                  ✋ Manual Delivery
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                  ⚡ Instant Auto Delivery
                </span>
              )}
            </div>

            <div className="text-neutral-600">•</div>

            {/* Sold count */}
            <div className="flex items-center gap-1.5 text-neutral-400 font-medium">
              <Flame size={14} className="text-amber-500" />
              <span>{soldCountText}</span>
            </div>

            <div className="text-neutral-600">•</div>

            {/* Star Rating */}
            <div className="flex items-center gap-1.5 text-neutral-300 font-medium">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={13}
                    className="fill-amber-400 text-amber-400"
                  />
                ))}
              </div>
              <span>
                {rating.toFixed(1)} - {reviewCount.toLocaleString()} REVIEWS
              </span>
            </div>
          </div>

          {/* Product Title & Price Header */}
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 border-b border-white/[0.08] pb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {product.title}
            </h1>

            <div className="text-left sm:text-right shrink-0">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">
                PER EACH
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl sm:text-4xl font-black text-white">
                  {format(selectedVariant.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-sm font-semibold text-neutral-500 line-through">
                    {format(product.originalPrice)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Two Side-by-Side Spec Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Card 1: ABOUT THIS ACCOUNT */}
            <div className="p-5 rounded-2xl bg-[#0d0d15] border border-white/[0.07] flex flex-col justify-between space-y-4 hover:border-white/[0.12] transition-colors">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-neutral-300 text-xs font-bold uppercase tracking-wider">
                  <FileText size={15} className="text-red-500" />
                  <span>ABOUT THIS ACCOUNT</span>
                </div>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  {aboutText}
                </p>
              </div>

              {/* Bottom Pill Badges */}
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/[0.05]">
                {aboutTags.map((t, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-white/[0.04] border border-white/[0.08] text-neutral-400"
                  >
                    • {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Card 2: WHAT YOU GET */}
            <div className="p-5 rounded-2xl bg-[#0d0d15] border border-white/[0.07] flex flex-col justify-between space-y-4 hover:border-white/[0.12] transition-colors">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-neutral-300 text-xs font-bold uppercase tracking-wider">
                  <Zap size={15} className="text-teal-400" />
                  <span>WHAT YOU GET</span>
                </div>

                <div className="space-y-2.5">
                  {whatYouGet.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-neutral-300">
                      <div className="w-4 h-4 rounded-full bg-teal-500/15 border border-teal-500/40 flex items-center justify-center shrink-0 mt-0.5">
                        <Check size={10} className="text-teal-400 font-bold" />
                      </div>
                      <span className="leading-snug">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* â”€â”€â”€ ADD TO YOUR ORDER (UPSELL PANEL) â”€â”€â”€ */}
          {details.addons && details.addons.length > 0 && (
            <div className="p-5 rounded-2xl bg-gradient-to-r from-[#0d0d16] via-[#10101c] to-[#0d0d16] border border-white/[0.08] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
                    <Sparkles size={14} className="text-amber-400" />
                    <span>ADD TO YOUR ORDER</span>
                  </div>
                  <p className="text-[11px] text-neutral-400">
                    Add <span className="text-white font-semibold">{product.title}</span> to your cart first to unlock <span className="text-emerald-400 font-bold">-5%</span>
                  </p>
                </div>

                <Link href="/#popular-subscriptions" className="text-[11px] text-neutral-400 hover:text-white flex items-center gap-1">
                  Browse all â†’
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {details.addons.map((addon: any) => {
                  const isItemUnlocked = unlockedAddons[addon.id];
                  return (
                    <div
                      key={addon.id}
                      className="p-3.5 rounded-xl bg-[#141422] border border-white/[0.06] hover:border-white/[0.12] transition-all flex flex-col justify-between gap-3"
                    >
                      <div>
                        <h4 className="text-xs font-bold text-white">{addon.title}</h4>
                        <p className="text-[11px] text-neutral-400 mt-0.5">
                          from <span className="text-teal-400 font-semibold">{format(Number(addon.fromPrice || addon.price || 0))}</span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAddAddon(addon)}
                        className={`w-full py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                          isItemUnlocked
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                            : "bg-white/[0.04] hover:bg-white/[0.08] text-neutral-400 border border-white/[0.08]"
                        }`}
                      >
                        {isItemUnlocked ? (
                          <>
                            <Check size={12} className="text-emerald-400" /> Added
                          </>
                        ) : (
                          <>
                            <Lock size={12} className="text-neutral-500" /> Locked (-5%)
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: STICKY CHECKOUT PANEL (5 COLS) */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl md:rounded-3xl bg-[#0c0d15] border border-white/[0.08] p-5 sm:p-6 shadow-2xl space-y-6">
            {/* Social Proof Urgency Ticker Bar */}
            <div className="flex items-center justify-between text-[11px] font-medium text-neutral-400 px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.05]">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span>
                  <strong className="text-white">{activeViewers}</strong> people are currently viewing
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-1 text-neutral-400">
                <Flame size={13} className="text-red-500" />
                <span>
                  <strong className="text-white">1,827</strong> purchased
                </span>
              </div>
            </div>

            {/* Select Option Grid */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-neutral-300">
                Select option
              </label>

              <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2.5">
                {variants.map((v) => {
                  const isSelected = selectedVariant.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariant(v)}
                      className={`relative p-3 rounded-xl text-left transition-all border flex flex-col justify-between min-h-[96px] ${
                        isSelected
                          ? "bg-red-950/20 border-red-500 shadow-md shadow-red-950/40 ring-1 ring-red-500/50"
                          : "bg-[#12121e] border-white/[0.08] hover:border-white/[0.18]"
                      }`}
                    >
                      {/* Best Value Badge */}
                      {v.isBestValue && (
                        <div className="absolute -top-2.5 right-2 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-black text-[9px] font-black uppercase tracking-wider shadow-md">
                          👑 Best Value
                        </div>
                      )}

                      <div className="space-y-1">
                        <div className="text-xs font-bold text-white truncate pr-2">
                          {v.name}
                        </div>
                        <div className="inline-block px-1.5 py-0.2 rounded text-[10px] font-medium bg-teal-500/10 text-teal-400 border border-teal-500/20">
                          {v.stock} in stock
                        </div>
                      </div>

                      <div className="pt-2">
                        <div className="text-sm font-black text-white">
                          {format(v.price)}
                        </div>
                        {(v.unitPrice || v.discount) && (
                          <div className="text-[10px] text-neutral-400 flex items-center gap-1">
                            {v.unitPrice && <span>{v.unitPrice}</span>}
                            {v.discount && (
                              <span className="text-emerald-400 font-bold">{v.discount}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-semibold text-neutral-300">Quantity</span>
              <div className="flex items-center gap-2 rounded-xl bg-[#141422] border border-white/[0.08] p-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white transition-colors disabled:opacity-30"
                  disabled={quantity <= 1}
                >
                  <Minus size={13} />
                </button>
                <span className="w-8 text-center text-xs font-bold text-white">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white transition-colors"
                >
                  <Plus size={13} />
                </button>
              </div>
            </div>

            {/* Pricing Summary */}
            <div className="space-y-2 pt-2 border-t border-white/[0.06] text-xs">
              <div className="flex items-center justify-between text-neutral-400">
                <span>{quantity} x {selectedVariant.name}</span>
                <span className="text-white font-mono">{format(unitPrice * quantity)}</span>
              </div>

              <div className="flex items-center justify-between text-neutral-400">
                <span>You save {discountPercent}%</span>
                <span className="text-emerald-400 font-mono font-semibold">
                  -{format(savingsAmount)}
                </span>
              </div>

              <div className="flex items-baseline justify-between pt-2 border-t border-white/[0.06]">
                <div>
                  <span className="text-xs font-bold text-white block">Total due now</span>
                  <span className="text-[10px] text-neutral-500">Taxes at checkout</span>
                </div>
                <span className="text-2xl font-black text-white font-mono">
                  {format(totalDue)}
                </span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="space-y-2.5 pt-1">
              {/* Primary Buy Now Button (Vibrant Red) */}
              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-red-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-sm tracking-wide shadow-lg shadow-red-950/60 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Zap size={16} className="fill-white" />
                <span>Buy now</span>
              </button>

              <div className="text-center text-[11px] text-neutral-500 uppercase tracking-widest font-mono">
                or
              </div>

              {/* Secondary Add to Cart Button */}
              <button
                type="button"
                onClick={() => handleAddToCart(false)}
                className="w-full py-3 px-4 rounded-xl bg-[#141424] hover:bg-[#1a1a2e] border border-white/10 text-white font-semibold text-xs tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
              >
                {isAdded ? (
                  <>
                    <Check size={14} className="text-emerald-400" />
                    <span>Added to Cart!</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart size={14} />
                    <span>Add to cart</span>
                  </>
                )}
              </button>
            </div>

            {/* Legal Notice */}
            <p className="text-[11px] text-neutral-500 text-center leading-relaxed">
              By buying this product you automatically agree to our{" "}
              <Link href="/terms" className="text-neutral-400 hover:underline">
                Terms of Service
              </Link>
              . All sales are final â€” no refunds except in special cases.
            </p>

            {/* Secure Payment Badges */}
            <div className="flex items-center justify-between pt-3 border-t border-white/[0.06] text-[11px] text-neutral-400">
              <div className="flex items-center gap-1.5">
                <ShieldCheck size={15} className="text-emerald-400" />
                <span className="font-semibold text-neutral-300">Secure payment</span>
              </div>

              {/* Payment brand labels */}
              <div className="flex items-center gap-2 text-[10px] font-bold text-neutral-400 font-mono">
                <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10">VISA</span>
                <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10">MC</span>
                <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10">PAYPAL</span>
                <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10">GPay</span>
                <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10">Apple</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* â”€â”€â”€ 3. SIX FEATURE & GUARANTEE TILES (3X2 GRID) â”€â”€â”€ */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-6">
        {features.map((feat, idx) => {
          return (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-[#0c0d15] border border-white/[0.07] hover:border-white/[0.14] transition-all space-y-2.5"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-red-600/10 border border-red-500/20 flex items-center justify-center text-red-500">
                  {idx === 0 && <Lock size={15} />}
                  {idx === 1 && <FileText size={15} />}
                  {idx === 2 && <KeyRound size={15} />}
                  {idx === 3 && <Smartphone size={15} />}
                  {idx === 4 && <Tv size={15} />}
                  {idx >= 5 && <Headphones size={15} />}
                </div>
                <h3 className="text-sm font-bold text-white">{feat.title}</h3>
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed">{feat.desc}</p>
            </div>
          );
        })}
      </div>

      {/* â”€â”€â”€ 4. "HOW DOES IT WORK?" SECTION â”€â”€â”€ */}
      <div className="py-8 space-y-8">
        <div className="text-center space-y-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            How does it work?
          </h2>
          <p className="text-xs text-neutral-400">Three steps, from checkout to sign-in.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {howItWorks.map((step, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-[#0c0d15] border border-white/[0.07] hover:border-white/[0.14] transition-all space-y-3"
            >
              <span className="text-4xl font-black text-red-600 tracking-tighter block font-mono">
                {step.step}
              </span>
              <h3 className="text-base font-bold text-white">{step.title}</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <section className="space-y-6 border-t border-white/[0.06] pt-8">
        <div className="flex items-end justify-between gap-4">
          <div><h2 className="text-2xl font-extrabold text-white">Customer reviews</h2><p className="mt-1 text-xs text-neutral-400">Verified buyers can share feedback after their order.</p></div>
          <span className="text-sm font-semibold text-amber-400">{reviews.length} published</span>
        </div>
        <div className="grid gap-4 lg:grid-cols-[1fr_0.8fr]">
          <div className="space-y-3">
            {reviews.length === 0 ? <div className="rounded-2xl border border-white/[0.07] bg-[#0c0d15] p-6 text-sm text-neutral-500">No published reviews yet.</div> : reviews.map((review) => <article key={review.id} className="rounded-2xl border border-white/[0.07] bg-[#0c0d15] p-5"><div className="flex items-center justify-between gap-3"><div><p className="font-semibold text-white">{review.customer.name}</p><p className="text-[11px] text-neutral-500">{new Date(review.createdAt).toLocaleDateString()}</p></div><div className="flex text-amber-400">{Array.from({ length: 5 }, (_, index) => <Star key={index} size={14} fill={index < review.rating ? "currentColor" : "none"} />)}</div></div>{review.title && <h3 className="mt-4 text-sm font-bold text-white">{review.title}</h3>}<p className="mt-2 text-sm leading-6 text-neutral-400">{review.body}</p></article>)}
          </div>
          <form onSubmit={submitReview} className="rounded-2xl border border-white/[0.07] bg-[#0c0d15] p-5 space-y-3"><h3 className="text-sm font-bold text-white">Leave a review</h3><select value={reviewRating} onChange={(event) => setReviewRating(Number(event.target.value))} className="w-full rounded-xl border border-white/10 bg-[#141424] px-3 py-2 text-sm text-white"><option value={5}>5 stars</option><option value={4}>4 stars</option><option value={3}>3 stars</option><option value={2}>2 stars</option><option value={1}>1 star</option></select><input value={reviewTitle} onChange={(event) => setReviewTitle(event.target.value)} placeholder="Review title (optional)" className="w-full rounded-xl border border-white/10 bg-[#141424] px-3 py-2 text-sm text-white placeholder:text-neutral-600" /><textarea required minLength={10} maxLength={2000} value={reviewBody} onChange={(event) => setReviewBody(event.target.value)} placeholder="Tell other customers about your purchase..." rows={5} className="w-full resize-none rounded-xl border border-white/10 bg-[#141424] px-3 py-2 text-sm text-white placeholder:text-neutral-600" /><button type="submit" disabled={reviewLoading} className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-bold text-black disabled:opacity-50">{reviewLoading ? "Submitting..." : "Submit review"}</button>{reviewMessage && <p className="text-xs text-neutral-400">{reviewMessage}</p>}</form>
        </div>
      </section>

      {/* â”€â”€â”€ 5. "YOU MAY ALSO LIKE" SECTION â”€â”€â”€ */}
      {recommendationItems && recommendationItems.length > 0 && (
        <div className="space-y-6 pt-4 border-t border-white/[0.06]">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              You may also like
            </h2>
            <Link
              href="/#popular-subscriptions"
              className="px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-neutral-300 border border-white/10 transition-colors"
            >
              View all â†’
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recommendationItems.map((item, idx) => {
              const itemPrice = item.price ? Number(item.price) : 0;
              const isSoldOut = item.stock !== undefined && item.stock <= 0;
              const accentColor = item.category?.color || "#ef4444";
              const initial = item.title ? item.title.charAt(0).toUpperCase() : "P";

              return (
                <div
                  key={item.id || idx}
                  className="rounded-2xl bg-[#0d0d15] border border-white/[0.07] overflow-hidden hover:border-white/[0.18] transition-all flex flex-col justify-between group"
                >
                  {/* Visual Thumbnail */}
                  <div className="relative aspect-[16/10] bg-gradient-to-br from-[#12121e] to-[#0a0a10] p-4 flex flex-col justify-between overflow-hidden">
                    {/* Subtle Logo Text / Artwork */}
                    <div className="relative z-10 flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-neutral-400 truncate max-w-[130px]">
                        {item.category?.name || "SOLAR"}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          isSoldOut
                            ? "bg-neutral-800 text-neutral-400 border border-neutral-700"
                            : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                        }`}
                      >
                        {isSoldOut ? "SOLD OUT" : item.tag || "DIGITAL DELIVERY"}
                      </span>
                    </div>

                    {/* Big Brand Icon in Center */}
                    <div className="relative z-10 flex items-center justify-center my-auto">
                      <div
                        className="text-4xl sm:text-5xl font-black drop-shadow-md tracking-tighter"
                        style={{ color: accentColor }}
                      >
                        {initial}
                      </div>
                    </div>

                    <div className="relative z-10 text-[9px] font-mono text-neutral-600">
                      SOLAR / MARKETPLACE
                    </div>
                  </div>

                  {/* Card Info */}
                  <div className="p-4 space-y-3">
                    <Link href={`/products/${item.slug || item.id}`} className="block">
                      <h3 className="text-xs font-bold text-white group-hover:text-red-400 transition-colors truncate">
                        {item.title}
                      </h3>
                    </Link>

                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <span className="text-[9px] font-semibold text-neutral-400 uppercase tracking-wider block">
                          STARTING AT
                        </span>
                        <span className="text-sm font-black text-white font-mono">
                          {format(itemPrice)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {/* Cart Icon Button */}
                        <button
                          type="button"
                          onClick={() =>
                            addToCart({
                              id: item.id,
                              title: item.title,
                              price: itemPrice,
                              image: item.image || "/streaming.jpg",
                              tag: item.tag || "Instant",
                            })
                          }
                          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 transition-colors"
                          title="Add to cart"
                        >
                          <ShoppingCart size={13} />
                        </button>

                        {/* Buy Now Button */}
                        <Link
                          href={`/products/${item.slug || item.id}`}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            isSoldOut
                              ? "bg-white/5 text-neutral-500 cursor-not-allowed"
                              : "bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-950/40"
                          }`}
                        >
                          Buy now
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
