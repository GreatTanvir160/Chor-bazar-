"use client";

import React from "react";
import { Star, CheckCircle2, Globe, MessageSquare, Sparkles } from "lucide-react";

interface Review {
  id: string;
  name: string;
  avatar: string;
  avatarBg: string;
  verified: boolean;
  rating: number;
  review: string;
  platform: "Store" | "Discord";
  date: string;
}

const ROW_1_REVIEWS: Review[] = [
  {
    id: "r1",
    name: "brax",
    avatar: "🦑",
    avatarBg: "bg-teal-950/80 border-teal-600/40",
    verified: true,
    rating: 5,
    review:
      "A genuinely professional experience from payment to delivery. The product quality was better than I expected.",
    platform: "Store",
    date: "Sep 10, 2026",
  },
  {
    id: "r2",
    name: "apineo",
    avatar: "👤",
    avatarBg: "bg-slate-800 border-slate-700",
    verified: true,
    rating: 5,
    review:
      "The product performed consistently from day one. You can tell the store takes the fulfilment and aftercare seriously.",
    platform: "Discord",
    date: "Sep 9, 2026",
  },
  {
    id: "r3",
    name: "b0bzy",
    avatar: "🤵",
    avatarBg: "bg-amber-950/60 border-amber-600/40",
    verified: true,
    rating: 5,
    review:
      "Spotify Lifetime was easy to activate. Every step was explained clearly and the product matched the listing.",
    platform: "Discord",
    date: "Sep 9, 2026",
  },
  {
    id: "r4",
    name: "kyzo.rp",
    avatar: "🤖",
    avatarBg: "bg-rose-950/80 border-rose-600/40",
    verified: true,
    rating: 5,
    review:
      "Installation was simple, the interface was clear and everything functioned as expected on the first try.",
    platform: "Store",
    date: "Sep 9, 2026",
  },
  {
    id: "r5",
    name: "dante_dev",
    avatar: "⚡",
    avatarBg: "bg-emerald-950/80 border-emerald-600/40",
    verified: true,
    rating: 5,
    review:
      "Instant key delivery in under 45 seconds. Their Discord staff assisted me with configuration right away.",
    platform: "Discord",
    date: "Sep 10, 2026",
  },
];

const ROW_2_REVIEWS: Review[] = [
  {
    id: "r6",
    name: "ilyx",
    avatar: "👤",
    avatarBg: "bg-slate-800 border-slate-700",
    verified: true,
    rating: 5,
    review:
      "Warranty was honoured without any argument when I needed a replacement. That is rare.",
    platform: "Discord",
    date: "Sep 9, 2026",
  },
  {
    id: "r7",
    name: "tarnix",
    avatar: "🎮",
    avatarBg: "bg-purple-950/80 border-purple-600/40",
    verified: true,
    rating: 5,
    review:
      "Ordered late at night and the keys were in my inbox before I closed the tab. No waiting around.",
    platform: "Store",
    date: "Sep 8, 2026",
  },
  {
    id: "r8",
    name: "veyl",
    avatar: "👤",
    avatarBg: "bg-slate-800 border-slate-700",
    verified: true,
    rating: 5,
    review:
      "Support answered in under two minutes and stayed with me until the licence was activated.",
    platform: "Discord",
    date: "Sep 9, 2026",
  },
  {
    id: "r9",
    name: "nooru",
    avatar: "🌿",
    avatarBg: "bg-emerald-950/80 border-emerald-600/40",
    verified: true,
    rating: 5,
    review:
      "Prices are fair and the stock is real. What the listing says is what actually lands in your account.",
    platform: "Store",
    date: "Sep 8, 2026",
  },
  {
    id: "r10",
    name: "kardinal",
    avatar: "🛡️",
    avatarBg: "bg-blue-950/80 border-blue-600/40",
    verified: true,
    rating: 5,
    review:
      "Smooth transaction, instant Discord auto-role, and working keys. By far the best marketplace around.",
    platform: "Discord",
    date: "Sep 8, 2026",
  },
];

function ReviewCard({ item }: { item: Review }) {
  return (
    <div className="w-[350px] sm:w-[380px] flex-shrink-0 p-5 rounded-2xl border border-white/10 bg-[#0d121c]/90 hover:border-emerald-500/40 hover:bg-[#111724] transition-all duration-300 shadow-xl select-none flex flex-col justify-between">
      {/* Top Author Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center text-sm border flex-shrink-0 ${item.avatarBg}`}
          >
            {item.avatar}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm text-white truncate">{item.name}</span>
              {item.verified && (
                <CheckCircle2
                  size={13}
                  className="text-amber-400 flex-shrink-0"
                  fill="rgba(245, 158, 11, 0.2)"
                />
              )}
            </div>
            <div className="flex items-center gap-0.5 mt-0.5">
              {[...Array(item.rating)].map((_, i) => (
                <Star key={i} size={11} fill="#f59e0b" stroke="#f59e0b" />
              ))}
            </div>
          </div>
        </div>

        {/* Verified Badge */}
        <span className="px-2 py-0.5 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-300 text-[10px] font-semibold tracking-wide flex-shrink-0">
          Verified
        </span>
      </div>

      {/* Review Body Text */}
      <p className="text-slate-300 text-[13px] leading-relaxed my-4 line-clamp-3">
        &ldquo;{item.review}&rdquo;
      </p>

      {/* Bottom Bar: Source Platform + Date */}
      <div className="flex items-center justify-between pt-3 border-t border-white/5 text-xs">
        {item.platform === "Store" ? (
          <div className="flex items-center gap-1.5 text-amber-400 font-medium">
            <Globe size={13} />
            <span>Store</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-indigo-400 font-medium">
            <MessageSquare size={13} />
            <span>Discord</span>
          </div>
        )}
        <span className="text-slate-500 text-[11px] font-mono">{item.date}</span>
      </div>
    </div>
  );
}

export default function Testimonials() {
  return (
    <section className="py-20 px-0 relative overflow-hidden" id="testimonials">
      {/* Subtle green ambient light */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] blur-[150px] pointer-events-none -z-10 rounded-full"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(16, 185, 129, 0.12) 0%, transparent 70%)",
        }}
      />

      {/* Section Header */}
      <div className="max-w-[1280px] mx-auto px-6 mb-12 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-semibold mb-3">
          <Sparkles size={12} />
          <span>Real Buyer Feedback</span>
        </div>
        <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight mb-2">
          Trusted by 45,000+ Customers
        </h2>
        <p className="text-sm text-slate-400 max-w-xl mx-auto">
          Honest reviews and feedback directly synced from verified Store purchases and our active Discord community.
        </p>
      </div>

      {/* Infinite Marquee Double-Row Carousel */}
      <div className="space-y-4 reviews-marquee-mask">
        {/* ROW 1: Moving Right */}
        <div className="flex overflow-hidden group">
          <div className="animate-marquee-right flex gap-4 pr-4">
            {/* Duplicate list 3 times for seamless infinite loop */}
            {[...ROW_1_REVIEWS, ...ROW_1_REVIEWS, ...ROW_1_REVIEWS].map((item, idx) => (
              <ReviewCard key={`row1-${item.id}-${idx}`} item={item} />
            ))}
          </div>
        </div>

        {/* ROW 2: Moving Left */}
        <div className="flex overflow-hidden group">
          <div className="animate-marquee-left flex gap-4 pr-4">
            {/* Duplicate list 3 times for seamless infinite loop */}
            {[...ROW_2_REVIEWS, ...ROW_2_REVIEWS, ...ROW_2_REVIEWS].map((item, idx) => (
              <ReviewCard key={`row2-${item.id}-${idx}`} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
