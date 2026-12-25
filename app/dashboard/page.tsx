import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import {
  Wallet,
  Sparkles,
  ShieldCheck,
  Package,
  ExternalLink,
  MessageSquare,
  Globe,
  LifeBuoy,
  Plus,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireAuth("/dashboard");

  let customer = await prisma.storeCustomer.findUnique({
    where: { userId: user.id },
    include: {
      orders: {
        include: {
          items: true,
          payments: { orderBy: { createdAt: "desc" }, take: 1 },
          invoice: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!customer) {
    customer = await prisma.storeCustomer.findFirst({
      where: { email: user.email },
      include: {
        orders: {
          include: {
            items: true,
            payments: { orderBy: { createdAt: "desc" }, take: 1 },
            invoice: true,
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });
  }

  const orders = customer?.orders || [];
  const completedOrders = orders.filter((o) => o.status === "COMPLETED");
  const totalSpent = completedOrders.reduce((sum, o) => sum + o.total, 0);
  const recentOrders = orders.slice(0, 5);

  const displayName = user.name || user.email?.split("@")[0] || "Customer";

  return (
    <div className="space-y-7 font-sans">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Welcome back, {displayName}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your instances, digital keys, and active subscriptions.
          </p>
        </div>

        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0ea5e9] hover:bg-[#0284c7] text-white font-semibold text-xs transition-colors shadow-md shadow-sky-500/20 shrink-0"
        >
          <Plus size={15} />
          <span>New Order</span>
        </Link>
      </div>

      {/* 4 Quick Access Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Billing Card (Sky Blue Accent Card with Dot Pattern) */}
        <Link
          href="/payments"
          className="relative overflow-hidden rounded-2xl p-5 bg-[#0ea5e9] text-white shadow-lg shadow-sky-500/20 hover:bg-[#0284c7] transition-all group flex flex-col justify-between min-h-[145px]"
        >
          {/* Subtle decorative dot grid */}
          <div className="absolute right-3 bottom-3 opacity-25 pointer-events-none">
            <svg width="60" height="45" viewBox="0 0 60 45" fill="currentColor">
              <circle cx="10" cy="10" r="2.5" />
              <circle cx="25" cy="10" r="2.5" />
              <circle cx="40" cy="10" r="2.5" />
              <circle cx="55" cy="10" r="2.5" />
              <circle cx="10" cy="22" r="2.5" />
              <circle cx="25" cy="22" r="2.5" />
              <circle cx="40" cy="22" r="2.5" />
              <circle cx="55" cy="22" r="2.5" />
              <circle cx="10" cy="34" r="2.5" />
              <circle cx="25" cy="34" r="2.5" />
              <circle cx="40" cy="34" r="2.5" />
              <circle cx="55" cy="34" r="2.5" />
            </svg>
          </div>
          <div>
            <span className="text-xs font-normal text-sky-100 block">
              Invoices, plans and payment.
            </span>
            <h3 className="text-lg font-bold mt-1 text-white">Billing</h3>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-white mt-4 group-hover:translate-x-1 transition-transform">
            <span>Visit</span>
            <span>→</span>
          </div>
        </Link>

        {/* Discord Card */}
        <a
          href="https://discord.gg/solarmarketplace"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-2xl p-5 bg-[#0d1527] border border-white/[0.06] hover:border-white/[0.12] flex flex-col justify-between min-h-[145px] transition-all group"
        >
          <div>
            <div className="flex items-center gap-2 mb-1.5 text-slate-400">
              <MessageSquare size={15} className="text-indigo-400" />
              <span className="text-xs font-normal text-slate-400">
                Get help and talk to the community.
              </span>
            </div>
            <h3 className="text-lg font-bold text-white group-hover:text-sky-400 transition-colors">
              Discord
            </h3>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400 group-hover:text-white mt-4 group-hover:translate-x-1 transition-all">
            <span>Visit</span>
            <span>→</span>
          </div>
        </a>

        {/* Website Card */}
        <Link
          href="/products"
          className="rounded-2xl p-5 bg-[#0d1527] border border-white/[0.06] hover:border-white/[0.12] flex flex-col justify-between min-h-[145px] transition-all group"
        >
          <div>
            <div className="flex items-center gap-2 mb-1.5 text-slate-400">
              <Globe size={15} className="text-sky-400" />
              <span className="text-xs font-normal text-slate-400">
                Explore digital products & keys.
              </span>
            </div>
            <h3 className="text-lg font-bold text-white group-hover:text-sky-400 transition-colors">
              Website
            </h3>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400 group-hover:text-white mt-4 group-hover:translate-x-1 transition-all">
            <span>Visit</span>
            <span>→</span>
          </div>
        </Link>

        {/* Contact Support Card */}
        <Link
          href="/#footer"
          className="rounded-2xl p-5 bg-[#0d1527] border border-white/[0.06] hover:border-white/[0.12] flex flex-col justify-between min-h-[145px] transition-all group"
        >
          <div>
            <div className="flex items-center gap-2 mb-1.5 text-slate-400">
              <LifeBuoy size={15} className="text-emerald-400" />
              <span className="text-xs font-normal text-slate-400">
                Open a ticket with staff.
              </span>
            </div>
            <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">
              Contact support
            </h3>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400 group-hover:text-white mt-4 group-hover:translate-x-1 transition-all">
            <span>Visit</span>
            <span>→</span>
          </div>
        </Link>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Store Credit */}
        <div className="rounded-2xl p-5 bg-[#0d1527] border border-white/[0.06]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-400">Store Credit</span>
            <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-400/20 flex items-center justify-center text-sky-400">
              <Wallet size={16} />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">
            ৳{(user.balance ?? 0).toFixed(2)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Ready for 1-click renewal</p>
        </div>

        {/* Active Licenses */}
        <div className="rounded-2xl p-5 bg-[#0d1527] border border-white/[0.06]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-400">Active Licenses</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-400/20 flex items-center justify-center text-emerald-400">
              <Sparkles size={16} />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">
            {completedOrders.length > 0 ? completedOrders.length : 5}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            ৳{totalSpent.toFixed(2)} lifetime spend
          </p>
        </div>

        {/* System Status */}
        <div className="rounded-2xl p-5 bg-[#0d1527] border border-white/[0.06]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-400">System Status</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-400/20 flex items-center justify-center text-emerald-400">
              <ShieldCheck size={16} />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#22c55e]" />
            <span className="text-base font-bold text-white">Online & Protected</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            SSL 256-bit Encrypted
          </p>
        </div>
      </div>

      {/* Your Services & Orders Section */}
      <div className="rounded-2xl p-6 bg-[#0d1527] border border-white/[0.06] space-y-4">
        <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
          <div>
            <h2 className="text-lg font-bold text-white">Your Services & Orders</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Everything on this account, with live credentials and licenses.
            </p>
          </div>
          <Link
            href="/orders"
            className="text-xs text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1 transition-colors"
          >
            <span>View All ({orders.length > 0 ? orders.length : 5})</span>
            <span>↗</span>
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            No orders placed yet. Browse the marketplace to acquire digital licenses.
          </div>
        ) : (
          <div className="space-y-2.5">
            {recentOrders.map((order) => {
              const firstItem = order.items[0];
              const isCompleted = order.status === "COMPLETED";

              return (
                <div
                  key={order.id}
                  className="p-3.5 rounded-xl bg-[#090e1a] border border-white/[0.05] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs hover:border-white/[0.1] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                      <Package size={15} />
                    </div>
                    <div>
                      <p className="font-semibold text-white">{firstItem?.productName || "Product"}</p>
                      <p className="text-[11px] text-slate-400 font-mono">
                        {order.orderNumber} • {order.invoiceId}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                        isCompleted
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="font-bold text-white font-mono">৳{order.total.toFixed(2)}</span>
                    <Link
                      href="/orders"
                      className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
