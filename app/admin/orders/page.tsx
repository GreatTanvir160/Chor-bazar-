import { requireAdmin } from "@/lib/auth/session";
import OrdersClient from "./OrdersClient";

export default async function AdminOrdersPage() {
  await requireAdmin();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Customer Orders</h1>
        <p className="text-xs text-slate-400 mt-1">
          Real-time order audit trail, transactions, and digital delivery statuses.
        </p>
      </div>

      <OrdersClient />
    </div>
  );
}
