import { requireAdmin } from "@/lib/auth/session";
import { LifeBuoy, CheckCircle2, MessageCircle } from "lucide-react";

export default async function AdminSupportPage() {
  await requireAdmin();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Support Desk</h1>
        <p className="text-xs text-slate-400 mt-1">
          Live chat enquiries, ticket resolution queues, and Discord bot integration.
        </p>
      </div>

      <div className="p-6 rounded-2xl bg-[#111118] border border-[#1e1e2e]">
        <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 mb-4">
          <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
          <span>No unresolved priority tickets in queue. Average response time: 4 minutes.</span>
        </div>
      </div>
    </div>
  );
}
