import { requireAuth } from "@/lib/auth/session";
import { Heart, ArrowRight } from "lucide-react";
import { getMainStoreUrl } from "@/lib/urls";

export default async function CustomerWishlistPage() {
  await requireAuth("/dashboard/wishlist");
  const storeUrl = getMainStoreUrl("/");

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Saved Wishlist</h1>
        <p className="text-xs text-slate-400 mt-1">
          Items bookmarked for future purchase or price drops.
        </p>
      </div>

      <div className="p-8 rounded-2xl bg-[#111118] border border-[#1e1e2e] text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">
          <Heart size={24} />
        </div>
        <h3 className="text-sm font-bold text-white">Your wishlist is empty</h3>
        <p className="text-xs text-slate-400 max-w-xs mx-auto">
          Explore subscriptions, game keys, and VPN passes on our main marketplace.
        </p>
        <a
          href={storeUrl}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950/40"
        >
          <span>Browse Marketplace</span>
          <ArrowRight size={13} />
        </a>
      </div>
    </div>
  );
}
