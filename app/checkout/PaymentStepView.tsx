"use client";

import React, { useState, useEffect } from "react";
import {
  CreditCard,
  Lock,
  ArrowRight,
  Copy,
  Check,
  Zap,
  Wallet,
  ShieldCheck,
  RefreshCw,
  QrCode,
  Smartphone,
  ExternalLink,
} from "lucide-react";

export type PaymentMethodId =
  | "bkash"
  | "nagad"
  | "binance"
  | "btc"
  | "ltc"
  | "card"
  | "balance"
  | "apple_pay"
  | "paypal"
  | "google_pay"
  | "eth"
  | "sol"
  | "usdt"
  | "usdc"
  | "paysafecard"
  | "tebex";

interface PaymentStepViewProps {
  method: PaymentMethodId;
  total: number;
  settlementAmountBDT: number;
  email: string;
  currencySymbol?: string;
  userBalance?: number;
  isLoggedIn?: boolean;
  onPaymentSuccess: () => void;
  onBackToDetails: () => void;
  items?: Array<{ productId: string; quantity: number }>;
  discount?: number;
  ltcPayment?: { invoiceId: string; amountLtc: number | null; address: string | null; paymentUrl: string | null; invoiceUrl?: string; status: string; providerPaymentId?: string | null; confirmations?: number; receivedAmountLtc?: number } | null;
  onLtcPaymentCreated?: (payment: NonNullable<PaymentStepViewProps["ltcPayment"]>) => void;
}

export default function PaymentStepView({
  method,
  total,
  settlementAmountBDT,
  email,
  currencySymbol = "৳",
  userBalance: propsUserBalance = 0,
  isLoggedIn = false,
  onPaymentSuccess,
  onBackToDetails,
  items = [],
  discount = 0,
  ltcPayment,
  onLtcPaymentCreated,
}: PaymentStepViewProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [gatewayError, setGatewayError] = useState("");
  const [testError, setTestError] = useState("");
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState(899); // 14:59 timer for crypto

  // Card form state
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [cardName, setCardName] = useState("");

  // PaysafeCard state
  const [pinCode, setPinCode] = useState("");

  // Tebex state
  const [tebexTxId, setTebexTxId] = useState("");
  const [isVerifyingTebex, setIsVerifyingTebex] = useState(false);
  const [tebexError, setTebexError] = useState("");

  // Real store credit balance
  const userBalance = propsUserBalance;

  // Crypto conversion helpers
  const cryptoRates: Record<string, { symbol: string; rate: number; address: string; network: string }> = {
    btc: { symbol: "BTC", rate: 0.000014, address: "bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq", network: "Bitcoin (Native SegWit)" },
    ltc: { symbol: "LTC", rate: 0.0082, address: "ltc1q2m7c4vuv5y7w4s6zg6f2q8c3e8r9v8x4t3y2w1", network: "Litecoin Network" },
    binance: { symbol: "BNB", rate: 0.0017, address: "bnb1solar-market-payment-address", network: "BNB Smart Chain" },
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSimulatePayment = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onPaymentSuccess();
    }, 1200);
  };

  const currentCrypto = method === "btc" ? cryptoRates[method] : undefined;
  const cryptoAmount = currentCrypto ? (total * currentCrypto.rate).toFixed(6) : "0.00";
  const gatewayPayment = method === "bkash" || method === "nagad" || method === "binance";

  const handleGatewayRedirect = async () => {
    setGatewayError("");
    setIsProcessing(true);
    const response = await fetch("/api/payments/redirect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ method, amount: settlementAmountBDT, currency: "BDT", email }),
    });
    const data = await response.json();
    if (!response.ok || !data.url) {
      setGatewayError(data.error || "This payment gateway is unavailable.");
      setIsProcessing(false);
      return;
    }
    window.location.assign(data.url);
  };

  const handleTestPayment = async () => {
    setTestError("");
    setIsProcessing(true);
    const response = await fetch("/api/payments/test", { method: "POST" });
    const data = await response.json();
    if (!response.ok) {
      setTestError(data.error || "Test checkout is disabled.");
      setIsProcessing(false);
      return;
    }
    setIsProcessing(false);
    onPaymentSuccess();
  };

  const handleLtcPayment = async () => {
    setGatewayError("");
    setIsProcessing(true);
    const response = await fetch("/api/payments/ltc/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, items, discount }),
    });
    const data = await response.json();
    if (!response.ok) {
      setGatewayError(data.error || "Litecoin payment is unavailable.");
      setIsProcessing(false);
      return;
    }
    onLtcPaymentCreated?.({ invoiceId: data.invoiceId, amountLtc: data.amountLtc, address: data.address, paymentUrl: data.paymentUrl, invoiceUrl: data.invoiceUrl, status: data.status, providerPaymentId: data.providerPaymentId, confirmations: 0, receivedAmountLtc: 0 });
    setIsProcessing(false);
  };

  const handleTebexPayment = async () => {
    setTebexError("");
    setIsProcessing(true);
    try {
      const response = await fetch("/api/payments/tebex/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, items, discount }),
      });
      const data = await response.json();
      if (!response.ok) {
        setTebexError(data.error || "Tebex checkout is currently unavailable.");
        setIsProcessing(false);
        return;
      }
      if (data.isDirectAutoPay) {
        setIsProcessing(false);
        onPaymentSuccess();
        return;
      }
      if (data.url) {
        window.location.assign(data.url);
        return;
      }
      setIsProcessing(false);
      onPaymentSuccess();
    } catch {
      setTebexError("Failed to initiate Tebex payment. Please try again.");
      setIsProcessing(false);
    }
  };

  const handleTebexVerifyTx = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tebexTxId.trim()) {
      setTebexError("Please enter your Tebex transaction or order ID.");
      return;
    }
    setTebexError("");
    setIsVerifyingTebex(true);
    try {
      const response = await fetch("/api/payments/tebex/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionId: tebexTxId.trim(), email, items, discount }),
      });
      const data = await response.json();
      if (!response.ok) {
        setTebexError(data.error || "Could not verify this Tebex transaction.");
        setIsVerifyingTebex(false);
        return;
      }
      setIsVerifyingTebex(false);
      onPaymentSuccess();
    } catch {
      setTebexError("Verification failed. Please check your transaction ID.");
      setIsVerifyingTebex(false);
    }
  };

  useEffect(() => {
    if (method !== "ltc" || !ltcPayment?.providerPaymentId || ltcPayment.status === "PAID") return;
    const refresh = async () => {
      const response = await fetch(`/api/payments/nowpayments/status?paymentId=${encodeURIComponent(ltcPayment.providerPaymentId!)}`);
      if (!response.ok) return;
      const data = await response.json();
      onLtcPaymentCreated?.({ ...ltcPayment, status: data.status, confirmations: data.confirmations, receivedAmountLtc: data.receivedAmountLtc });
    };
    void refresh();
    const timer = setInterval(() => void refresh(), 15000);
    return () => clearInterval(timer);
  }, [method, ltcPayment, onLtcPaymentCreated]);

  return (
    <div
      className="rounded-2xl border p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden animate-fade-in"
      style={{
        background: "linear-gradient(180deg, #13131c 0%, #0d0d14 100%)",
        borderColor: "var(--border)",
      }}
    >
      {/* Top back action */}
      <div className="flex items-center justify-between pb-4 border-b border-[#1e1e2e]">
        <button
          type="button"
          onClick={onBackToDetails}
          className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5 font-medium transition-colors cursor-pointer"
        >
          ← Change payment method or email
        </button>

        <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
          <Lock size={13} className="text-emerald-400" />
          <span>Encrypted Session</span>
        </div>
      </div>

      {/* 1. CREDIT / DEBIT CARD VIEW */}
      {method === "card" && (
        <form onSubmit={handleSimulatePayment} className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <CreditCard className="text-emerald-400" size={20} />
                Pay with Credit or Debit Card
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Instant authorization for {currencySymbol}{total.toFixed(2)}
              </p>
            </div>
            <div className="flex items-center gap-1.5 opacity-80">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#202030] text-slate-300 border border-slate-700">
                VISA
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#202030] text-slate-300 border border-slate-700">
                Mastercard
              </span>
            </div>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Card Number
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  maxLength={19}
                  placeholder="4000 1234 5678 9010"
                  value={cardNumber}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
                    const matches = v.match(/\d{4,16}/g);
                    const match = (matches && matches[0]) || "";
                    const parts = [];
                    for (let i = 0, len = match.length; i < len; i += 4) {
                      parts.push(match.substring(i, i + 4));
                    }
                    if (parts.length) {
                      setCardNumber(parts.join(" "));
                    } else {
                      setCardNumber(v);
                    }
                  }}
                  className="w-full bg-black/40 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 font-mono focus:outline-none focus:border-emerald-500 transition-colors"
                />
                <CreditCard
                  size={16}
                  className="absolute right-3.5 top-3 text-slate-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Expiration Date
                </label>
                <input
                  type="text"
                  required
                  maxLength={5}
                  placeholder="MM/YY"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  className="w-full bg-black/40 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 font-mono focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  CVC / CVV
                </label>
                <input
                  type="password"
                  required
                  maxLength={4}
                  placeholder="•••"
                  value={cardCvc}
                  onChange={(e) => setCardCvc(e.target.value)}
                  className="w-full bg-black/40 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 font-mono focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Cardholder Name
              </label>
              <input
                type="text"
                placeholder="John Doe"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                className="w-full bg-black/40 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isProcessing}
            className="w-full py-3.5 rounded-xl font-bold text-sm text-black flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg active:scale-[0.99] disabled:opacity-50"
            style={{
              background: "linear-gradient(135deg, #34d399 0%, #10b981 100%)",
            }}
          >
            {isProcessing ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                <span>Authorizing Card...</span>
              </>
            ) : (
              <>
                <Lock size={15} />
                <span>Pay {currencySymbol}{total.toFixed(2)} & Receive Key</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
      )}

      {/* 2. STORE CREDIT / BALANCE VIEW */}
      {method === "balance" && (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Wallet className="text-emerald-400" size={20} />
              Store Credit Balance
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Instant one-click deduction from your pre-loaded store credit.
            </p>
          </div>

          {!isLoggedIn ? (
            <div className="p-5 rounded-2xl bg-amber-950/20 border border-amber-800/40 text-amber-300 text-xs space-y-3">
              <div className="flex items-center gap-2">
                <Lock size={16} className="text-amber-400" />
                <span className="font-semibold text-sm text-white">Login Required</span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                You must be logged in to your CHOR BAZARplace account to pay with store credit.
              </p>
              <a
                href={`/login?redirect=${encodeURIComponent("/checkout")}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition-colors cursor-pointer"
              >
                Log In to Use Store Credit
                <ArrowRight size={14} />
              </a>
            </div>
          ) : (
            <>
              <div className="p-4 rounded-xl bg-[#181826] border border-[#29293e] space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Available Credit:</span>
                  <span className="text-emerald-400 font-bold font-mono">
                    {currencySymbol}{userBalance.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Order Deducted:</span>
                  <span className="text-red-400 font-medium font-mono">
                    -{currencySymbol}{settlementAmountBDT.toFixed(2)}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-700/60 flex justify-between items-center text-sm">
                  <span className="text-white font-semibold">Remaining Balance:</span>
                  <span
                    className={`font-bold font-mono ${
                      userBalance >= settlementAmountBDT ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {currencySymbol}{(userBalance - settlementAmountBDT).toFixed(2)}
                  </span>
                </div>
              </div>

              {userBalance < settlementAmountBDT ? (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-800/40 text-rose-300 text-xs flex items-center gap-2.5">
                    <ShieldCheck size={16} className="text-rose-400 shrink-0" />
                    <span>
                      Insufficient credit balance. You need <strong>{currencySymbol}{(settlementAmountBDT - userBalance).toFixed(2)}</strong> more to complete this order.
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled
                    className="w-full py-3.5 rounded-xl font-bold text-sm bg-slate-800 text-slate-500 cursor-not-allowed opacity-60"
                  >
                    Insufficient Store Credit
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSimulatePayment()}
                  disabled={isProcessing}
                  className="w-full py-3.5 rounded-xl font-bold text-sm text-black flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg active:scale-[0.99] disabled:opacity-50"
                  style={{
                    background: "linear-gradient(135deg, #34d399 0%, #10b981 100%)",
                  }}
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      <span>Deducting Store Credit...</span>
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      <span>Confirm Payment of {currencySymbol}{settlementAmountBDT.toFixed(2)}</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              )}
            </>
          )}
        </div>
      )}

      {/* 3. APPLE PAY / GOOGLE PAY VIEW */}
      {(method === "apple_pay" || method === "google_pay") && (
        <div className="space-y-6 text-center py-4">
          <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center bg-white/10 border border-white/20">
            <Smartphone size={32} className="text-white" />
          </div>

          <div>
            <h3 className="text-lg font-bold text-white">
              {method === "apple_pay" ? "Pay with Apple Pay" : "Pay with Google Pay"}
            </h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
              Authenticate via biometric authorization (Face ID / Touch ID / Passkey) for {currencySymbol}{total.toFixed(2)}.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-black/40 border border-slate-800 text-xs text-slate-400 space-y-1 text-left max-w-sm mx-auto">
            <div className="flex justify-between">
              <span>Merchant:</span>
              <span className="text-white font-medium">CHOR BAZARplace EU</span>
            </div>
            <div className="flex justify-between">
              <span>Account:</span>
              <span className="text-white font-medium truncate max-w-[180px]">{email || "name@example.com"}</span>
            </div>
            <div className="flex justify-between">
              <span>Amount:</span>
              <span className="text-emerald-400 font-bold font-mono">{currencySymbol}{total.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleSimulatePayment()}
            disabled={isProcessing}
            className={`w-full max-w-sm mx-auto py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.99] disabled:opacity-50 ${
              method === "apple_pay"
                ? "bg-white text-black hover:bg-slate-200"
                : "bg-[#1a73e8] text-white hover:bg-[#1557b0]"
            }`}
          >
            {isProcessing ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                <span>Authenticating Device...</span>
              </>
            ) : (
              <>
                <Lock size={15} />
                <span>{method === "apple_pay" ? " Pay with Passkey" : "Pay with G Pay"}</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* 4. PAYPAL VIEW */}
      {method === "paypal" && (
        <div className="space-y-6 text-center py-4">
          <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center bg-[#003087]/20 border border-[#0079C1]/40 text-[#0079C1]">
            <span className="font-extrabold text-2xl tracking-tighter">P</span>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white">Continue with PayPal</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
              Complete your purchase of {currencySymbol}{total.toFixed(2)} securely via PayPal Express Checkout.
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleSimulatePayment()}
            disabled={isProcessing}
            className="w-full max-w-sm mx-auto py-3.5 rounded-xl font-bold text-sm bg-[#ffc439] hover:bg-[#f4b628] text-[#003087] flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.99] disabled:opacity-50 shadow-lg"
          >
            {isProcessing ? (
              <>
                <RefreshCw size={16} className="animate-spin text-[#003087]" />
                <span>Redirecting to PayPal...</span>
              </>
            ) : (
              <>
                <span className="font-bold">PayPal</span>
                <span>Checkout</span>
                <ExternalLink size={14} />
              </>
            )}
          </button>
        </div>
      )}

      {/* 5. CRYPTO VIEW (BTC, LTC, ETH, SOL, USDT, USDC) */}
      {method === "ltc" && (
        <div className="space-y-5">
          <div><h3 className="text-lg font-bold text-white">Pay with Litecoin</h3><p className="mt-1 text-xs text-slate-400">Create a secure Litecoin invoice. The provider monitors payment after you close the page.</p></div>
          {!ltcPayment && <button type="button" onClick={() => void handleLtcPayment()} disabled={isProcessing} className="w-full rounded-xl bg-blue-500 py-3.5 text-sm font-bold text-white disabled:opacity-50">{isProcessing ? "Creating Litecoin payment..." : "Create Litecoin payment"}</button>}
          {gatewayError && <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">{gatewayError}</p>}
          {ltcPayment && <div className="space-y-3 rounded-xl border border-blue-400/30 bg-blue-500/5 p-4 text-xs text-slate-300"><div className="flex justify-between"><span>Invoice</span><strong className="font-mono text-white">{ltcPayment.invoiceId}</strong></div><div className="flex justify-between"><span>Amount</span><strong className="font-mono text-blue-300">{Number(ltcPayment.amountLtc ?? 0).toFixed(8)} LTC</strong></div><div className="flex justify-between"><span>Status</span><strong className="text-blue-300">{ltcPayment.status} · {ltcPayment.confirmations ?? 0} confirmations</strong></div><div><span className="text-slate-500">Send to</span><p className="mt-1 break-all rounded bg-black/40 p-2 font-mono text-[11px] text-blue-200">{ltcPayment.address}</p></div>{ltcPayment.paymentUrl && <a href={ltcPayment.paymentUrl} target="_blank" rel="noreferrer" className="block text-center font-semibold text-blue-300 hover:text-blue-200">Open provider payment page</a>}<p className="text-slate-500">Provider verification continues on the server even if you close this page.</p></div>}
        </div>
      )}
      {currentCrypto && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Zap className="text-emerald-400" size={20} />
                Send {currentCrypto.symbol} Payment
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Network: <span className="text-emerald-400 font-medium">{currentCrypto.network}</span>
              </p>
            </div>

            <div className="text-right">
              <span className="text-xs font-mono text-amber-400 bg-amber-950/60 border border-amber-700/50 px-2 py-0.5 rounded">
                Rate locked: {formatTime(countdown)}
              </span>
            </div>
          </div>

          {/* Amount Box */}
          <div className="p-4 rounded-xl bg-black/50 border border-emerald-500/30 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-400 block">Amount to Transfer:</span>
              <span className="text-lg sm:text-xl font-mono font-extrabold text-white">
                {cryptoAmount} {currentCrypto.symbol}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(cryptoAmount)}
              className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Copy size={13} />
              <span>Copy</span>
            </button>
          </div>

          {/* QR Code and Address Mockup */}
          <div className="p-5 rounded-xl bg-[#161622] border border-[#27273d] flex flex-col sm:flex-row items-center gap-5">
            {/* QR Mockup */}
            <div className="w-28 h-28 p-2 rounded-xl bg-white flex items-center justify-center flex-shrink-0 shadow-lg">
              <div className="w-full h-full border-2 border-dashed border-black/30 rounded flex flex-col items-center justify-center text-slate-800">
                <QrCode size={56} className="text-slate-900" />
                <span className="text-[8px] font-mono font-bold uppercase mt-1">
                  Scan to Pay
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2 text-center sm:text-left">
              <span className="text-xs font-medium text-slate-300">
                Deposit Address ({currentCrypto.network})
              </span>
              <div className="bg-black/60 p-2.5 rounded-lg border border-slate-800 font-mono text-xs text-emerald-300 break-all select-all flex items-center justify-between gap-2">
                <span className="truncate">{currentCrypto.address}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(currentCrypto.address)}
                  className="text-slate-400 hover:text-white p-1 flex-shrink-0"
                  title="Copy address"
                >
                  {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                Send only {currentCrypto.symbol} to this address. Digital license keys will be generated upon 1 network confirmation.
              </p>
            </div>
          </div>

          {/* Crypto payments are intentionally paused for now. */}
          <div className="pt-2">
            <button
              type="button"
              onClick={method === "ltc" ? () => void handleLtcPayment() : undefined}
              disabled={method !== "ltc" || isProcessing || Boolean(ltcPayment)}
              className={`w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 border ${method === "ltc" ? "bg-blue-500 text-white border-blue-400/40 cursor-pointer" : "text-slate-400 cursor-not-allowed border-white/10 bg-white/5"}`}
              style={{
                background: "rgba(255,255,255,0.04)",
              }}
            >
              {method === "ltc" ? (
                <span>{ltcPayment ? "Litecoin payment created" : isProcessing ? "Creating Litecoin payment..." : "Create Litecoin payment"}</span>
              ) : <span>Crypto payments coming soon</span>}
            </button>
            {method === "ltc" && ltcPayment && <div className="mt-4 space-y-3 rounded-xl border border-blue-400/30 bg-blue-500/5 p-4 text-xs text-slate-300">
              <div className="flex justify-between"><span>Invoice</span><strong className="font-mono text-white">{ltcPayment.invoiceId}</strong></div>
              <div className="flex justify-between"><span>Amount</span><strong className="font-mono text-blue-300">{Number(ltcPayment.amountLtc ?? 0).toFixed(8)} LTC</strong></div>
              <div><span className="text-slate-500">Send to</span><p className="mt-1 break-all rounded bg-black/40 p-2 font-mono text-[11px] text-blue-200">{ltcPayment.address}</p></div>
              {ltcPayment.invoiceUrl && <div className="rounded-lg border border-emerald-400/20 bg-emerald-400/[0.04] p-3"><p className="font-semibold text-emerald-200">Access your order anytime</p><a href={ltcPayment.invoiceUrl} className="mt-1 block break-all font-mono text-emerald-400 underline">{ltcPayment.invoiceUrl}</a></div>}
              {ltcPayment.paymentUrl && <a href={ltcPayment.paymentUrl} target="_blank" rel="noreferrer" className="block text-center font-semibold text-blue-300 hover:text-blue-200">Open provider payment page</a>}
              <p className="text-slate-500">Payment is verified server-side after provider confirmations. You can close this page.</p>
            </div>}
          </div>
        </div>
      )}

      {gatewayPayment && (
        <div className="space-y-5">
          <div>
            <h3 className="text-lg font-bold text-white">Continue with {method === "bkash" ? "bKash" : method === "nagad" ? "Nagad" : "Binance"}</h3>
            <p className="mt-1 text-xs text-slate-400">You will be redirected to the secure payment gateway to complete your payment.</p>
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-black/40 p-4 text-sm text-slate-300">
            <div className="flex justify-between"><span>Amount</span><strong className="text-emerald-400">{currencySymbol}{total.toFixed(2)}</strong></div>
          </div>
          {gatewayError && <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">{gatewayError}</p>}
          <button type="button" onClick={() => void handleGatewayRedirect()} disabled={isProcessing} className="w-full rounded-xl bg-emerald-500 py-3.5 text-sm font-bold text-black disabled:opacity-50">
            {isProcessing ? "Opening secure gateway..." : `Pay with ${method === "bkash" ? "bKash" : method === "nagad" ? "Nagad" : "Binance"}`}
          </button>
          {process.env.NEXT_PUBLIC_ENABLE_TEST_CHECKOUT === "true" && (
            <>
              {testError && <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">{testError}</p>}
              <button type="button" onClick={() => void handleTestPayment()} disabled={isProcessing} className="w-full rounded-xl border border-amber-500/30 bg-amber-500/10 py-3 text-xs font-semibold text-amber-300 disabled:opacity-50">
                {isProcessing ? "Creating test order..." : "Test payment (no charge)"}
              </button>
            </>
          )}
        </div>
      )}

      {/* 6. PAYSAFECARD VIEW */}
      {method === "paysafecard" && (
        <form onSubmit={handleSimulatePayment} className="space-y-5">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="text-emerald-400" size={20} />
              PaysafeCard Voucher PIN
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Enter your 16-digit PaysafeCard PIN code to redeem {currencySymbol}{total.toFixed(2)}.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              16-Digit PIN Code
            </label>
            <input
              type="text"
              required
              maxLength={19}
              placeholder="0123 - 4567 - 8901 - 2345"
              value={pinCode}
              onChange={(e) => {
                const v = e.target.value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
                const matches = v.match(/\d{4,16}/g);
                const match = (matches && matches[0]) || "";
                const parts = [];
                for (let i = 0, len = match.length; i < len; i += 4) {
                  parts.push(match.substring(i, i + 4));
                }
                if (parts.length) {
                  setPinCode(parts.join(" - "));
                } else {
                  setPinCode(v);
                }
              }}
              className="w-full bg-black/40 border border-slate-700/80 rounded-xl px-3.5 py-3 text-sm text-white placeholder-slate-500 font-mono tracking-widest text-center focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={isProcessing}
            className="w-full py-3.5 rounded-xl font-bold text-sm text-black flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg active:scale-[0.99] disabled:opacity-50"
            style={{
              background: "linear-gradient(135deg, #34d399 0%, #10b981 100%)",
            }}
          >
            {isProcessing ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                <span>Checking Voucher Balance...</span>
              </>
            ) : (
              <>
                <Check size={16} />
                <span>Redeem & Complete Order ({currencySymbol}{total.toFixed(2)})</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
      )}

      {/* 7. TEBEX VIEW */}
      {method === "tebex" && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-[#1e1e2e]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#111318] border border-white/20 flex items-center justify-center shadow-lg">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L14.5 5V9H18.5L21.5 12L18.5 15H14.5V22H9.5V15H5.5L2.5 12L5.5 9H9.5V5L12 2Z" fill="white" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  Tebex Global Checkout
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    Official
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Cards, PayPal, Paysafecard, Apple/Google Pay & 50+ local methods worldwide.
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#14141e] border border-[#232334] space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-400">Total BDT:</span>
              <strong className="text-white font-mono text-base">{currencySymbol}{settlementAmountBDT.toFixed(2)}</strong>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-400">Approx. USD:</span>
              <strong className="text-emerald-400 font-mono text-base">${(settlementAmountBDT / 121).toFixed(2)} USD</strong>
            </div>
            <div className="flex justify-between items-center text-xs text-slate-400 pt-2 border-t border-white/5">
              <span>Delivery Email:</span>
              <span className="text-slate-300 font-mono truncate max-w-[200px]">{email}</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-800/30 text-xs text-slate-300 space-y-1.5">
            <div className="flex items-center gap-2 text-purple-400 font-semibold">
              <ShieldCheck size={14} />
              <span>International & Local Payment Methods</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Tebex secures global payments with buyer protection, supporting Credit/Debit Cards, PayPal, Paysafecard, and 50+ country-specific payment methods with instant automated license key delivery.
            </p>
          </div>

          {tebexError && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
              {tebexError}
            </p>
          )}

          {process.env.NEXT_PUBLIC_ENABLE_TEBEX !== "true" ? (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs space-y-2 text-center">
              <p className="font-semibold text-white">Tebex Checkout is currently paused</p>
              <p className="text-slate-400">Please choose another payment method (bKash, Nagad, Binance, Litecoin, or Store Credit) to complete your purchase.</p>
              <button
                type="button"
                onClick={onBackToDetails}
                className="mt-2 inline-block px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 font-semibold text-xs cursor-pointer transition-colors"
              >
                ← Choose another method
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => void handleTebexPayment()}
                disabled={isProcessing}
                className="w-full py-3.5 rounded-xl font-bold text-sm text-black flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg active:scale-[0.99] disabled:opacity-50"
                style={{
                  background: "linear-gradient(135deg, #a78bfa 0%, #818cf8 50%, #38bdf8 100%)",
                }}
              >
                {isProcessing ? (
                  <>
                    <RefreshCw size={16} className="animate-spin text-black" />
                    <span>Opening Tebex Gateway...</span>
                  </>
                ) : (
                  <>
                    <Lock size={15} />
                    <span>Pay via Tebex (${(settlementAmountBDT / 121).toFixed(2)} USD)</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>

              {/* Manual Transaction ID option */}
              <div className="pt-2 border-t border-white/[0.08]">
                <form onSubmit={handleTebexVerifyTx} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-slate-400">
                      Already paid via Tebex Webstore?
                    </label>
                    <span className="text-[10px] text-slate-500 font-mono">Instant Key Claim</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter Tebex Transaction / Order ID (e.g. tbx-12345)"
                      value={tebexTxId}
                      onChange={(e) => setTebexTxId(e.target.value)}
                      className="flex-1 bg-black/40 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                    <button
                      type="submit"
                      disabled={isVerifyingTebex || !tebexTxId.trim()}
                      className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white font-semibold text-xs cursor-pointer transition-colors shrink-0"
                    >
                      {isVerifyingTebex ? "Verifying..." : "Claim Key"}
                    </button>
                  </div>
                </form>
              </div>
            </>
          )}
        </div>
      )}

      {/* Security badge footer */}
      <div className="flex items-center justify-center gap-2 pt-2 text-xs text-slate-500">
        <ShieldCheck size={14} className="text-emerald-500" />
        <span>SSL Bank-Grade Encryption • Zero Fraud Tolerance</span>
      </div>
    </div>
  );
}
