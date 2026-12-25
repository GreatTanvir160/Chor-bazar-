import { requireAuth } from "@/lib/auth/session";
import { CreditCard, Wallet } from "lucide-react";

export default async function CustomerPaymentsPage() {
  const user = await requireAuth("/dashboard/payments");

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Payments & Balance</h1>
        <p className="text-xs text-slate-400 mt-1">
          Stored payment methods, wallet credits, and billing receipts.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-6 rounded-2xl bg-[#111118] border border-[#1e1e2e]">
          <div className="flex items-center gap-3 text-slate-400 text-xs mb-2">
            <Wallet size={16} className="text-emerald-400" />
            <span>Store Credit Balance</span>
          </div>
          <p className="text-3xl font-black text-emerald-400">৳{user.balance.toFixed(2)}</p>
          <p className="text-xs text-slate-500 mt-2">
            Store credits apply automatically at checkout for instant discounts.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-[#111118] border border-[#1e1e2e] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 text-slate-400 text-xs mb-2">
              <CreditCard size={16} className="text-emerald-400" />
              <span>Billing Methods</span>
            </div>
            <p className="text-sm font-semibold text-white">Cryptocurrency & Cards</p>
            <p className="text-xs text-slate-500 mt-1">
              Encrypted and processed on-demand per purchase.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
