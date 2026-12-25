import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import {
  Boxes,
  Plus,
  KeyRound,
  Zap,
  UserCheck,
  Package,
  Pencil,
} from "lucide-react";

interface ProductDetailsJson {
  deliveryType?: "auto" | "manual";
  stockKeys?: string[];
  [key: string]: unknown;
}

export default async function AdminStockPage() {
  await requireAdmin();

  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      category: { select: { name: true, color: true } },
    },
  });

  const autoProducts = products.filter((p) => {
    const d = (p.details as ProductDetailsJson) || {};
    return d.deliveryType !== "manual";
  });

  const manualProducts = products.filter((p) => {
    const d = (p.details as ProductDetailsJson) || {};
    return d.deliveryType === "manual";
  });

  const totalAutoStock = autoProducts.reduce((sum, p) => sum + (p.stock || 0), 0);
  const totalManualStock = manualProducts.reduce((sum, p) => sum + (p.stock || 0), 0);

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Boxes className="text-emerald-500" size={26} />
            Stock & Inventory Pools
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage automated digital key pools, manual fulfillment queues, and stock levels.
          </p>
        </div>
        <Link
          href="/admin/products/new/edit"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs font-semibold shadow-lg shadow-emerald-950/40 transition-all active:scale-95 w-fit"
        >
          <Plus size={15} />
          <span>Add New Product & Stock</span>
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[#11111a] border border-[#1e1e2e] space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Catalog Listings</span>
            <Package size={16} className="text-slate-500" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">{products.length}</div>
          <p className="text-[11px] text-slate-500">Active products in catalog</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#11111a] border border-emerald-500/30 space-y-1.5 shadow-lg shadow-emerald-950/20">
          <div className="flex items-center justify-between text-xs text-emerald-300">
            <span className="flex items-center gap-1.5 font-semibold">
              <Zap size={14} className="text-emerald-400" />
              Auto Delivery (Instant)
            </span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {autoProducts.length} Items
            </span>
          </div>
          <div className="text-2xl font-bold text-emerald-400 font-mono">{totalAutoStock}</div>
          <p className="text-[11px] text-slate-400">Total automated serial keys ready for dispatch</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#11111a] border border-blue-500/30 space-y-1.5 shadow-lg shadow-blue-950/20">
          <div className="flex items-center justify-between text-xs text-blue-300">
            <span className="flex items-center gap-1.5 font-semibold">
              <UserCheck size={14} className="text-blue-400" />
              Manual Delivery
            </span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
              {manualProducts.length} Items
            </span>
          </div>
          <div className="text-2xl font-bold text-blue-400 font-mono">{totalManualStock}</div>
          <p className="text-[11px] text-slate-400">Inventory units allocated for manual orders</p>
        </div>
      </div>

      {/* Notice Banner */}
      <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300">
        <KeyRound size={16} className="shrink-0 text-emerald-400" />
        <span>
          Instant delivery engine is <strong>Active</strong>. Products configured with <strong>Auto Delivery</strong> automatically dispense digital keys/credentials on checkout. Products configured with <strong>Manual Delivery</strong> are queued for manual dispatch.
        </span>
      </div>

      {/* Products Stock Inventory Table */}
      <div className="rounded-2xl bg-[#0f0f17] border border-[#1e1e2e] overflow-hidden">
        <div className="p-4 border-b border-[#1e1e2e] flex items-center justify-between bg-[#14141f]">
          <h2 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Boxes size={14} className="text-emerald-400" />
            Stock & Delivery Mode Inventory
          </h2>
          <span className="text-[11px] text-slate-400">
            Click edit on any product to update stock keys or change delivery type
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#1e1e2e] bg-[#12121c] text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-4 py-3.5">Delivery Mode</th>
                <th className="px-4 py-3.5">Stock Level</th>
                <th className="px-4 py-3.5">Key Pool Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1b1b28]">
              {products.map((p) => {
                const d = (p.details as ProductDetailsJson) || {};
                const isManual = d.deliveryType === "manual";
                const keysCount = Array.isArray(d.stockKeys) ? d.stockKeys.length : 0;

                return (
                  <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#1a1a28] border border-white/5 overflow-hidden flex items-center justify-center shrink-0">
                          {p.image ? (
                            <img src={p.image} alt={p.title} className="w-full h-full object-cover" />
                          ) : (
                            <Package size={16} className="text-slate-500" />
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-white">{p.title}</div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            ${p.price.toFixed(2)} {p.category ? `• ${p.category.name}` : ""}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      {isManual ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-500/15 text-blue-300 border border-blue-500/30">
                          <UserCheck size={12} />
                          Manual Delivery
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          <Zap size={12} />
                          Auto Delivery
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold font-mono ${
                          p.stock > 0
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                            : "bg-red-500/15 text-red-400 border border-red-500/30"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            p.stock > 0 ? "bg-emerald-400" : "bg-red-400"
                          }`}
                        />
                        {p.stock > 0 ? `${p.stock} available` : "Out of stock"}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      {isManual ? (
                        <span className="text-slate-500 text-[11px]">N/A (Fulfillment by admin)</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <KeyRound size={13} className="text-emerald-400 shrink-0" />
                          <span className="text-white font-mono text-[11px]">
                            {keysCount > 0 ? `${keysCount} keys ready` : `${p.stock} units queued`}
                          </span>
                        </div>
                      )}
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/admin/products/${p.id}/edit`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-xs font-semibold border border-white/10 transition-colors"
                      >
                        <Pencil size={12} />
                        <span>Edit Stock / Mode</span>
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
