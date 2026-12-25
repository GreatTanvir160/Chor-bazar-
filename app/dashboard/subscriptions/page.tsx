import { requireAuth } from "@/lib/auth/session";
import Link from "next/link";
import { Sparkles, ArrowUpRight } from "lucide-react";

export default async function SubscriptionsPage() {
  await requireAuth("/dashboard/subscriptions");

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Active Subscriptions</h1>
        <p className="text-xs text-slate-400 mt-1">
          Monitor your recurring subscriptions and membership statuses.
        </p>
      </div>

      <div className="p-12 rounded-2xl bg-[#111118] border border-[#1e1e2e] text-center max-w-xl mx-auto">
        <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4 text-slate-400">
          <Sparkles size={28} />
        </div>
        <h2 className="text-base font-bold text-white mb-2">No Active Subscriptions</h2>
        <p className="text-xs text-slate-400 mb-6">
          You currently don&apos;t have any recurring subscription renewals.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 py-2.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
        >
          <span>Explore Subscriptions</span>
          <ArrowUpRight size={14} />
        </Link>
      </div>
    </div>
  );
}
