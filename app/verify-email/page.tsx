"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  RefreshCw,
  Mail,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Verifying your email address...");
  const [resendEmail, setResendEmail] = useState("");
  const [resendStatus, setResendStatus] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("No verification token found. Please check your email link or request a new one.");
      return;
    }

    const verifyToken = async () => {
      try {
        const res = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });

        const data = await res.json();

        if (res.ok) {
          setStatus("success");
          setMessage(data.message || "Email verified successfully!");
        } else {
          setStatus("error");
          setMessage(data.error || "Verification link is invalid or expired.");
        }
      } catch {
        setStatus("error");
        setMessage("A network error occurred while verifying your email. Please try again.");
      }
    };

    verifyToken();
  }, [token]);

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resendEmail) return;
    setIsResending(true);
    setResendStatus(null);

    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resendEmail }),
      });

      const data = await res.json();
      if (res.ok) {
        setResendStatus("A new verification link has been sent to your email.");
      } else {
        setResendStatus(data.error || "Failed to resend verification link.");
      }
    } catch {
      setResendStatus("Network error. Please try again.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-[#12121a]/95 border border-[#1e1e2e] rounded-2xl p-8 shadow-2xl backdrop-blur-xl relative z-10 text-center">
      {status === "loading" && (
        <div className="py-6">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-5 text-emerald-400">
            <RefreshCw size={32} className="animate-spin" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Verifying Your Account</h2>
          <p className="text-sm text-slate-400">{message}</p>
        </div>
      )}

      {status === "success" && (
        <div className="py-4 animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-5 text-emerald-400">
            <CheckCircle2 size={36} />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Email Verified!</h2>
          <p className="text-sm text-slate-400 mb-6 leading-relaxed">{message}</p>

          <Link
            href="/login"
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-semibold text-sm transition-all shadow-lg shadow-emerald-950/40 flex items-center justify-center gap-2"
          >
            <span>Proceed to Sign In</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      )}

      {status === "error" && (
        <div className="py-4 animate-fade-in text-left">
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center mx-auto mb-5 text-red-400">
            <XCircle size={36} />
          </div>
          <h2 className="text-xl font-bold text-white mb-2 text-center">Verification Failed</h2>
          <p className="text-sm text-slate-400 mb-6 text-center">{message}</p>

          <div className="bg-black/40 border border-[#1e1e2e] rounded-xl p-4 mb-5">
            <h3 className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
              <Mail size={14} className="text-emerald-400" />
              <span>Resend Verification Link</span>
            </h3>

            {resendStatus && (
              <p className="text-xs text-emerald-400 mb-3">{resendStatus}</p>
            )}

            <form onSubmit={handleResend} className="space-y-3">
              <input
                type="email"
                required
                value={resendEmail}
                onChange={(e) => setResendEmail(e.target.value)}
                placeholder="Enter your registered email"
                className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={isResending}
                className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <RefreshCw size={13} className={isResending ? "animate-spin" : ""} />
                <span>{isResending ? "Sending..." : "Send New Link"}</span>
              </button>
            </form>
          </div>

          <div className="text-center">
            <Link href="/login" className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold">
              &larr; Back to Sign In
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-12 bg-[#0a0a0f] text-[#f0f0f5] relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[350px] bg-emerald-500/10 blur-[130px] rounded-full pointer-events-none" />

      {/* Brand Header */}
      <div className="flex flex-col items-center mb-8 z-10 text-center">
        <Link href="/" className="inline-flex items-center gap-3 group mb-3">
          <div className="relative w-10 h-10 rounded-xl overflow-hidden shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-300">
            <Image
              src="/logo.png"
              alt="CHOR BAZARplace"
              width={40}
              height={40}
              priority
              className="object-contain"
            />
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-white group-hover:text-emerald-400 transition-colors">
            Solar<span className="text-emerald-400">.</span>
          </span>
        </Link>
      </div>

      <Suspense fallback={<div className="text-slate-400 text-sm">Validating verification request...</div>}>
        <VerifyEmailContent />
      </Suspense>

      <div className="mt-6 flex items-center gap-2 text-[11px] text-slate-500">
        <ShieldCheck size={14} className="text-emerald-500" />
        <span>Bank-grade 256-bit encryption &bull; Solar Verification Network</span>
      </div>
    </div>
  );
}
