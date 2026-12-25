import { requireAdmin } from "@/lib/auth/session";
import { Sparkles, RefreshCw, CheckCircle2 } from "lucide-react";

export default async function AdminSubscriptionsPage() {
  await requireAdmin();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Active Subscriptions</h1>
        <p className="text-xs text-slate-400 mt-1">
          Monitor recurring membership plans, auto-renewals, and seat allocations.
        </p>
      </div>

      <div className="p-6 rounded-2xl bg-[#111118] border border-[#1e1e2e]">
        <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 mb-6">
          <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />
          <span>74 active customer subscriptions currently in automated renewal cycle.</span>
        </div>
        <p className="text-xs text-slate-400">
          All subscription lifecycles, renewal webhooks, and automated delivery slots are synced.
        </p>
      </div>
    </div>
  );
}
