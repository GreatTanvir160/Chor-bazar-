"use client";

import React from "react";
import { CheckCircle2, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function Toast() {
  const { toast, openCart } = useCart();

  if (!toast) return null;

  return (
    <aside
      aria-label="Notification"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-2xl backdrop-blur-md animate-fade-in-up"
      style={{
        background: "rgba(18, 18, 26, 0.95)",
        borderColor: "rgba(16, 185, 129, 0.4)",
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.6), 0 0 20px rgba(16, 185, 129, 0.15)",
      }}
    >
      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
        <CheckCircle2 size={18} className="text-emerald-400" />
      </div>

      <div className="text-xs">
        <p className="font-semibold text-white">{toast.message}</p>
        <p className="text-slate-400 text-[11px]">Instant delivery ready</p>
      </div>

      <button
        onClick={openCart}
        className="ml-2 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-black transition-colors"
      >
        <ShoppingBag size={13} />
        View Cart
      </button>
    </aside>
  );
}
