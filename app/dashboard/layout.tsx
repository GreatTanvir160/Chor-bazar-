import { requireAuth } from "@/lib/auth/session";
import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard,
  Package,
  Sparkles,
  CreditCard,
  Ticket,
  Wallet,
  ExternalLink,
  User,
  Settings,
  Terminal,
  ShieldCheck,
} from "lucide-react";
import LogoutButton from "./LogoutButton";
import { getMainStoreUrl } from "@/lib/urls";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAuth("/dashboard");
  const storeUrl = getMainStoreUrl("/");
  const displayName = user.name || user.email?.split("@")[0] || "Customer";
  const userInitial = (displayName.charAt(0) || "U").toUpperCase();

  return (
    <div className="min-h-screen bg-[#080c14] text-slate-200 flex flex-col md:flex-row font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-[#0a0f1d] border-b md:border-b-0 md:border-r border-white/[0.06] flex flex-col justify-between shrink-0 z-30">
        <div>
          {/* Brand header */}
          <div className="p-5 border-b border-white/[0.06] flex items-center justify-between">
            <a href={storeUrl} className="flex items-center gap-3 group">
              <div className="w-8 h-8 rounded-lg overflow-hidden bg-black/40 border border-emerald-500/30 flex items-center justify-center p-0.5 shrink-0 shadow-sm shadow-emerald-500/20">
                <Image
                  src="/logo.png"
                  alt="Solar Logo"
                  width={32}
                  height={32}
                  className="w-full h-full object-contain"
                  priority
                />
              </div>
              <div>
                <span className="font-bold text-base text-white tracking-wide block">
                  SOLAR<span className="text-emerald-400">.</span>
                </span>
                <span className="block text-[9.5px] text-sky-400 font-semibold tracking-wider uppercase">
                  CLIENT PORTAL
                </span>
              </div>
            </a>
          </div>

          {/* User Profile Mini Banner */}
          <div className="p-3.5 mx-3.5 my-3.5 rounded-xl bg-[#0e1626] border border-white/[0.06] shadow-sm">
            <div className="flex items-center gap-3">
              <div className="relative w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 font-bold text-xs shrink-0">
                {userInitial}
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-[#0e1626]" />
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold text-white truncate">{displayName}</p>
                <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
              </div>
            </div>
            <div className="mt-2.5 pt-2 border-t border-white/[0.05] flex items-center justify-between text-xs">
              <span className="text-slate-400 flex items-center gap-1.5 text-[11px]">
                <Wallet size={12} className="text-sky-400" />
                Store Credit
              </span>
              <span className="font-bold text-sky-400 font-mono">৳{(user.balance ?? 0).toFixed(2)}</span>
            </div>
          </div>

          {/* Active Dashboard Button */}
          <div className="px-3 pb-2">
            <Link
              href="/dashboard"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold bg-[#0ea5e9] text-white shadow-md shadow-sky-500/25 transition-all"
            >
              <LayoutDashboard size={15} />
              <span>Dashboard</span>
            </Link>
          </div>

          {/* Navigation Items */}
          <nav className="px-3 space-y-4 pt-1">
            {/* Group: ACCOUNT */}
            <div>
              <div className="px-3 mb-1.5 text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                <span>Account</span>
              </div>
              <div className="space-y-0.5">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/[0.04] transition-colors"
                >
                  <ShieldCheck size={14} className="text-sky-400" />
                  <span>Overview</span>
                </Link>
                <Link
                  href="/orders"
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/[0.04] transition-colors"
                >
                  <Package size={14} className="text-sky-400" />
                  <span>Orders & Keys</span>
                </Link>
                <Link
                  href="/dashboard/settings"
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/[0.04] transition-colors"
                >
                  <User size={14} className="text-sky-400" />
                  <span>Account</span>
                </Link>
                <Link
                  href="/dashboard/settings"
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/[0.04] transition-colors"
                >
                  <Terminal size={14} className="text-sky-400" />
                  <span>SSH Keys</span>
                </Link>
                <Link
                  href="/dashboard/settings"
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/[0.04] transition-colors"
                >
                  <Settings size={14} className="text-sky-400" />
                  <span>Settings</span>
                </Link>
              </div>
            </div>

            {/* Group: BILLING & LICENSES */}
            <div>
              <div className="px-3 mb-1.5 text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                <span>Billing & Licenses</span>
              </div>
              <div className="space-y-0.5">
                <Link
                  href="/payments"
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/[0.04] transition-colors"
                >
                  <CreditCard size={14} className="text-sky-400" />
                  <span>Payments</span>
                </Link>
                <Link
                  href="/subscriptions"
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/[0.04] transition-colors"
                >
                  <Sparkles size={14} className="text-sky-400" />
                  <span>Subscriptions</span>
                </Link>
                <Link
                  href="/coupons"
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/[0.04] transition-colors"
                >
                  <Ticket size={14} className="text-sky-400" />
                  <span>Coupons</span>
                </Link>
              </div>
            </div>

            {/* Return to store */}
            <div className="pt-2">
              <a
                href={storeUrl}
                className="flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-white/[0.04] transition-colors"
              >
                <span>Storefront</span>
                <ExternalLink size={12} className="text-slate-500" />
              </a>
            </div>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-white/[0.06]">
          <LogoutButton redirectTo={storeUrl} />
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-5 sm:p-8 lg:p-10">{children}</main>
    </div>
  );
}
