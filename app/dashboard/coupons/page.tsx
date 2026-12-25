import { requireAuth } from "@/lib/auth/session";
import { Ticket } from "lucide-react";

export default async function CustomerCouponsPage() {
  await requireAuth("/dashboard/coupons");

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Active Coupons</h1>
        <p className="text-xs text-slate-400 mt-1">
          Discount codes available for checkout redemption.
        </p>
      </div>

      <div className="p-6 rounded-2xl bg-[#111118] border border-[#1e1e2e]">
        <div className="p-4 rounded-xl bg-black/40 border border-emerald-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Ticket size={18} />
            </div>
            <div>
              <span className="font-mono font-bold text-sm text-emerald-400">WELCOME10</span>
              <p className="text-xs text-slate-400">10% discount on your first digital subscription purchase</p>
            </div>
          </div>
          <span className="text-xs text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
            Available
          </span>
        </div>
      </div>
    </div>
  );
}
