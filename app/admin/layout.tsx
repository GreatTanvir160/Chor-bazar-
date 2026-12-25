import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard,
  BarChart3,
  Package,
  PackagePlus,
  Layers,
  Boxes,
  ShoppingCart,
  Receipt,
  Sparkles,
  CreditCard,
  Users,
  Ticket,
  Star,
  LifeBuoy,
  MessageSquare,
  ShieldAlert,
  Settings,
  ExternalLink,
  Search,
  Bell,
  Plus,
  ChevronDown,
  ShieldCheck,
  CheckCircle2,
  Wallet,
} from "lucide-react";
import LogoutButton from "../dashboard/LogoutButton";
import { getMainStoreUrl, getAdminUrl } from "@/lib/urls";

export const dynamic = "force-dynamic";

const NAV_GROUPS = [
  {
    title: "OVERVIEW",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { name: "Analytics", href: "/analytics", icon: BarChart3 },
    ],
  },
  {
    title: "COMMERCE & PRODUCTS",
    items: [
      { name: "Products", href: "/products", icon: Package },
      { name: "Add Product", href: "/products/new/edit", icon: PackagePlus },
      { name: "Categories", href: "/categories", icon: Layers },
      { name: "Stock & Serials", href: "/stock", icon: Boxes },
    ],
  },
  {
    title: "SALES & TRANSACTIONS",
    items: [
      { name: "Orders & Invoices", href: "/orders", icon: ShoppingCart },
      { name: "Subscriptions", href: "/subscriptions", icon: Sparkles },
      { name: "Payments & Ledger", href: "/payments", icon: CreditCard },
    ],
  },
  {
    title: "ENGAGEMENT & CRM",
    items: [
      { name: "Customers", href: "/customers", icon: Users },
      { name: "Coupons & Discounts", href: "/coupons", icon: Ticket },
      { name: "Customer Reviews", href: "/reviews", icon: Star },
      { name: "Support Desk", href: "/support", icon: LifeBuoy },
      { name: "Discord Embeds (V2)", href: "/admin/embed-builder", icon: MessageSquare },
    ],
  },
  {
    title: "CONFIGURATION",
    items: [
      { name: "Settings & API", href: "/settings", icon: Settings },
    ],
  },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const adminUser = await requireAdmin();
  const storeUrl = getMainStoreUrl("/");
  const adminLoginUrl = getAdminUrl("/login");

  const revenueAgg = await prisma.storeOrder.aggregate({
    where: { status: "COMPLETED" },
    _sum: { total: true },
  });
  const storeBalance = revenueAgg._sum.total || 0;

  return (
    <div className="min-h-screen bg-[#090a0f] text-[#ededed] flex">
      {/* SellAuth Style Dark Sidebar */}
      <aside className="w-64 bg-[#0e1017] border-r border-[#1a1d28] flex flex-col justify-between shrink-0 hidden md:flex h-screen sticky top-0">
        <div className="flex flex-col h-full overflow-hidden">
          {/* Shop Switcher & Storefront Header */}
          <div className="p-4 border-b border-[#1a1d28]">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#141722] border border-[#232738] hover:border-emerald-500/40 transition-all cursor-pointer group">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="relative w-8 h-8 rounded-lg overflow-hidden bg-black/60 border border-emerald-500/40 flex items-center justify-center shrink-0">
                  <Image
                    src="/logo.png"
                    alt="Solar Logo"
                    width={28}
                    height={28}
                    className="object-contain"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#141722]" />
                </div>
                <div className="overflow-hidden text-left">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-xs text-white truncate group-hover:text-emerald-400 transition-colors">
                      CHOR BAZARplace
                    </span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Live &bull; Verified
                  </span>
                </div>
              </div>
              <ChevronDown size={14} className="text-slate-500 group-hover:text-slate-300 transition-colors shrink-0" />
            </div>

            {/* Visit Store Button */}
            <a
              href={storeUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2.5 w-full flex items-center justify-between px-3 py-1.5 rounded-lg bg-white/[0.03] hover:bg-emerald-500/10 border border-white/5 hover:border-emerald-500/30 text-[11px] font-medium text-slate-400 hover:text-emerald-300 transition-all"
            >
              <span className="flex items-center gap-2">
                <ExternalLink size={12} className="text-emerald-400" />
                <span>Visit Storefront</span>
              </span>
              <span className="text-[10px] font-mono text-slate-500">solarnodebd.com ↗</span>
            </a>
          </div>

          {/* Navigation Sections */}
          <nav className="p-3 space-y-4 overflow-y-auto flex-1 custom-scrollbar">
            {NAV_GROUPS.map((group) => (
              <div key={group.title}>
                <p className="px-3 text-[10px] font-bold tracking-wider text-slate-500 uppercase mb-1">
                  {group.title}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/[0.05] transition-all group"
                      >
                        <Icon
                          size={15}
                          className="text-slate-400 group-hover:text-emerald-400 transition-colors shrink-0"
                        />
                        <span className="truncate">{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Balance Widget (SellAuth style) */}
          <div className="p-3 mx-3 mb-2 rounded-xl bg-gradient-to-br from-[#121520] to-[#0c0e14] border border-[#1e2333] shrink-0">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-400 flex items-center gap-1 text-[11px]">
                <Wallet size={12} className="text-emerald-400" />
                Store Balance
              </span>
              <span className="text-[10px] font-bold text-emerald-400">Available</span>
            </div>
              <p className="text-lg font-black text-white tracking-tight">৳{storeBalance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[10px]">
              <span className="text-slate-500">Auto-payout: Daily</span>
              <Link href="/payments" className="text-emerald-400 hover:text-emerald-300 font-semibold">
                Ledger &rarr;
              </Link>
            </div>
          </div>
        </div>

        {/* User Footer */}
        <div className="p-3 border-t border-[#1a1d28] shrink-0">
          <div className="flex items-center gap-2.5 p-2 rounded-xl bg-[#131520] border border-[#202538] mb-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold text-xs shrink-0">
              {adminUser.name.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden flex-1">
              <p className="text-xs font-semibold text-white truncate">{adminUser.name}</p>
              <p className="text-[10px] text-slate-400 truncate">{adminUser.email}</p>
            </div>
          </div>
          <LogoutButton redirectTo={adminLoginUrl} />
        </div>
      </aside>

      {/* Main Content & Top Bar */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* SellAuth Topbar */}
        <header className="h-16 px-6 bg-[#0c0d14]/90 backdrop-blur-xl border-b border-[#1a1d28] flex items-center justify-between shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-4 flex-1 max-w-lg">
            <div className="relative w-full">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search orders, invoices, products, customers... (Ctrl + K)"
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#141722] border border-[#232738] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick Action Button */}
            <Link
              href="/products/new"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs font-bold shadow-md shadow-emerald-950/40 transition-all cursor-pointer"
            >
              <Plus size={14} />
              <span>Create Listing</span>
            </Link>

            {/* Notifications */}
            <button
              className="relative p-2 rounded-xl bg-[#141722] border border-[#232738] text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Notifications"
            >
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </button>

            {/* Store Status Indicator */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-400">
              <CheckCircle2 size={13} />
              <span>Instant Delivery Engine: Online</span>
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
