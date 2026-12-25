"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  KeyRound,
  Mail,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || "Failed to process request. Please try again.");
        setIsLoading(false);
        return;
      }

      setSubmitted(true);
    } catch {
      setErrorMessage("A network error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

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

      <div className="w-full max-w-md bg-[#12121a]/95 border border-[#1e1e2e] rounded-2xl p-7 shadow-2xl backdrop-blur-xl relative z-10">
        {submitted ? (
          <div className="text-center py-4 animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-5 text-emerald-400">
              <CheckCircle2 size={36} />
            </div>

            <h2 className="text-xl font-bold text-white mb-2">Instructions Sent</h2>
            <p className="text-sm text-slate-400 mb-6 leading-relaxed">
              If an account exists with <span className="text-white font-semibold">{email}</span>, you will receive password reset instructions shortly.
            </p>

            <Link
              href="/login"
              className="block w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-semibold text-xs transition-all shadow-lg shadow-emerald-950/40"
            >
              Return to Sign In
            </Link>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                <KeyRound size={16} className="text-emerald-400" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">Reset Password</h1>
                <p className="text-xs text-slate-400">Enter your email to receive recovery instructions</p>
              </div>
            </div>

            {errorMessage && (
              <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2">
                <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-400" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Registered Email</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/40 border border-[#1e1e2e] hover:border-white/20 focus:border-emerald-500 text-sm text-white placeholder-slate-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white shadow-lg shadow-emerald-950/40 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <>
                    <span>Send Reset Instructions</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-white/5 text-center text-xs text-slate-400">
              Remember your password?{" "}
              <Link href="/login" className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors">
                Sign In
              </Link>
            </div>
          </>
        )}
      </div>

      <div className="mt-6 flex items-center gap-2 text-[11px] text-slate-500">
        <ShieldCheck size={14} className="text-emerald-500" />
        <span>Anti-enumeration enabled &bull; Single-use reset tokens</span>
      </div>
    </div>
  );
}
