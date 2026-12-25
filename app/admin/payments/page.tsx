import { requireAdmin } from "@/lib/auth/session";
import { CreditCard, ArrowUpRight, DollarSign } from "lucide-react";

export default async function AdminPaymentsPage() {
  await requireAdmin();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Payments & Ledger</h1>
        <p className="text-xs text-slate-400 mt-1">
          Payment processing records, gateways, customer balances, and crypto/card receipts.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[#111118] border border-[#1e1e2e]">
          <p className="text-xs text-slate-400 font-medium">Total Volume (30d)</p>
          <p className="text-2xl font-black text-white mt-1">৳12,480.50</p>
          <p className="text-[11px] text-emerald-400 mt-1">↗ +18.4% this month</p>
        </div>
        <div className="p-5 rounded-2xl bg-[#111118] border border-[#1e1e2e]">
          <p className="text-xs text-slate-400 font-medium">Pending Payouts</p>
          <p className="text-2xl font-black text-white mt-1">৳0.00</p>
          <p className="text-[11px] text-slate-400 mt-1">All accounts settled</p>
        </div>
        <div className="p-5 rounded-2xl bg-[#111118] border border-[#1e1e2e]">
          <p className="text-xs text-slate-400 font-medium">Dispute Rate</p>
          <p className="text-2xl font-black text-emerald-400 mt-1">0.00%</p>
          <p className="text-[11px] text-slate-400 mt-1">Zero chargebacks recorded</p>
        </div>
      </div>
    </div>
  );
}
