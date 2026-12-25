"use client";

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import {
  Zap,
  Shield,
  ShoppingCart,
  Headphones,
  MessageCircle,
  CreditCard,
  LayoutDashboard,
  Timer,
  Check,
  ChevronRight,
  Star,
  BadgeCheck,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Animated circular progress ring (Instant Delivery card)             */
/* ------------------------------------------------------------------ */
function DeliveryRing() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setProgress(100), 400);
    return () => clearTimeout(t);
  }, []);

  const r = 58;
  const c = 2 * Math.PI * r;
  const offset = c - (progress / 100) * c;

  return (
    <div className="relative flex items-center justify-center w-[160px] h-[160px]">
      <svg width="160" height="160" className="rotate-[-90deg]">
        {/* Background circle */}
        <circle
          cx="80"
          cy="80"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="8"
        />
        {/* Animated progress */}
        <circle
          cx="80"
          cy="80"
          r={r}
          fill="none"
          stroke="url(#ring-gradient)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1.8s cubic-bezier(0.4,0,0.2,1)" }}
        />
        <defs>
          <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-emerald-400 text-xs font-bold uppercase tracking-wider">
          Auto delivery
        </span>
        <span className="text-white text-2xl font-extrabold mt-0.5">≈ 9s</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Mock chat widget (Real People card)                                 */
/* ------------------------------------------------------------------ */
function ChatMockup() {
  return (
    <div className="w-full max-w-[260px] mx-auto bg-[#181824]/90 rounded-xl border border-white/[0.06] overflow-hidden text-left shadow-xl">
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2.5 border-b border-white/[0.06] bg-white/[0.02]">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
            Live Support
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        </div>
        <span className="ml-auto text-[9px] text-slate-500">online</span>
      </div>
      {/* Messages */}
      <div className="px-3 py-2.5 space-y-2">
        <div className="flex items-start gap-2">
          <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
            <Headphones size={10} className="text-emerald-400" />
          </div>
          <div className="bg-white/[0.04] rounded-lg rounded-tl-sm px-2.5 py-1.5 text-[11px] text-slate-300 leading-relaxed">
            Hi! How can I help you today?
          </div>
        </div>
        <div className="flex items-start gap-2 justify-end">
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg rounded-tr-sm px-2.5 py-1.5 text-[11px] text-emerald-300 leading-relaxed">
            I need help with my order
          </div>
        </div>
        <div className="flex items-start gap-2">
          <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
            <Headphones size={10} className="text-emerald-400" />
          </div>
          <div className="bg-white/[0.04] rounded-lg rounded-tl-sm px-2.5 py-1.5 text-[11px] text-slate-300 leading-relaxed">
            Of course! Let me check your order status...
          </div>
        </div>
      </div>
      {/* Input */}
      <div className="px-3 pb-2.5">
        <div className="flex items-center gap-2 bg-white/[0.03] border border-white/[0.06] rounded-lg px-2.5 py-1.5">
          <span className="text-[10px] text-slate-500">Type a message...</span>
          <MessageCircle size={11} className="ml-auto text-slate-500" />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Payment methods mockup (Secure Payments card)                       */
/* ------------------------------------------------------------------ */
function PaymentMockup() {
  const methods = [
    { label: "Visa", bg: "bg-blue-600", text: "VISA" },
    { label: "MC", bg: "bg-red-600", text: "MC" },
    { label: "PayPal", bg: "bg-blue-500", text: "PP" },
    { label: "Crypto", bg: "bg-orange-500", text: "₿" },
    { label: "Apple", bg: "bg-white text-black", text: "" },
    { label: "GPay", bg: "bg-green-600", text: "G" },
  ];

  return (
    <div className="grid grid-cols-3 gap-2 w-full max-w-[180px] mx-auto">
      {methods.map((m, i) => (
        <div
          key={i}
          className={`${m.bg} rounded-lg h-9 flex items-center justify-center text-[11px] font-bold shadow-md transition-transform hover:scale-105`}
        >
          {m.text || ""}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dashboard mockup (Your Own Panel card)                              */
/* ------------------------------------------------------------------ */
function DashboardMockup() {
  return (
    <div className="w-full max-w-[300px] mx-auto bg-[#181824]/90 rounded-xl border border-white/[0.06] overflow-hidden text-left shadow-xl">
      {/* Top bar */}
      <div className="flex items-center gap-1.5 px-3 py-2 border-b border-white/[0.06] bg-white/[0.02]">
        <div className="w-2 h-2 rounded-full bg-red-500/60" />
        <div className="w-2 h-2 rounded-full bg-yellow-500/60" />
        <div className="w-2 h-2 rounded-full bg-green-500/60" />
        <span className="ml-2 text-[9px] text-slate-500 font-mono">Dashboard</span>
      </div>
      {/* Body */}
      <div className="px-3 py-2.5 space-y-2">
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { label: "Orders", val: "12" },
            { label: "Active", val: "4" },
            { label: "Spent", val: "$86" },
          ].map((s, i) => (
            <div
              key={i}
              className="bg-white/[0.03] border border-white/[0.05] rounded-lg px-2 py-1.5 text-center"
            >
              <p className="text-white text-sm font-bold">{s.val}</p>
              <p className="text-[8px] text-slate-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
        {/* Table mock */}
        <div className="space-y-1">
          {["Netflix Premium", "Spotify Family", "NordVPN 2Y"].map((item, i) => (
            <div
              key={i}
              className="flex items-center justify-between bg-white/[0.02] border border-white/[0.04] rounded-lg px-2.5 py-1.5"
            >
              <span className="text-[10px] text-slate-300">{item}</span>
              <span className="flex items-center gap-1 text-[9px] text-emerald-400 font-medium">
                <Check size={9} /> Active
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main Component                                                      */
/* ------------------------------------------------------------------ */
export default function WhyChoose() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.15 }
    );
    if (sectionRef.current) obs.observe(sectionRef.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative py-24 px-6 overflow-hidden"
      id="why-choose"
    >
      {/* Subtle background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-emerald-500/[0.02] blur-[120px]" />
      </div>

      <div className="relative max-w-[1200px] mx-auto">
        {/* Header */}
        <div
          className="text-center mb-16"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(24px)",
            transition: "all 0.7s cubic-bezier(0.4,0,0.2,1)",
          }}
        >
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Why Choose CHOR BAZARplace?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-lg mx-auto leading-relaxed">
            We&apos;re here to make your life easier — the best accounts on the market,
            real warranties &amp; no asterisks.
          </p>
        </div>

        {/* 2×2 Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Card 1: Real People */}
          <div
            className="group relative bg-[#12121a]/80 border border-white/[0.06] rounded-2xl p-6 sm:p-8 overflow-hidden transition-all duration-500 hover:border-emerald-500/20"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0)" : "translateY(30px)",
              transition: "all 0.7s cubic-bezier(0.4,0,0.2,1) 0.1s",
            }}
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/[0.03] rounded-full blur-[60px] group-hover:bg-emerald-500/[0.06] transition-colors duration-500" />
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <div className="flex-1 relative z-10">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4">
                  <MessageCircle size={20} className="text-emerald-400" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">
                  Real people, in minutes
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Dedicated, friendly &amp; responsive. Whatever you need, our live
                  team resolves it in minutes — not days.
                </p>
              </div>
              <div className="shrink-0 w-full sm:w-auto">
                <ChatMockup />
              </div>
            </div>
          </div>

          {/* Card 2: Secure Payments */}
          <div
            className="group relative bg-[#12121a]/80 border border-white/[0.06] rounded-2xl p-6 sm:p-8 overflow-hidden transition-all duration-500 hover:border-blue-500/20"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0)" : "translateY(30px)",
              transition: "all 0.7s cubic-bezier(0.4,0,0.2,1) 0.2s",
            }}
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/[0.03] rounded-full blur-[60px] group-hover:bg-blue-500/[0.06] transition-colors duration-500" />
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <div className="flex-1 relative z-10">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-4">
                  <CreditCard size={20} className="text-blue-400" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">
                  Secure Payments
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Use your favorite payment gateway for fast,
                  secure and encrypted transactions, zero risk.
                </p>
              </div>
              <div className="shrink-0 flex items-center justify-center w-full sm:w-auto">
                <PaymentMockup />
              </div>
            </div>
          </div>

          {/* Card 3: Your Own Panel */}
          <div
            className="group relative bg-[#12121a]/80 border border-white/[0.06] rounded-2xl p-6 sm:p-8 overflow-hidden transition-all duration-500 hover:border-purple-500/20"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0)" : "translateY(30px)",
              transition: "all 0.7s cubic-bezier(0.4,0,0.2,1) 0.3s",
            }}
          >
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/[0.03] rounded-full blur-[60px] group-hover:bg-purple-500/[0.06] transition-colors duration-500" />
            <div className="flex flex-col gap-4">
              <DashboardMockup />
              <div className="relative z-10">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-3">
                  <LayoutDashboard size={20} className="text-purple-400" />
                </div>
                <h3 className="text-lg font-bold text-white mb-1.5">
                  Your own panel
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Every order, key, and file locked in one place you can revisit back to.
                </p>
              </div>
            </div>
          </div>

          {/* Card 4: Instant Delivery */}
          <div
            className="group relative bg-[#12121a]/80 border border-white/[0.06] rounded-2xl p-6 sm:p-8 overflow-hidden transition-all duration-500 hover:border-emerald-500/20"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0)" : "translateY(30px)",
              transition: "all 0.7s cubic-bezier(0.4,0,0.2,1) 0.4s",
            }}
          >
            <div className="absolute bottom-0 right-0 w-48 h-48 bg-emerald-500/[0.03] rounded-full blur-[60px] group-hover:bg-emerald-500/[0.06] transition-colors duration-500" />
            <div className="flex flex-col sm:flex-row gap-6 items-center">
              <div className="shrink-0">
                <DeliveryRing />
              </div>
              <div className="flex-1 relative z-10 text-left">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4">
                  <Timer size={20} className="text-emerald-400" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">
                  Instant delivery
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Automated, contactless and instantly. Whenever you order you get all at the
                  same time.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Trust Badges */}
        <div
          className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 mt-12"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(16px)",
            transition: "all 0.7s cubic-bezier(0.4,0,0.2,1) 0.5s",
          }}
        >
          {[
            { icon: Zap, label: "Instant delivery" },
            { icon: Headphones, label: "24/7 Support" },
            { icon: Shield, label: "Secure payments" },
            { icon: BadgeCheck, label: "Warranty Included" },
          ].map((badge, i) => (
            <div
              key={i}
              className="flex items-center gap-2 text-sm text-slate-400"
            >
              <badge.icon size={14} className="text-emerald-400" />
              <span>{badge.label}</span>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div
          className="text-center mt-10"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(16px)",
            transition: "all 0.7s cubic-bezier(0.4,0,0.2,1) 0.6s",
          }}
        >
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-red-500 to-red-600 text-white text-sm font-bold shadow-lg shadow-red-500/20 hover:shadow-red-500/30 hover:scale-[1.03] transition-all duration-300"
          >
            Start Shopping
            <ChevronRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
