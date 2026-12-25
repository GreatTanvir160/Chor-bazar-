"use client";

import { useState, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Lock,
  Mail,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";
import DiscordButton from "@/app/components/DiscordButton";
import { useEffect } from "react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "";

  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isUnverified, setIsUnverified] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState("");
  const [resendStatus, setResendStatus] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    const err = searchParams.get("error");
    const paramEmail = searchParams.get("email");
    if (paramEmail) setEmail(paramEmail);

    if (err === "account_exists_link_required") {
      setErrorMessage(
        "An account with this email already exists. Please sign in with your password, then link your Discord account in Settings."
      );
    } else if (err === "discord_cancelled") {
      setErrorMessage("Discord sign in was cancelled.");
    } else if (err === "discord_not_configured") {
      setErrorMessage("Discord OAuth is not yet configured on the server.");
    } else if (err === "account_suspended") {
      setErrorMessage("Your account is currently suspended. Please contact support.");
    } else if (err) {
      setErrorMessage(`Authentication notice: ${decodeURIComponent(err)}`);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setIsUnverified(false);
    setResendStatus(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.unverified) {
          setIsUnverified(true);
          setUnverifiedEmail(data.email || email);
        }
        setErrorMessage(data.error || "Failed to log in.");
        setIsLoading(false);
        return;
      }

      // Successful login — redirect to the correct subdomain
      // Use window.location.href since redirectTo is a full cross-origin URL
      if (data.redirectTo) {
        window.location.href = data.redirectTo;
      } else {
        window.location.href = "/dashboard";
      }
    } catch {
      setErrorMessage("A network error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!unverifiedEmail) return;
    setIsResending(true);
    setResendStatus(null);

    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: unverifiedEmail }),
      });

      const data = await res.json();
      if (res.ok) {
        setResendStatus("A fresh verification link has been sent to your email.");
      } else {
        setResendStatus(data.error || "Failed to resend verification email.");
      }
    } catch {
      setResendStatus("Network error while requesting verification link.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-[#12121a]/95 border border-[#1e1e2e] rounded-2xl p-7 shadow-2xl backdrop-blur-xl relative z-10">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
          <Lock size={16} className="text-emerald-400" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white">Welcome Back</h1>
          <p className="text-xs text-slate-400">Sign in to manage your digital subscriptions</p>
        </div>
      </div>

      {errorMessage && (
        <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2">
          <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-400" />
          <div className="flex-1">
            <p>{errorMessage}</p>
            {isUnverified && (
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={isResending}
                className="mt-2 text-emerald-400 hover:text-emerald-300 underline font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw size={12} className={isResending ? "animate-spin" : ""} />
                <span>{isResending ? "Sending..." : "Resend Verification Email"}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {resendStatus && (
        <div className="mb-5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-start gap-2">
          <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
          <span>{resendStatus}</span>
        </div>
      )}

      {/* Discord OAuth Login */}
      <DiscordButton
        mode="login"
        returnTo={redirectTarget || undefined}
        className="w-full mb-5"
        size="md"
      />

      <div className="relative flex items-center justify-center mb-5">
        <div className="border-t border-white/10 w-full" />
        <span className="bg-[#111118] px-3 text-[11px] text-slate-500 uppercase font-semibold tracking-wider relative">
          Or continue with email
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address</label>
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

        {/* Password */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-medium text-slate-300">Password</label>
            <Link
              href="/forgot-password"
              className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-black/40 border border-[#1e1e2e] hover:border-white/20 focus:border-emerald-500 text-sm text-white placeholder-slate-500 focus:outline-none transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {/* Remember Me Checkbox */}
        <div className="flex items-center gap-2 pt-1">
          <input
            id="rememberMe"
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="rounded border-white/20 bg-black/40 text-emerald-500 focus:ring-emerald-500 cursor-pointer accent-emerald-500"
          />
          <label htmlFor="rememberMe" className="text-xs text-slate-400 cursor-pointer select-none">
            Keep me logged in
          </label>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-2 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white shadow-lg shadow-emerald-950/40 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {isLoading ? (
            <RefreshCw size={16} className="animate-spin" />
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-white/5 text-center text-xs text-slate-400">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors">
          Create Account
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-12 bg-[#0a0a0f] text-[#f0f0f5] relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[350px] bg-emerald-500/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-teal-500/5 blur-[100px] rounded-full pointer-events-none" />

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
        <p className="text-xs text-slate-400 max-w-xs">
          Sign in to access your digital keys, invoices, and subscriptions.
        </p>
      </div>

      <Suspense fallback={<div className="text-slate-400 text-sm">Loading...</div>}>
        <LoginForm />
      </Suspense>

      {/* Security Footer Note */}
      <div className="mt-6 flex items-center gap-2 text-[11px] text-slate-500">
        <ShieldCheck size={14} className="text-emerald-500" />
        <span>Bank-grade 256-bit encryption &bull; Single-tenant sessions</span>
      </div>
    </div>
  );
}
