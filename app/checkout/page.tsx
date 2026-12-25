"use client";

import React, { useState, useMemo, useEffect } from "react";
import CheckoutHeader, { CheckoutStep } from "./CheckoutHeader";
import OrderSummary, { CheckoutOrderItem } from "./OrderSummary";
import PaymentStepView, { PaymentMethodId } from "./PaymentStepView";
import DeliveryStepView from "./DeliveryStepView";
import { useCart } from "../context/CartContext";
import { useCurrency } from "../context/CurrencyContext";
import {
  CreditCard,
  Wallet,
  ShieldCheck,
  ArrowRight,
  Lock,
  Mail,
  UserCheck,
} from "lucide-react";

const DEFAULT_ORDER_ITEMS: CheckoutOrderItem[] = [
  {
    id: "product-mockup",
    title: "Product",
    price: 0.59,
    quantity: 1,
    image: "/gaming.jpg",
    tag: "Digital Key",
  },
];

export default function CheckoutPage() {
  const { items: cartItems, clearCart } = useCart();
  const { symbol: currencySymbol, fromBase } = useCurrency();

  // Logged-in customer state
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string; email: string; balance?: number } | null>(null);

  // Current flow step: "details" | "payment" | "delivery"
  const [currentStep, setCurrentStep] = useState<CheckoutStep>("details");

  // Delivery details form state
  const [email, setEmail] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [emailError, setEmailError] = useState("");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data?.user) {
          setCurrentUser(data.user);
          setEmail((prev) => (prev.trim() ? prev : data.user.email));
        }
      })
      .catch(() => {});

    // Check if returning from external gateway (Tebex / RupantorPay)
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      const paymentStatus = url.searchParams.get("payment");
      const orderNumber = url.searchParams.get("orderNumber") || url.searchParams.get("order");
      if ((paymentStatus === "tebex_success" || paymentStatus === "success") && orderNumber) {
        setOrderId(orderNumber);
        setCurrentStep("delivery");
        if (cartItems.length > 0) {
          clearCart();
        }
      }
    }
  }, [cartItems.length, clearCart]);

  // Selected payment method
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodId>("bkash");

  // Promo code state
  const [promoCode, setPromoCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);

  // Generated order ID
  const [orderId, setOrderId] = useState("");
  const [invoiceId, setInvoiceId] = useState("");
  const [invoiceUrl, setInvoiceUrl] = useState("");
  const [deliverables, setDeliverables] = useState<string[]>([]);
  const [purchasedProductId, setPurchasedProductId] = useState<string | null>(null);
  const [ltcPayment, setLtcPayment] = useState<{ invoiceId: string; amountLtc: number | null; address: string | null; paymentUrl: string | null; invoiceUrl?: string; status: string; providerPaymentId?: string | null; confirmations?: number; receivedAmountLtc?: number } | null>(null);
  const [orderError, setOrderError] = useState("");

  const orderItems = useMemo(() => cartItems.length > 0
    ? cartItems.map((ci) => ({
        id: ci.id,
        title: ci.title,
        price: ci.price,
        originalPrice: ci.originalPrice,
        quantity: ci.quantity,
        image: ci.image || "/gaming.jpg",
        tag: ci.tag,
      }))
    : DEFAULT_ORDER_ITEMS, [cartItems]);

  // Calculations in Bangladeshi taka (BDT)
  const subtotal = orderItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const discount = subtotal * discountPercent;
  const total = Math.max(0, subtotal - discount);
  const displayedSubtotal = fromBase(subtotal);
  const displayedDiscount = fromBase(discount);
  const displayedTotal = fromBase(total);

  const handleApplyPromo = (code: string) => {
    const formatted = code.trim().toUpperCase();
    if (formatted === "SOLAR20" || formatted === "SAVE20") {
      setPromoCode(formatted);
      setDiscountPercent(0.2); // 20%
      return { success: true, message: "20% discount applied successfully!" };
    }
    if (formatted === "SOLAR10" || formatted === "WELCOME10") {
      setPromoCode(formatted);
      setDiscountPercent(0.1); // 10%
      return { success: true, message: "10% discount applied successfully!" };
    }
    return { success: false, message: "Invalid promo code. Try 'SOLAR20'" };
  };

  const handleRemovePromo = () => {
    setPromoCode("");
    setDiscountPercent(0);
  };

  const validateEmail = (val: string) => {
    if (!val || !val.trim()) {
      return "Email address is required.";
    }
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(val.trim())) {
      return "Please enter a valid email address.";
    }
    return "";
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setEmail(val);
    if (emailTouched) {
      setEmailError(validateEmail(val));
    }
  };

  const handleContinueToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setEmailTouched(true);
    const err = validateEmail(email);
    if (err) {
      setEmailError(err);
      return;
    }
    setEmailError("");
    setCurrentStep("payment");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePaymentSuccess = async () => {
    setOrderError("");
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        customerName: currentUser?.name || undefined,
        paymentMethod: selectedMethod,
        discount,
        items: orderItems.map((item) => ({ productId: item.id, quantity: item.quantity })),
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      setOrderError(data.error || "We could not create your order. Please try again.");
      return;
    }

    setOrderId(data.orderId);
    setInvoiceId(data.invoiceId);
    setInvoiceUrl(data.invoiceUrl ?? "");
    setDeliverables(data.deliverables ?? []);
    setPurchasedProductId(data.productId ?? null);
    setCurrentStep("delivery");
    if (cartItems.length > 0) {
      clearCart();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0f] text-slate-100 selection:bg-emerald-500 selection:text-black">
      {/* Top Bar with '← Back to product' and '① Order details ② Payment ③ Delivery' */}
      <CheckoutHeader
        currentStep={currentStep}
        onStepClick={(step) => {
          if (step === "details") setCurrentStep("details");
        }}
        backHref="/"
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          
          {/* Left Column (Checkout / Payment / Delivery Flow) */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* STEP 1: ORDER DETAILS VIEW */}
            {currentStep === "details" && (
              <div className="space-y-8 animate-fade-in">
                
                {/* Checkout Header Title */}
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    Checkout
                  </h1>
                  <div className="w-16 h-1 bg-emerald-500 rounded-full mt-2" />
                </div>

                <form onSubmit={handleContinueToPayment} className="space-y-8">
                  
                  {/* 01 Delivery details */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-mono font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-800/60 px-2 py-0.5 rounded">
                        01
                      </span>
                      <h2 className="text-base sm:text-lg font-bold text-white tracking-wide">
                        Delivery details
                      </h2>
                    </div>

                    <div
                      className="rounded-2xl border p-5 sm:p-6 space-y-4 transition-all"
                      style={{
                        background: "linear-gradient(180deg, #13131c 0%, #0d0d14 100%)",
                        borderColor: emailError ? "rgba(239, 68, 68, 0.6)" : "var(--border)",
                      }}
                    >
                      {currentUser && (
                        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300">
                          <UserCheck size={16} className="shrink-0 text-emerald-400" />
                          <span>
                            Ordering as <strong>{currentUser.name}</strong> ({currentUser.email}). Deliveries & rewards will automatically link to your Customer Hub.
                          </span>
                        </div>
                      )}

                      <label
                        htmlFor="email-input"
                        className="block text-xs font-semibold text-slate-300 uppercase tracking-wider"
                      >
                        Email address
                      </label>

                      <div className="relative">
                        <input
                          id="email-input"
                          type="email"
                          required
                          placeholder="name@example.com"
                          value={email}
                          onChange={handleEmailChange}
                          onBlur={() => {
                            setEmailTouched(true);
                            setEmailError(validateEmail(email));
                          }}
                          className="w-full bg-black/50 border border-slate-700/80 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-all font-sans"
                        />
                        <Mail
                          size={18}
                          className="absolute right-3.5 top-3.5 text-slate-500 pointer-events-none"
                        />
                      </div>

                      {emailError && (
                        <p className="text-xs text-red-400 font-medium">{emailError}</p>
                      )}

                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Your digital activation key and purchase receipt will be delivered instantly to this address.
                      </p>
                    </div>
                  </div>

                  {/* 02 Payment method */}
                  <div className="space-y-5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-mono font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-800/60 px-2 py-0.5 rounded">
                        02
                      </span>
                      <h2 className="text-base sm:text-lg font-bold text-white tracking-wide">
                        Payment method
                      </h2>
                    </div>

                    <div
                      className="rounded-2xl border p-5 sm:p-6 space-y-6 transition-all"
                      style={{
                        background: "linear-gradient(180deg, #13131c 0%, #0d0d14 100%)",
                        borderColor: "var(--border)",
                      }}
                    >
                      {/* Supported payment methods */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {[
                          { id: "bkash" as PaymentMethodId, label: "bKash", icon: "b", color: "text-pink-400 bg-pink-500/10 border-pink-500/20" },
                          { id: "nagad" as PaymentMethodId, label: "Nagad", icon: "n", color: "text-orange-400 bg-orange-500/10 border-orange-500/20" },
                          { id: "binance" as PaymentMethodId, label: "Binance", icon: "◆", color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20" },
                          { id: "ltc" as PaymentMethodId, label: "Litecoin", icon: "Ł", color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
                          ...(process.env.NEXT_PUBLIC_ENABLE_TEBEX === "true"
                            ? [{ id: "tebex" as PaymentMethodId, label: "Tebex", icon: "⚔", color: "text-purple-300 bg-purple-500/10 border-purple-500/20" }]
                            : [{ id: "btc" as PaymentMethodId, label: "Bitcoin", icon: "₿", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" }]),
                          { id: "balance" as PaymentMethodId, label: "Credit", icon: "৳", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
                        ].map((payment) => (
                          <button
                            key={payment.id}
                            type="button"
                            onClick={() => setSelectedMethod(payment.id)}
                            className={`p-3.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                              selectedMethod === payment.id
                                ? "bg-emerald-950/30 border-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.15)]"
                                : "bg-[#161622]/80 border-[#222232] text-slate-300 hover:border-slate-700 hover:bg-[#1a1a28]"
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className={`w-7 h-7 rounded-lg border flex items-center justify-center text-xs font-black shadow-inner ${payment.color}`}>
                                {payment.id === "tebex" ? (
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 2L14.5 5V9H18.5L21.5 12L18.5 15H14.5V22H9.5V15H5.5L2.5 12L5.5 9H9.5V5L12 2Z" />
                                  </svg>
                                ) : (
                                  payment.icon
                                )}
                              </span>
                              <div className="text-left">
                                <span className="text-xs sm:text-sm font-semibold block">{payment.label}</span>
                                {payment.id === "balance" && currentUser && (
                                  <span className="text-[10px] text-emerald-400 font-mono block leading-tight">
                                    {currencySymbol}{fromBase(Number(currentUser.balance || 0)).toFixed(2)}
                                  </span>
                                )}
                              </div>
                            </div>
                            {selectedMethod === payment.id && <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />}
                          </button>
                        ))}
                      </div>

                      {/* Store credit dynamic preview */}
                      {selectedMethod === "balance" && (
                        <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-800/40 text-xs flex items-center justify-between animate-fade-in">
                          <div className="flex items-center gap-2">
                            <Wallet size={16} className="text-emerald-400 shrink-0" />
                            {currentUser ? (
                              <span>
                                Available Credit: <strong className="text-emerald-400 font-mono">{currencySymbol}{fromBase(Number(currentUser.balance || 0)).toFixed(2)}</strong>
                              </span>
                            ) : (
                              <span className="text-slate-300">
                                Please <a href={`/login?redirect=${encodeURIComponent("/checkout")}`} className="text-emerald-400 underline font-medium">log in</a> to use your store credit.
                              </span>
                            )}
                          </div>
                          {currentUser && (
                            <span className={`px-2 py-0.5 rounded text-[10px] font-semibold font-mono ${
                              (currentUser.balance || 0) >= total
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                            }`}>
                              {(currentUser.balance || 0) >= total ? "✓ Sufficient" : "Insufficient"}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between border-t border-white/5 pt-4">
                        <span className="text-[11px] font-mono uppercase tracking-widest text-slate-400 font-bold">Payment methods</span>
                        <span className="text-[10px] text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">Secure checkout</span>
                      </div>

                      {/* Primary CTA Button */}
                      <div className="pt-4">
                        <button
                          type="submit"
                          className="w-full py-4 rounded-xl font-extrabold text-sm sm:text-base text-black flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-[0.99] group hover:brightness-110"
                          style={{
                            background: "linear-gradient(135deg, #34d399 0%, #10b981 100%)",
                            boxShadow: "0 0 25px rgba(16, 185, 129, 0.35)",
                          }}
                        >
                          <span>Continue to payment → {currencySymbol}{displayedTotal.toFixed(2)}</span>
                          <ArrowRight
                            size={18}
                            className="transition-transform group-hover:translate-x-1"
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                        <Lock size={13} className="text-emerald-500" />
                        <span>Instant Key Generation • 100% Guaranteed</span>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            )}

            {/* STEP 2: PAYMENT INTERACTIVE VIEW */}
            {currentStep === "payment" && (
              <>
                {orderError && <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">{orderError}</p>}
                <PaymentStepView
                  method={selectedMethod}
                  total={displayedTotal}
                  settlementAmountBDT={total}
                  email={email}
                  currencySymbol={currencySymbol}
                  userBalance={currentUser?.balance ?? 0}
                  isLoggedIn={Boolean(currentUser)}
                  onPaymentSuccess={handlePaymentSuccess}
                  onBackToDetails={() => setCurrentStep("details")}
                  items={orderItems.map((item) => ({ productId: item.id, quantity: item.quantity }))}
                  discount={discount}
                  ltcPayment={ltcPayment}
                  onLtcPaymentCreated={setLtcPayment}
                />
              </>
            )}

            {/* STEP 3: DELIVERY COMPLETE VIEW */}
            {currentStep === "delivery" && (
              <DeliveryStepView
                orderId={orderId}
                invoiceId={invoiceId}
                invoiceUrl={invoiceUrl}
                deliverables={deliverables}
                productId={purchasedProductId}
                email={email}
                items={orderItems}
                total={displayedTotal}
                currencySymbol={currencySymbol}
                paymentMethod={selectedMethod}
              />
            )}

          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <OrderSummary
                items={orderItems}
                subtotal={displayedSubtotal}
                discount={displayedDiscount}
                total={displayedTotal}
              promoCode={promoCode}
              onApplyPromo={handleApplyPromo}
              onRemovePromo={handleRemovePromo}
              currencySymbol={currencySymbol}
            />
          </div>

        </div>
      </main>
    </div>
  );
}
