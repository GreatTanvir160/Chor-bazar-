import { requireAdmin } from "@/lib/auth/session";
import { Ticket, Plus } from "lucide-react";

export default async function AdminCouponsPage() {
  await requireAdmin();

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Coupons & Promotions</h1>
          <p className="text-xs text-slate-400 mt-1">
            Create discount vouchers, affiliate codes, and promotional campaigns.
          </p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950/40">
          <Plus size={15} />
          <span>New Coupon</span>
        </button>
      </div>

      <div className="p-6 rounded-2xl bg-[#111118] border border-[#1e1e2e]">
        <div className="flex items-center justify-between py-3 border-b border-white/5 text-xs">
          <div>
            <span className="font-mono font-bold text-emerald-400">SOLAR10</span>
            <p className="text-slate-400 text-[11px]">10% off storewide &bull; Used 142 times</p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            Active
          </span>
        </div>
      </div>
    </div>
  );
}
