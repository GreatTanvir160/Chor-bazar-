import Link from "next/link";
import { ShieldAlert, ArrowLeft, Lock } from "lucide-react";
import { getMainStoreUrl, getAdminUrl } from "@/lib/urls";

export default function ForbiddenPage() {
  const storeUrl = getMainStoreUrl("/");
  const adminLoginUrl = getAdminUrl("/login");

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#08080c] text-white px-4 text-center relative overflow-hidden">
      {/* Red ambient warning aura */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-red-500/10 blur-[150px] rounded-full pointer-events-none" />

      <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center mb-6 text-red-400 shadow-xl shadow-red-950/40 relative z-10">
        <ShieldAlert size={36} />
      </div>

      <div className="relative z-10 max-w-md">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/25 text-red-400 text-xs font-semibold mb-3">
          <Lock size={12} />
          <span>Security Exception</span>
        </div>
        <h1 className="text-3xl font-extrabold mb-3 tracking-tight text-white">
          403 Admin Access Required
        </h1>
        <p className="text-sm text-slate-400 mb-8 leading-relaxed">
          You don&apos;t have permission to access this area. This portal requires verified administrator credentials.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href={storeUrl}
            className="w-full sm:w-auto py-2.5 px-5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-all flex items-center justify-center gap-2"
          >
            <ArrowLeft size={14} />
            <span>Return to Store</span>
          </a>
          <a
            href={adminLoginUrl}
            className="w-full sm:w-auto py-2.5 px-5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 text-white text-xs font-semibold transition-all shadow-lg shadow-emerald-950/40 flex items-center justify-center gap-2"
          >
            <span>Sign In as Admin</span>
          </a>
        </div>
      </div>
    </div>
  );
}
