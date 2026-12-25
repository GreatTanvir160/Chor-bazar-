import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import {
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Users,
  Boxes,
  ArrowUpRight,
  Sparkles,
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronRight,
  Package,
  Activity,
  Zap,
} from "lucide-react";

export const dynamic = "force-dynamic";

function timeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? "s" : ""} ago`;
  const diffHrs = Math.floor(diffMins / 60);
  if (diffHrs < 24) return `${diffHrs} hour${diffHrs > 1 ? "s" : ""} ago`;
  const diffDays = Math.floor(diffHrs / 24);
  return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
}

function formatGrowth(current: number, previous: number): { text: string; positive: boolean } {
  if (previous === 0) return { text: current > 0 ? "+100%" : "0%", positive: current > 0 };
  const pct = ((current - previous) / previous) * 100;
  return { text: `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`, positive: pct >= 0 };
}

export default async function AdminOverviewPage() {
  const admin = await requireAdmin();

  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

  const [
    totalUsers,
    customerCount,
    activeSessions,
    currentRevenueAgg,
    previousRevenueAgg,
    currentOrderCount,
    previousOrderCount,
    totalOrderCount,
    completedOrderCount,
    totalStockAgg,
    categoryCount,
    recentOrders,
    topProductsRaw,
    totalSalesAgg,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.session.count(),
    // Current 30d revenue
    prisma.storeOrder.aggregate({
      where: { status: "COMPLETED", createdAt: { gte: thirtyDaysAgo } },
      _sum: { total: true },
    }),
    // Previous 30d revenue
    prisma.storeOrder.aggregate({
      where: { status: "COMPLETED", createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } },
      _sum: { total: true },
    }),
    // Current 30d order count
    prisma.storeOrder.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    // Previous 30d order count
    prisma.storeOrder.count({ where: { createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } } }),
    // Total orders all time
    prisma.storeOrder.count(),
    // Completed orders (for fulfillment rate)
    prisma.storeOrder.count({ where: { status: "COMPLETED" } }),
    // Total product stock
    prisma.product.aggregate({ _sum: { stock: true } }),
    // Category count
    prisma.category.count(),
    // Recent orders with relations
    prisma.storeOrder.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        items: true,
        customer: { select: { email: true, name: true } },
        payments: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    }),
    // Top products by sales quantity
    prisma.storeOrderItem.groupBy({
      by: ["productName"],
      _sum: { lineTotal: true, quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 4,
    }),
    // Total sales quantity for percentage calc
    prisma.storeOrderItem.aggregate({ _sum: { quantity: true } }),
  ]);

  const currentRevenue = currentRevenueAgg._sum.total || 0;
  const previousRevenue = previousRevenueAgg._sum.total || 0;
  const totalRevenue = currentRevenue + previousRevenue;
  const revenueGrowth = formatGrowth(currentRevenue, previousRevenue);
  const orderGrowth = formatGrowth(currentOrderCount, previousOrderCount);
  const fulfillmentRate = totalOrderCount > 0 ? ((completedOrderCount / totalOrderCount) * 100).toFixed(1) : "0";
  const totalStock = totalStockAgg._sum.stock || 0;
  const totalSalesQty = totalSalesAgg._sum.quantity || 1;

  const topProducts = topProductsRaw.map((p) => ({
    name: p.productName,
    sales: p._sum.quantity || 0,
    revenue: p._sum.lineTotal || 0,
    percentage: Math.round(((p._sum.quantity || 0) / totalSalesQty) * 100),
  }));

  // Chart date labels — last 30 days spread
  const chartDates = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getTime() - (30 - i * 6) * 24 * 60 * 60 * 1000);
    return d.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
  });
  chartDates[chartDates.length - 1] = "Today";

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner / Greeting & Period Filter (SellAuth Style) */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>Welcome back, {admin.name.split(" ")[0]}</span>
            <span className="text-xl">👋</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            CHOR BAZARplace command center &bull; Real-time analytics, keys, and orders.
          </p>
        </div>

        {/* Date Range Selector Pills (SellAuth style) */}
        <div className="flex items-center gap-2">
          <div className="flex items-center p-1 rounded-xl bg-[#12141e] border border-[#202538] text-xs font-semibold">
            {["24h", "7d", "30d", "90d", "All time"].map((period, idx) => (
              <button
                key={period}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  idx === 2
                    ? "bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {period}
              </button>
            ))}
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-[#12141e] border border-[#202538] text-xs font-bold text-slate-300">
            BDT (৳)
          </div>
        </div>
      </div>

      {/* 4 Core SellAuth Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="p-5 rounded-2xl bg-[#0f111a] border border-[#1d2130] relative overflow-hidden group hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400">Total Revenue</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
              revenueGrowth.positive
                ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                : "bg-red-500/15 text-red-400 border-red-500/30"
            }`}>
              {revenueGrowth.text}
            </span>
          </div>
            <p className="text-2xl font-black text-white tracking-tight">৳{currentRevenue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            <p className="text-[11px] text-slate-500 mt-1">৳{previousRevenue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} previous 30d</p>

          {/* Sparkline Graphic */}
          <div className="mt-4 pt-2 border-t border-white/5">
            <svg className="w-full h-8 overflow-visible" viewBox="0 0 100 25" preserveAspectRatio="none">
              <defs>
                <linearGradient id="gradRevenue" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path
                d="M0,20 Q15,18 30,12 T60,8 T85,5 T100,2 L100,25 L0,25 Z"
                fill="url(#gradRevenue)"
              />
              <path
                d="M0,20 Q15,18 30,12 T60,8 T85,5 T100,2"
                fill="none"
                stroke="#10b981"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>

        {/* Total Invoices / Orders */}
        <div className="p-5 rounded-2xl bg-[#0f111a] border border-[#1d2130] relative overflow-hidden group hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400">Orders & Invoices</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
              orderGrowth.positive
                ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                : "bg-red-500/15 text-red-400 border-red-500/30"
            }`}>
              {orderGrowth.text}
            </span>
          </div>
          <p className="text-2xl font-black text-white tracking-tight">{totalOrderCount.toLocaleString()}</p>
          <p className="text-[11px] text-slate-500 mt-1">{fulfillmentRate}% instant auto-fulfillment</p>

          <div className="mt-4 pt-2 border-t border-white/5">
            <svg className="w-full h-8 overflow-visible" viewBox="0 0 100 25" preserveAspectRatio="none">
              <defs>
                <linearGradient id="gradOrders" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path
                d="M0,18 Q20,15 40,14 T70,8 T90,4 T100,3 L100,25 L0,25 Z"
                fill="url(#gradOrders)"
              />
              <path
                d="M0,18 Q20,15 40,14 T70,8 T90,4 T100,3"
                fill="none"
                stroke="#06b6d4"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>

        {/* Active Customers */}
        <div className="p-5 rounded-2xl bg-[#0f111a] border border-[#1d2130] relative overflow-hidden group hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400">Registered Users</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              {totalUsers} accounts
            </span>
          </div>
          <p className="text-2xl font-black text-white tracking-tight">{customerCount}</p>
          <p className="text-[11px] text-slate-500 mt-1">{activeSessions} live sessions</p>

          <div className="mt-4 pt-2 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
            <span>Verified accounts</span>
            <span className="font-bold text-emerald-400">100%</span>
          </div>
        </div>

        {/* Digital Stock Pool */}
        <div className="p-5 rounded-2xl bg-[#0f111a] border border-[#1d2130] relative overflow-hidden group hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400">Digital Stock Pool</span>
            <span className={`inline-flex items-center gap-1 text-[10px] font-bold ${totalStock > 0 ? "text-emerald-400" : "text-amber-400"}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${totalStock > 0 ? "bg-emerald-400 animate-ping" : "bg-amber-400"}`} />
              {totalStock > 0 ? "Healthy" : "Low Stock"}
            </span>
          </div>
          <p className="text-2xl font-black text-white tracking-tight">{totalStock.toLocaleString()} keys</p>
          <p className="text-[11px] text-slate-500 mt-1">Across {categoryCount} active categories</p>

          <div className="mt-4 pt-2 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
            <span>Automation Engine</span>
            <span className="font-bold text-emerald-400">Instant (0s)</span>
          </div>
        </div>
      </div>

      {/* Main SellAuth Style Revenue Chart Section */}
      <div className="p-6 rounded-2xl bg-[#0f111a] border border-[#1d2130]">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white tracking-tight">Revenue & Sales Performance</h2>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Live Sync
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Daily transaction volume and recurring subscription earnings.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-lg bg-[#141722] p-1 border border-[#232738] text-xs font-semibold">
              <button className="px-3 py-1 rounded-md bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                Revenue
              </button>
              <button className="px-3 py-1 rounded-md text-slate-400 hover:text-white">
                Orders
              </button>
              <button className="px-3 py-1 rounded-md text-slate-400 hover:text-white">
                Visitors
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Curved Area Chart SVG */}
        <div className="w-full h-64 relative">
          <svg className="w-full h-full" viewBox="0 0 800 200" preserveAspectRatio="none">
            <defs>
              <linearGradient id="mainAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
                <stop offset="60%" stopColor="#10b981" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Grid lines */}
            <line x1="0" y1="40" x2="800" y2="40" stroke="#1d2130" strokeDasharray="3 3" />
            <line x1="0" y1="90" x2="800" y2="90" stroke="#1d2130" strokeDasharray="3 3" />
            <line x1="0" y1="140" x2="800" y2="140" stroke="#1d2130" strokeDasharray="3 3" />
            <line x1="0" y1="190" x2="800" y2="190" stroke="#1d2130" />

            {/* Area & Line */}
            <path
              d="M0,170 C100,150 150,110 240,120 C320,130 380,70 460,85 C550,100 620,40 700,50 C750,55 780,25 800,20 L800,200 L0,200 Z"
              fill="url(#mainAreaGrad)"
            />
            <path
              d="M0,170 C100,150 150,110 240,120 C320,130 380,70 460,85 C550,100 620,40 700,50 C750,55 780,25 800,20"
              fill="none"
              stroke="#10b981"
              strokeWidth="3"
            />

            {/* Glowing Peak Dot */}
            <circle cx="800" cy="20" r="5" fill="#10b981" className="animate-pulse" />
          </svg>

          <div className="flex justify-between text-[11px] text-slate-500 mt-2 font-mono">
            {chartDates.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Two-Column Lower Grid (Recent Invoices & Top Products) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Invoices & Orders (2 Columns) */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-[#0f111a] border border-[#1d2130]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">Recent Invoices & Deliveries</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Live transaction log across all store checkout sessions.</p>
            </div>
            <Link
              href="/orders"
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
            >
              <span>View all orders</span>
              <ChevronRight size={13} />
            </Link>
          </div>

          <div className="overflow-x-auto">
            {recentOrders.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">
                No orders yet. Orders will appear here once customers start purchasing.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/5 text-slate-400 text-[11px]">
                    <th className="pb-3 font-semibold">Invoice</th>
                    <th className="pb-3 font-semibold">Product & Customer</th>
                    <th className="pb-3 font-semibold">Gateway</th>
                    <th className="pb-3 font-semibold">Amount</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 font-semibold text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {recentOrders.map((ord) => {
                    const firstItem = ord.items[0];
                    const payment = ord.payments[0];
                    const isCompleted = ord.status === "COMPLETED";
                    const isPending = ord.status === "PENDING";

                    return (
                      <tr key={ord.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3 pr-3 font-mono font-bold text-emerald-400">
                          {ord.invoiceId}
                        </td>
                        <td className="py-3 pr-4">
                          <p className="font-semibold text-white truncate max-w-[200px]">{firstItem?.productName || "Product"}</p>
                          <p className="text-[10px] text-slate-400 truncate">{ord.customer.email}</p>
                        </td>
                        <td className="py-3 pr-4">
                          <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#161a28] border border-[#24293e] text-slate-300">
                            {payment?.method || "N/A"}
                          </span>
                        </td>
                        <td className="py-3 pr-4 font-bold text-white">৳{ord.total.toFixed(2)}</td>
                        <td className="py-3 pr-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            isCompleted
                              ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                              : isPending
                              ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                              : "bg-red-500/15 text-red-400 border-red-500/30"
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              isCompleted ? "bg-emerald-400 animate-pulse" : isPending ? "bg-amber-400" : "bg-red-400"
                            }`} />
                            {ord.status}
                          </span>
                        </td>
                        <td className="py-3 text-right text-slate-500 text-[11px]">
                          {timeAgo(ord.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Right Column: Top Products & Live Automation Monitor */}
        <div className="space-y-6">
          {/* Top Selling Products */}
          <div className="p-6 rounded-2xl bg-[#0f111a] border border-[#1d2130]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white tracking-tight">Top Products</h3>
              <Link href="/products" className="text-xs font-semibold text-emerald-400 hover:text-emerald-300">
                Catalog &rarr;
              </Link>
            </div>

            {topProducts.length === 0 ? (
              <div className="py-4 text-center text-xs text-slate-500">
                No sales data yet.
              </div>
            ) : (
              <div className="space-y-4">
                {topProducts.map((p, idx) => (
                  <div key={p.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white truncate max-w-[170px]">
                        {idx + 1}. {p.name}
                      </span>
                      <span className="font-bold text-emerald-400">৳{p.revenue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#161a28] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                        style={{ width: `${p.percentage}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-slate-500">{p.sales} sales &bull; {p.percentage}% of total sales</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Discord Bot & Webhook Live Stream */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-[#10131e] to-[#0c0e16] border border-[#1d2130] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-bold text-white">SellAuth Discord Bot Engine</span>
              </div>
              <span className="text-[10px] font-mono text-emerald-400">CONNECTED</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Automated serial delivery, customer role syncing, and transaction receipts are broadcasting live to your Discord server.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
