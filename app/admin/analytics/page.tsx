import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { BarChart3, TrendingUp, Users, ShoppingBag } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  await requireAdmin();

  const [
    totalCustomers,
    totalCompletedOrders,
    avgOrderAgg,
    customersWithOrders,
  ] = await Promise.all([
    prisma.storeCustomer.count(),
    prisma.storeOrder.count({ where: { status: "COMPLETED" } }),
    prisma.storeOrder.aggregate({
      where: { status: "COMPLETED" },
      _avg: { total: true },
    }),
    // Get all customers who have at least 1 completed order, with their order count
    prisma.storeOrder.groupBy({
      by: ["customerId"],
      where: { status: "COMPLETED" },
      _count: { id: true },
    }),
  ]);

  const avgOrderValue = avgOrderAgg._avg.total || 0;
  const customersWithAtLeastOneOrder = customersWithOrders.length;
  const customersWithMultipleOrders = customersWithOrders.filter(
    (c) => c._count.id >= 2
  ).length;

  const conversionRate =
    totalCustomers > 0
      ? ((customersWithAtLeastOneOrder / totalCustomers) * 100).toFixed(2)
      : "0.00";

  const repeatBuyerRate =
    customersWithAtLeastOneOrder > 0
      ? (
          (customersWithMultipleOrders / customersWithAtLeastOneOrder) *
          100
        ).toFixed(1)
      : "0.0";

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Marketplace Analytics</h1>
        <p className="text-xs text-slate-400 mt-1">
          Store traffic, conversion funnels, popular items, and revenue growth.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#111118] border border-[#1e1e2e]">
          <p className="text-xs text-slate-400 font-medium">Total Customers</p>
          <p className="text-2xl font-black text-white mt-1">{totalCustomers.toLocaleString()}</p>
          <p className="text-[11px] text-emerald-400 mt-1">{customersWithAtLeastOneOrder} have purchased</p>
        </div>
        <div className="p-5 rounded-2xl bg-[#111118] border border-[#1e1e2e]">
          <p className="text-xs text-slate-400 font-medium">Conversion Rate</p>
          <p className="text-2xl font-black text-emerald-400 mt-1">{conversionRate}%</p>
          <p className="text-[11px] text-slate-400 mt-1">Customers → Buyers</p>
        </div>
        <div className="p-5 rounded-2xl bg-[#111118] border border-[#1e1e2e]">
          <p className="text-xs text-slate-400 font-medium">Avg. Order Value</p>
          <p className="text-2xl font-black text-white mt-1">৳{avgOrderValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          <p className="text-[11px] text-emerald-400 mt-1">{totalCompletedOrders} completed orders</p>
        </div>
        <div className="p-5 rounded-2xl bg-[#111118] border border-[#1e1e2e]">
          <p className="text-xs text-slate-400 font-medium">Repeat Buyers</p>
          <p className="text-2xl font-black text-white mt-1">{repeatBuyerRate}%</p>
          <p className="text-[11px] text-emerald-400 mt-1">{customersWithMultipleOrders} returning customers</p>
        </div>
      </div>
    </div>
  );
}

