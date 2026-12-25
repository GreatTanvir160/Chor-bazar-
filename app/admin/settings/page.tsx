import { requireAdmin } from "@/lib/auth/session";
import { Settings, ShieldCheck, Database, Key } from "lucide-react";

export default async function AdminSettingsPage() {
  const admin = await requireAdmin();

  return (
    <div className="max-w-3xl space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Platform Settings</h1>
        <p className="text-xs text-slate-400 mt-1">
          System configuration, database connections, and security credentials.
        </p>
      </div>

      <div className="p-7 rounded-2xl bg-[#111118] border border-[#1e1e2e] space-y-6">
        <div>
          <h3 className="text-sm font-bold text-white mb-1">Administrator Profile</h3>
          <p className="text-xs text-slate-400">Signed in as {admin.name} ({admin.email})</p>
        </div>

        <div className="pt-4 border-t border-white/5">
          <h3 className="text-sm font-bold text-white mb-2">Subdomain Routing Configuration</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-black/40 border border-white/5">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Main Store</span>
              <span className="text-emerald-400 font-mono font-semibold">solarnodebd.com</span>
            </div>
            <div className="p-3 rounded-xl bg-black/40 border border-white/5">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Customer Hub</span>
              <span className="text-emerald-400 font-mono font-semibold">account.solarnodebd.com</span>
            </div>
            <div className="p-3 rounded-xl bg-black/40 border border-white/5">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Admin Console</span>
              <span className="text-emerald-400 font-mono font-semibold">dash.solarnodebd.com</span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs">
          <span className="text-slate-400">Database Synchronization</span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Supabase PostgreSQL Active
          </span>
        </div>
      </div>
    </div>
  );
}
