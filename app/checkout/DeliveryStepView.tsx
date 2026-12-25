"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Download,
  Sparkles,
  ShoppingBag,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { CheckoutOrderItem } from "./OrderSummary";

interface DeliveryStepViewProps {
  orderId: string;
  invoiceId: string;
  invoiceUrl: string;
  deliverables: string[];
  productId: string | null;
  email: string;
  items: CheckoutOrderItem[];
  total: number;
  currencySymbol?: string;
  paymentMethod: string;
}

export default function DeliveryStepView({
  orderId,
  invoiceId,
  invoiceUrl,
  deliverables,
  productId,
  email,
  items,
  total,
  currencySymbol = "৳",
  paymentMethod,
}: DeliveryStepViewProps) {
  const [copiedKey, setCopiedKey] = useState(false);
  const licenseKey = deliverables[0] || "";
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewBody, setReviewBody] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(licenseKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleDownloadInvoice = () => {
    const text = `=========================================
CHOR BAZARPLACE - ORDER RECEIPT
=========================================
Order ID: #${orderId}
Date: ${new Date().toLocaleString()}
Delivery Email: ${email || "name@example.com"}
Payment Method: ${paymentMethod.toUpperCase()}
Total Paid: ${currencySymbol}${total.toFixed(2)}

ITEMS PURCHASED:
${items.map((i) => `- ${i.title} (x${i.quantity}) - ${currencySymbol}${(i.price * i.quantity).toFixed(2)}`).join("\n")}

DIGITAL LICENSE ACTIVATION KEYS:
${deliverables.length ? deliverables.join("\n") : "Manual fulfillment pending"}

ACTIVATION INSTRUCTIONS:
1. Open the launcher or service platform.
2. Navigate to Account > Redeem Code or Voucher.
3. Paste the license key above to unlock full access.

Thank you for choosing CHOR BAZARplace!
24/7 Customer Support: support@solarmarketplace.io
=========================================`;

    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `SolarMarketplace-Order-${orderId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReviewSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!productId) return;
    setReviewLoading(true);
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, rating: reviewRating, title: reviewTitle, body: reviewBody }),
    });
    const data = await response.json();
    setReviewMessage(response.ok ? "Thanks. Your review was submitted for approval." : data.error || "Unable to submit review.");
    if (response.ok) {
      setReviewTitle("");
      setReviewBody("");
    }
    setReviewLoading(false);
  };

  return (
    <div
      className="rounded-2xl border p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden animate-fade-in"
      style={{
        background: "linear-gradient(180deg, #13131c 0%, #0d0d14 100%)",
        borderColor: "rgba(16, 185, 129, 0.4)",
      }}
    >
      {/* Glow highlight */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-emerald-500/10 blur-3xl pointer-events-none" />

      {/* Success Badge & Headline */}
      <div className="text-center space-y-3">
        <div
          className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center animate-bounce shadow-lg"
          style={{
            background: "linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(5, 150, 105, 0.4))",
            border: "2px solid #10b981",
          }}
        >
          <Check size={36} className="text-emerald-400 stroke-[3]" />
        </div>

        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-emerald-400 font-bold bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-800/60 inline-flex items-center gap-1.5">
            <Zap size={12} /> Instant Delivery Complete
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
            Payment Successful!
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Order <span className="text-white font-mono font-semibold">#{orderId}</span> has been confirmed and dispatched.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs">
        <span className="text-slate-400">Invoice ID</span>
        <span className="font-mono font-semibold text-emerald-300">{invoiceId}</span>
      </div>

      {invoiceUrl && <div className="rounded-xl border border-sky-400/20 bg-sky-400/[0.04] px-4 py-3 text-xs"><p className="font-semibold text-sky-200">Access your order anytime</p><a href={invoiceUrl} className="mt-1 block font-semibold text-sky-400 underline">View invoice {invoiceId}</a><p className="mt-1 break-all font-mono text-[11px] text-slate-500">{invoiceUrl}</p></div>}

      {/* Email delivery note */}
      <div className="p-3.5 rounded-xl bg-[#161624] border border-[#26263b] flex items-center justify-between text-xs text-slate-300">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-emerald-400 flex-shrink-0" />
          <span>Receipt and digital backup sent to:</span>
        </div>
        <span className="font-mono text-emerald-300 font-medium truncate max-w-[200px]">
          {email || "name@example.com"}
        </span>
      </div>

      {/* Digital License Key Card */}
      <div
        className="rounded-xl p-5 border space-y-3"
        style={{
          background: "linear-gradient(180deg, #181826 0%, #10101a 100%)",
          borderColor: "var(--accent)",
          boxShadow: "0 0 25px rgba(16, 185, 129, 0.15)",
        }}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wider text-emerald-400 font-bold flex items-center gap-1.5">
            <Zap size={14} />
            Your Digital License Key
          </span>
          <span className="text-[10px] bg-emerald-950/90 text-emerald-300 px-2 py-0.5 rounded border border-emerald-700/60 font-medium">
            Active & Verified
          </span>
        </div>

        <div className="flex items-center justify-between bg-black/70 px-4 py-3 rounded-lg border border-slate-800 gap-3">
          <code className="text-sm sm:text-base font-mono text-emerald-300 font-bold select-all tracking-wider break-all">
            {licenseKey || "Manual fulfillment pending"}
          </code>
          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black font-semibold text-xs flex items-center gap-1.5 transition-all flex-shrink-0 active:scale-95 cursor-pointer shadow"
          >
            {copiedKey ? (
              <>
                <Check size={14} />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy size={14} />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        <p className="text-[11px] text-slate-400">
          This key has been automatically authenticated with 24/7 validity.
        </p>
      </div>

      {/* Activation Steps */}
      <div className="p-4 rounded-xl bg-black/30 border border-slate-800 space-y-2.5">
        <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
          How to Redeem:
        </h4>
        <ol className="text-xs text-slate-400 space-y-1.5 list-decimal list-inside leading-relaxed">
          <li>Launch the client/app or navigate to the redemption portal.</li>
          <li>Paste the generated key above into the license activation field.</li>
          <li>Instant access and premium perks will apply immediately to your account.</li>
        </ol>
      </div>

      {productId && (
        <form onSubmit={handleReviewSubmit} className="rounded-xl border border-amber-400/20 bg-amber-400/[0.04] p-5 space-y-3">
          <div>
            <h3 className="text-sm font-bold text-white">How was your purchase?</h3>
            <p className="mt-1 text-xs text-slate-400">Share your experience with other customers.</p>
          </div>
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }, (_, index) => (
              <button key={index} type="button" onClick={() => setReviewRating(index + 1)} aria-label={`${index + 1} stars`} className={index < reviewRating ? "text-amber-400" : "text-slate-600"}>
                <span className="text-xl">★</span>
              </button>
            ))}
          </div>
          <input value={reviewTitle} onChange={(event) => setReviewTitle(event.target.value)} placeholder="Review title (optional)" className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs text-white placeholder:text-slate-600" />
          <textarea required minLength={10} maxLength={2000} value={reviewBody} onChange={(event) => setReviewBody(event.target.value)} placeholder="Tell us about your purchase..." rows={3} className="w-full resize-none rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs text-white placeholder:text-slate-600" />
          <button type="submit" disabled={reviewLoading} className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-black disabled:opacity-50">{reviewLoading ? "Submitting..." : "Submit review"}</button>
          {reviewMessage && <p className="text-xs text-slate-400">{reviewMessage}</p>}
        </form>
      )}

      {/* Actions: Download Receipt & Back to Shop */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        <button
          type="button"
          onClick={handleDownloadInvoice}
          className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <Download size={15} />
          <span>Download Receipt (.txt)</span>
        </button>

        <Link
          href="/"
          className="py-3 px-4 rounded-xl font-semibold text-xs text-black flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg active:scale-95 text-center"
          style={{
            background: "linear-gradient(135deg, #34d399 0%, #10b981 100%)",
          }}
        >
          <ShoppingBag size={15} />
          <span>Return to Store</span>
        </Link>
      </div>

      <div className="flex items-center justify-center gap-2 text-xs text-slate-500 pt-1">
        <ShieldCheck size={14} className="text-emerald-500" />
        <span>100% Lifetime Warranty & 24/7 Priority Discord Support</span>
      </div>
    </div>
  );
}
