"use client";

import { useState, Suspense } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          rememberMe,
          requiredRole: "ADMIN",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || "Invalid administrator credentials.");
        setIsLoading(false);
        return;
      }

      // Successful admin login
      router.push(redirectTarget);
      router.refresh();
    } catch {
      setErrorMessage("Network connection error. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-[#111118]/95 border border-emerald-500/20 rounded-2xl p-8 shadow-2xl shadow-emerald-950/30 backdrop-blur-2xl relative z-10">
      {/* Admin Icon & Title */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-md shadow-emerald-500/10">
          <ShieldAlert size={20} />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight">Admin Login</h1>
          <p className="text-xs text-slate-400">Restricted administrator access only</p>
        </div>
      </div>

      {errorMessage && (
        <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2.5">
          <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-400" />
          <p className="flex-1 leading-relaxed">{errorMessage}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Admin Email Address
          </label>
          <div className="relative">
            <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="hasibranhan2122@gmail.com"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/50 border border-[#1e1e2e] hover:border-emerald-500/40 focus:border-emerald-500 text-sm text-white placeholder-slate-600 focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Admin Password
          </label>
          <div className="relative">
            <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-black/50 border border-[#1e1e2e] hover:border-emerald-500/40 focus:border-emerald-500 text-sm text-white placeholder-slate-600 focus:outline-none transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {/* Remember Me */}
        <div className="flex items-center gap-2 pt-1">
          <input
            id="rememberMe"
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="rounded border-white/20 bg-black/40 text-emerald-500 focus:ring-emerald-500 cursor-pointer accent-emerald-500"
          />
          <label htmlFor="rememberMe" className="text-xs text-slate-400 cursor-pointer select-none">
            Remember me
          </label>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-2 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white shadow-lg shadow-emerald-950/50 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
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

      {/* Security notice (No public registration) */}
      <div className="mt-6 pt-5 border-t border-white/5 text-center">
        <p className="text-[11px] text-slate-500">
          This system is restricted to authorized personnel. All access attempts are logged and monitored.
        </p>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-12 bg-[#08080c] text-[#f0f0f5] relative overflow-hidden">
      {/* Dark Emerald Aura Background */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[360px] bg-emerald-500/10 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-teal-500/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Brand Header */}
      <div className="flex flex-col items-center mb-8 z-10 text-center">
        <div className="inline-flex items-center gap-3 mb-3">
          <div className="relative w-11 h-11 rounded-xl overflow-hidden shadow-lg shadow-emerald-500/20 bg-black/40 border border-emerald-500/30 flex items-center justify-center">
            <Image
              src="/logo.png"
              alt="CHOR BAZARplace"
              width={40}
              height={40}
              priority
              className="object-contain"
            />
          </div>
          <span className="font-black text-2xl tracking-tight text-white">
            Solar<span className="text-emerald-400">.</span>
          </span>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
          <ShieldCheck size={12} />
          <span>Internal Admin Console</span>
        </div>
      </div>

      <Suspense fallback={<div className="text-slate-400 text-sm">Loading admin portal...</div>}>
        <AdminLoginForm />
      </Suspense>

      <div className="mt-6 flex items-center gap-2 text-[11px] text-slate-600">
        <Lock size={12} />
        <span>Hardware-backed cryptographic sessions &bull; End-to-end encrypted</span>
      </div>
    </div>
  );
}
