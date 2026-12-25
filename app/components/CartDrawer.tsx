"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Zap,
  Tag,
  Check,
  CreditCard,
  Lock,
  Copy,
  Sparkles,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useCurrency } from "../context/CurrencyContext";

export default function CartDrawer() {
  const { format } = useCurrency();
  const {
    items,
    isOpen,
    closeCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalCount,
    subtotal,
    discount,
    total,
    promoCode,
    applyPromo,
    removePromo,
  } = useCart();

  const [couponInput, setCouponInput] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  // Checkout state: "cart" | "checkout" | "success"
  const [checkoutStep, setCheckoutStep] = useState<"cart" | "checkout" | "success">("cart");
  const [email, setEmail] = useState("");
  const [discordTag, setDiscordTag] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"card" | "crypto" | "paypal">("card");
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [copiedKey, setCopiedKey] = useState(false);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput) return;
    const res = applyPromo(couponInput);
    setCouponFeedback(res);
    if (res.success) {
      setCouponInput("");
    }
  };

  const router = useRouter();

  const handleStartCheckout = () => {
    closeCart();
    router.push("/checkout");
  };

  const handleCompleteOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      const generatedOrderId = "SLR-" + Math.floor(100000 + Math.random() * 900000);
      setOrderId(generatedOrderId);
      setCheckoutStep("success");
      clearCart();
    }, 1200);
  };

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleClose = () => {
    closeCart();
    // Reset checkout step after animation finishes
    setTimeout(() => {
      setCheckoutStep("cart");
      setCouponFeedback(null);
    }, 300);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Slide-out Drawer */}
      <div
        className="relative w-full max-w-md h-full flex flex-col z-10 text-slate-100 shadow-2xl overflow-hidden animate-slide-in-right"
        style={{
          background: "linear-gradient(180deg, #13131c 0%, #0d0d14 100%)",
          borderLeft: "1px solid var(--border)",
        }}
      >
        {/* Top Header */}
        <div
          className="flex items-center justify-between px-6 py-5 border-b"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "var(--accent-glow)", border: "1px solid var(--border-2)" }}
            >
              <ShoppingBag size={18} style={{ color: "var(--accent-light)" }} />
            </div>
            <div>
              <h3 className="font-semibold text-base tracking-wide text-white">
                {checkoutStep === "cart"
                  ? "Your Cart"
                  : checkoutStep === "checkout"
                  ? "Instant Checkout"
                  : "Order Confirmed!"}
              </h3>
              <p className="text-xs text-slate-400">
                {checkoutStep === "cart"
                  ? `${totalCount} ${totalCount === 1 ? "item" : "items"} selected`
                  : checkoutStep === "checkout"
                  ? "Digital keys delivered in 60s"
                  : "Thank you for your purchase"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {checkoutStep === "cart" && items.length > 0 && (
              <button
                onClick={clearCart}
                className="text-xs text-slate-400 hover:text-red-400 transition-colors px-2 py-1"
                title="Empty Cart"
              >
                Clear all
              </button>
            )}
            <button
              onClick={handleClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 transition-all"
              aria-label="Close cart"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* STEP 1: CART ITEMS VIEW */}
        {checkoutStep === "cart" && (
          <>
            {items.length === 0 ? (
              /* Empty Cart State */
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div
                  className="w-20 h-20 rounded-2xl flex items-center justify-center mb-5"
                  style={{
                    background: "rgba(16, 185, 129, 0.08)",
                    border: "1px solid rgba(16, 185, 129, 0.2)",
                  }}
                >
                  <ShoppingBag size={36} style={{ color: "var(--accent)" }} />
                </div>
                <h4 className="text-lg font-bold text-white mb-2">Your Cart is Empty</h4>
                <p className="text-sm text-slate-400 max-w-xs mb-6">
                  You haven&apos;t added any digital subscriptions or keys yet. Explore our hot picks
                  for best discounts.
                </p>
                <button
                  onClick={() => {
                    handleClose();
                    const el = document.getElementById("popular-subscriptions");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="btn-primary"
                >
                  Explore Subscriptions
                  <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              /* Items List */
              <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl border flex gap-3.5 items-center transition-all duration-200"
                    style={{
                      background: "var(--card-bg)",
                      borderColor: "var(--border)",
                    }}
                  >
                    {/* Item Thumbnail */}
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 border border-slate-800">
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="64px"
                        style={{ objectFit: "cover" }}
                      />
                    </div>

                    {/* Item Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
                          {item.tag}
                        </span>
                      </div>
                      <h4 className="text-sm font-semibold text-white truncate">{item.title}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm font-bold" style={{ color: "var(--accent-light)" }}>
                          {format(item.price)}
                        </span>
                        {item.originalPrice && (
                          <span className="text-xs text-slate-500 line-through">
                            {format(item.originalPrice)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quantity & Delete Controls */}
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-slate-500 hover:text-red-400 transition-colors p-1"
                        aria-label={`Remove ${item.title}`}
                      >
                        <Trash2 size={15} />
                      </button>

                      <div
                        className="flex items-center border rounded-lg overflow-hidden"
                        style={{
                          borderColor: "var(--border-2)",
                          background: "var(--surface-2)",
                        }}
                      >
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="px-2 py-1 text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="px-2 text-xs font-semibold text-white min-w-[20px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="px-2 py-1 text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Instant Delivery Guarantee Badge */}
                <div
                  className="rounded-xl p-3 flex items-start gap-2.5 border"
                  style={{
                    background: "rgba(16, 185, 129, 0.05)",
                    borderColor: "rgba(16, 185, 129, 0.2)",
                  }}
                >
                  <Zap size={16} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-emerald-300">Instant Delivery Guaranteed</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Keys and login credentials are generated and emailed immediately upon checkout.
                    </p>
                  </div>
                </div>

                {/* Coupon Code Section */}
                <div className="pt-2">
                  {promoCode ? (
                    <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-emerald-950/40 border border-emerald-600/40 text-xs">
                      <div className="flex items-center gap-1.5 text-emerald-300">
                        <Tag size={13} />
                        <span>
                          Code <strong>{promoCode}</strong> applied
                        </span>
                      </div>
                      <button
                        onClick={removePromo}
                        className="text-slate-400 hover:text-red-400 font-semibold"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Discount code (try SOLAR20)"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        className="flex-1 bg-black/40 border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        type="submit"
                        className="px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs font-semibold text-white transition-colors"
                      >
                        Apply
                      </button>
                    </form>
                  )}
                  {couponFeedback && !promoCode && (
                    <p
                      className={`text-[11px] mt-1.5 ${
                        couponFeedback.success ? "text-emerald-400" : "text-red-400"
                      }`}
                    >
                      {couponFeedback.message}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Cart Footer / Summary */}
            {items.length > 0 && (
              <div
                className="p-6 border-t space-y-3"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <div className="space-y-1.5 text-xs text-slate-400">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                      <span className="text-white font-medium">{format(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Discount ({promoCode})</span>
                      <span>-{format(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Instant Digital Delivery</span>
                    <span className="text-emerald-400 font-medium">FREE</span>
                  </div>
                </div>

                <div
                  className="pt-3 border-t flex justify-between items-baseline"
                  style={{ borderColor: "var(--border)" }}
                >
                  <span className="text-sm font-semibold text-white">Total</span>
                  <div className="text-right">
                    <span
                      className="text-xl font-bold"
                      style={{ color: "var(--accent-light)" }}
                    >
                      {format(total)}
                    </span>
                    <span className="text-[10px] text-slate-500 block">USD includes all taxes</span>
                  </div>
                </div>

                <button
                  onClick={handleStartCheckout}
                  className="btn-primary w-full justify-center py-3 text-sm font-semibold shadow-lg shadow-emerald-950/40"
                  id="checkout-btn"
                >
                  <Lock size={15} />
                  Proceed to Checkout
                  <ArrowRight size={16} />
                </button>

                <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500 pt-1">
                  <ShieldCheck size={13} className="text-emerald-500" />
                  <span>256-bit Encrypted Checkout • 100% Guaranteed</span>
                </div>
              </div>
            )}
          </>
        )}

        {/* STEP 2: CHECKOUT FORM */}
        {checkoutStep === "checkout" && (
          <form onSubmit={handleCompleteOrder} className="flex-1 flex flex-col justify-between p-6">
            <div className="space-y-5 overflow-y-auto">
              <button
                type="button"
                onClick={() => setCheckoutStep("cart")}
                className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 mb-2 font-medium"
              >
                ← Back to cart
              </button>

              {/* Order Quick Summary */}
              <div
                className="p-3.5 rounded-xl border flex justify-between items-center"
                style={{ background: "var(--card-bg)", borderColor: "var(--border)" }}
              >
                <div>
                  <span className="text-xs text-slate-400">Total to Pay</span>
                  <h4 className="text-lg font-bold text-white">{format(total)}</h4>
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                    {totalCount} {totalCount === 1 ? "Item" : "Items"}
                  </span>
                </div>
              </div>

              {/* Delivery Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
                  <span>Delivery Email Address</span>
                  <span className="text-[10px] text-emerald-400">Instant key will be sent here</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-black/40 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              {/* Discord Tag (Optional) */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
                  <span>Discord Username (Optional)</span>
                  <span className="text-[10px] text-slate-500">For auto-role assignment</span>
                </label>
                <input
                  type="text"
                  placeholder="username#0000 or @handle"
                  value={discordTag}
                  onChange={(e) => setDiscordTag(e.target.value)}
                  className="w-full bg-black/40 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              {/* Payment Methods */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300">Select Payment Method</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("card")}
                    className={`p-3 rounded-xl border text-center flex flex-col items-center gap-1.5 transition-all ${
                      paymentMethod === "card"
                        ? "border-emerald-500 bg-emerald-950/20 text-white"
                        : "border-slate-800 bg-black/30 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    <CreditCard size={18} className={paymentMethod === "card" ? "text-emerald-400" : ""} />
                    <span className="text-[11px] font-semibold">Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("crypto")}
                    className={`p-3 rounded-xl border text-center flex flex-col items-center gap-1.5 transition-all ${
                      paymentMethod === "crypto"
                        ? "border-emerald-500 bg-emerald-950/20 text-white"
                        : "border-slate-800 bg-black/30 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    <Zap size={18} className={paymentMethod === "crypto" ? "text-emerald-400" : ""} />
                    <span className="text-[11px] font-semibold">Crypto / USDT</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("paypal")}
                    className={`p-3 rounded-xl border text-center flex flex-col items-center gap-1.5 transition-all ${
                      paymentMethod === "paypal"
                        ? "border-emerald-500 bg-emerald-950/20 text-white"
                        : "border-slate-800 bg-black/30 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    <Lock size={18} className={paymentMethod === "paypal" ? "text-emerald-400" : ""} />
                    <span className="text-[11px] font-semibold">PayPal</span>
                  </button>
                </div>
              </div>

              {/* Payment Info Note */}
              <div className="rounded-xl p-3 bg-black/30 border border-slate-800/80 text-[11px] text-slate-400 leading-relaxed">
                By clicking pay, your order will be instantly verified and product activation keys
                or credentials will appear on-screen and be dispatched to <strong>{email || "your email"}</strong>.
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800/80 mt-4">
              <button
                type="submit"
                disabled={isProcessing}
                className="btn-primary w-full justify-center py-3 text-sm font-semibold disabled:opacity-50"
              >
                {isProcessing ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                    <span>Authorizing Payment...</span>
                  </div>
                ) : (
                  <>
                    <span>Pay {format(total)} & Receive Instantly</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: SUCCESS CONFIRMATION */}
        {checkoutStep === "success" && (
          <div className="flex-1 flex flex-col justify-between p-6 text-center overflow-y-auto">
            <div className="space-y-4 my-auto">
              <div
                className="w-16 h-16 rounded-full mx-auto flex items-center justify-center animate-bounce"
                style={{ background: "rgba(16, 185, 129, 0.15)", border: "2px solid var(--accent)" }}
              >
                <Check size={32} style={{ color: "var(--accent)" }} />
              </div>

              <div>
                <h4 className="text-xl font-bold text-white mb-1">Payment Successful!</h4>
                <p className="text-xs text-slate-400">Order ID: #{orderId}</p>
              </div>

              {/* Generated License Key box */}
              <div
                className="rounded-xl p-4 text-left border space-y-2"
                style={{ background: "var(--card-bg)", borderColor: "var(--accent)" }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-wider text-emerald-400 font-bold flex items-center gap-1">
                    <Sparkles size={13} />
                    Your Digital License Key
                  </span>
                  <span className="text-[10px] bg-emerald-950/80 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800">
                    Active & Ready
                  </span>
                </div>

                <div className="flex items-center justify-between bg-black/60 px-3 py-2 rounded-lg border border-slate-800">
                  <code className="text-xs font-mono text-emerald-300 select-all">
                    SOLAR-KEY-8942-XT94-PASS
                  </code>
                  <button
                    onClick={() => handleCopyKey("SOLAR-KEY-8942-XT94-PASS")}
                    className="text-slate-400 hover:text-white p-1"
                    title="Copy Key"
                  >
                    {copiedKey ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  </button>
                </div>
                <p className="text-[11px] text-slate-400">
                  A backup copy and login instruction PDF have been sent to <strong>{email}</strong>.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400">
                Need help activating? Reach our 24/7 Discord support team with your Order ID #{orderId}.
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800/80">
              <button onClick={handleClose} className="btn-primary w-full justify-center py-2.5 text-sm">
                Done & Continue Shopping
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
