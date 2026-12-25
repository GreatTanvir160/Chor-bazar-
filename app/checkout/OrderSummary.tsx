"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Tag,
  ShieldCheck,
  Zap,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Sparkles,
} from "lucide-react";

export interface CheckoutOrderItem {
  id: string;
  title: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  image: string;
  tag?: string;
}

interface OrderSummaryProps {
  items: CheckoutOrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  promoCode: string;
  onApplyPromo: (code: string) => { success: boolean; message: string };
  onRemovePromo: () => void;
  currencySymbol?: string;
}

export default function OrderSummary({
  items,
  subtotal,
  discount,
  total,
  promoCode,
  onApplyPromo,
  onRemovePromo,
  currencySymbol = "৳",
}: OrderSummaryProps) {
  const [couponInput, setCouponInput] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = onApplyPromo(couponInput.trim());
    setCouponFeedback(res);
    if (res.success) {
      setCouponInput("");
    }
  };

  const handleRemove = () => {
    onRemovePromo();
    setCouponFeedback(null);
  };

  return (
    <div
      className="w-full rounded-2xl border p-5 sm:p-6 transition-all shadow-xl"
      style={{
        background: "linear-gradient(180deg, #13131c 0%, #0d0d14 100%)",
        borderColor: "var(--border)",
      }}
    >
      <div className="flex items-center justify-between pb-4 border-b border-[#1e1e2e]">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white tracking-wide">
            Order summary
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {items.reduce((sum, i) => sum + i.quantity, 0)} {items.length === 1 ? "item" : "items"}
          </p>
        </div>
        <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2.5 py-1 rounded-full flex items-center gap-1">
          <Zap size={12} className="text-emerald-400" />
          Instant Delivery
        </span>
      </div>

      {/* Product List */}
      <div className="py-4 space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-3.5 p-3 rounded-xl bg-[#161622]/70 border border-[#232336] transition-all hover:border-[#2e2e46]"
          >
            <div className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-slate-900 border border-slate-800">
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="56px"
                className="object-cover"
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-emerald-950/70 text-emerald-300 border border-emerald-800/50">
                  {item.tag || "Digital Key"}
                </span>
                {item.quantity > 1 && (
                  <span className="text-[10px] text-slate-400 font-mono">
                    ×{item.quantity}
                  </span>
                )}
              </div>
              <h3 className="text-xs sm:text-sm font-semibold text-white truncate">
                {item.title}
              </h3>
              <p className="text-[11px] text-slate-400">
                Automated license dispatch
              </p>
            </div>

            <div className="text-right flex-shrink-0">
              <span className="text-sm font-bold text-white">
                {currencySymbol}
                {(item.price * item.quantity).toFixed(2)}
              </span>
              {item.originalPrice && (
                <span className="block text-[11px] text-slate-500 line-through">
                  {currencySymbol}
                  {(item.originalPrice * item.quantity).toFixed(2)}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Breakdown: Subtotal & Taxes */}
      <div className="space-y-2.5 py-3 border-t border-[#1e1e2e] text-xs sm:text-sm">
        <div className="flex items-center justify-between text-slate-400">
          <span>Subtotal</span>
          <span className="text-slate-200 font-medium font-mono">
            {currencySymbol}
            {subtotal.toFixed(2)}
          </span>
        </div>

        {discount > 0 && (
          <div className="flex items-center justify-between text-emerald-400">
            <span className="flex items-center gap-1">
              <Tag size={12} />
              Discount ({promoCode})
            </span>
            <span className="font-mono font-medium">
              -{currencySymbol}
              {discount.toFixed(2)}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between text-slate-400">
          <span className="flex items-center gap-1">
            Taxes
            <span
              title="All VAT and digital sales taxes are fully inclusive"
              className="cursor-help text-slate-500 hover:text-slate-300"
            >
              <HelpCircle size={11} />
            </span>
          </span>
          <span className="text-emerald-400 font-medium">Included</span>
        </div>
      </div>

      {/* Coupon Code Input & Apply */}
      <div className="py-3 border-t border-[#1e1e2e]">
        {promoCode ? (
          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-950/40 border border-emerald-600/40 text-xs">
            <div className="flex items-center gap-2 text-emerald-300">
              <Tag size={13} className="text-emerald-400" />
              <span className="font-medium">
                Coupon <strong>{promoCode}</strong> applied
              </span>
            </div>
            <button
              type="button"
              onClick={handleRemove}
              className="text-xs text-slate-400 hover:text-red-400 font-semibold transition-colors"
            >
              Remove
            </button>
          </div>
        ) : (
          <form onSubmit={handleApply} className="space-y-2">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Coupon code (e.g. SOLAR20)"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="w-full bg-black/40 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors uppercase tracking-wider font-mono"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 bg-slate-800 hover:bg-emerald-600 hover:text-white border border-slate-700 hover:border-emerald-500 rounded-xl text-xs font-semibold text-slate-200 transition-all active:scale-95 cursor-pointer"
              >
                Apply
              </button>
            </div>
            {couponFeedback && !promoCode && (
              <div
                className={`text-[11px] flex items-center gap-1.5 ${
                  couponFeedback.success ? "text-emerald-400" : "text-red-400"
                }`}
              >
                {couponFeedback.success ? (
                  <CheckCircle2 size={12} />
                ) : (
                  <AlertCircle size={12} />
                )}
                <span>{couponFeedback.message}</span>
              </div>
            )}
          </form>
        )}
      </div>

      {/* Total Amount */}
      <div className="pt-4 border-t border-[#1e1e2e] flex items-baseline justify-between">
        <div>
          <span className="text-xs font-medium text-slate-400 block">Total</span>
          <span className="text-[10px] text-slate-500">Includes all digital taxes</span>
        </div>
        <div className="text-right">
          <span
            className="text-2xl sm:text-3xl font-extrabold tracking-tight"
            style={{ color: "var(--accent-light)" }}
          >
            {currencySymbol}
            {total.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Trust & Guarantee Perks */}
      <div className="mt-5 pt-4 border-t border-[#1e1e2e]/70 space-y-2 text-[11px] text-slate-400">
        <div className="flex items-center gap-2">
          <ShieldCheck size={14} className="text-emerald-400 flex-shrink-0" />
          <span>256-bit encrypted checkout & buyer protection</span>
        </div>
        <div className="flex items-center gap-2">
          <Sparkles size={14} className="text-emerald-400 flex-shrink-0" />
          <span>Instant code generation in 60 seconds</span>
        </div>
      </div>
    </div>
  );
}
