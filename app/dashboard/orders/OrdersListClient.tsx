"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Package,
  Copy,
  Check,
  Eye,
  EyeOff,
  ExternalLink,
  Clock,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  User,
  Lock,
  Search,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export interface SerializedOrderItem {
  id: string;
  productId: string;
  productName: string;
  variantName: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  deliverables: any;
}

export interface SerializedOrder {
  id: string;
  orderNumber: string;
  invoiceId: string;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "CANCELLED" | "REFUNDED";
  subtotal: number;
  discount: number;
  tax: number;
  fees: number;
  total: number;
  currency: string;
  createdAt: string;
  invoiceAccessToken: string | null;
  paymentMethod: string | null;
  items: SerializedOrderItem[];
}

interface OrdersListClientProps {
  orders: SerializedOrder[];
  customerEmail: string;
  customerName: string;
  customerXp: number;
  customerLevel: number;
}

/**
 * Parses raw deliverable string into structured account or key data
 */
function parseDeliverable(raw: string) {
  const trimmed = raw.trim();
  // Check if string contains standard combo delimiter "user:pass" or "email:password"
  // Avoid matching single URLs like "http://..."
  if (
    trimmed.includes(":") &&
    !trimmed.startsWith("http://") &&
    !trimmed.startsWith("https://")
  ) {
    const colonIndex = trimmed.indexOf(":");
    const userPart = trimmed.substring(0, colonIndex).trim();
    const passPart = trimmed.substring(colonIndex + 1).trim();
    if (userPart && passPart) {
      return {
        type: "account" as const,
        username: userPart,
        password: passPart,
        raw: trimmed,
      };
    }
  }

  return {
    type: "key" as const,
    key: trimmed,
    raw: trimmed,
  };
}

function CredentialItemView({
  deliverable,
  index,
}: {
  deliverable: string;
  index: number;
}) {
  const parsed = parseDeliverable(deliverable);
  const [showPassword, setShowPassword] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(label);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  if (parsed.type === "account") {
    return (
      <div className="p-3.5 rounded-xl bg-black/50 border border-emerald-500/20 space-y-2.5">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
            <KeyRound size={13} />
            Account Credentials {index > 0 ? `#${index + 1}` : ""}
          </span>
          <button
            onClick={() => handleCopy(parsed.raw, `combo-${index}`)}
            className="text-[11px] font-mono text-slate-400 hover:text-emerald-400 flex items-center gap-1 transition-colors"
            title="Copy Full Login:Password Combo"
          >
            {copiedKey === `combo-${index}` ? (
              <Check size={12} className="text-emerald-400" />
            ) : (
              <Copy size={12} />
            )}
            <span>{copiedKey === `combo-${index}` ? "Copied Combo!" : "Copy Combo"}</span>
          </button>
        </div>

        {/* Username / Email Row */}
        <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white/5 border border-white/5 text-xs font-mono">
          <div className="flex items-center gap-2 overflow-hidden">
            <User size={13} className="text-slate-500 shrink-0" />
            <span className="text-slate-400 text-[11px] shrink-0">Login:</span>
            <span className="text-white truncate select-all">{parsed.username}</span>
          </div>
          <button
            onClick={() => handleCopy(parsed.username, `user-${index}`)}
            className="p-1.5 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-colors shrink-0"
            title="Copy Username / Email"
          >
            {copiedKey === `user-${index}` ? (
              <Check size={13} className="text-emerald-400" />
            ) : (
              <Copy size={13} />
            )}
          </button>
        </div>

        {/* Password Row */}
        <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white/5 border border-white/5 text-xs font-mono">
          <div className="flex items-center gap-2 overflow-hidden">
            <Lock size={13} className="text-slate-500 shrink-0" />
            <span className="text-slate-400 text-[11px] shrink-0">Password:</span>
            <span className="text-emerald-300 truncate select-all">
              {showPassword ? parsed.password : "••••••••••••"}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => setShowPassword(!showPassword)}
              className="p-1.5 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
              title={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={13} /> : <Eye size={13} />}
            </button>
            <button
              onClick={() => handleCopy(parsed.password, `pass-${index}`)}
              className="p-1.5 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
              title="Copy Password"
            >
              {copiedKey === `pass-${index}` ? (
                <Check size={13} className="text-emerald-400" />
              ) : (
                <Copy size={13} />
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Key or license string
  return (
    <div className="p-3 rounded-xl bg-black/50 border border-emerald-500/20 flex items-center justify-between gap-2 text-xs font-mono">
      <div className="flex items-center gap-2 overflow-hidden">
        <KeyRound size={13} className="text-emerald-400 shrink-0" />
        <span className="text-slate-400 text-[11px] shrink-0">Key:</span>
        <span className="text-emerald-300 font-semibold truncate select-all">
          {parsed.key}
        </span>
      </div>
      <button
        onClick={() => handleCopy(parsed.key, `key-${index}`)}
        className="px-2 py-1 rounded-md bg-white/5 hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-400 flex items-center gap-1 transition-colors text-[11px] shrink-0"
      >
        {copiedKey === `key-${index}` ? (
          <>
            <Check size={12} className="text-emerald-400" />
            <span>Copied!</span>
          </>
        ) : (
          <>
            <Copy size={12} />
            <span>Copy Key</span>
          </>
        )}
      </button>
    </div>
  );
}

export default function OrdersListClient({
  orders,
  customerEmail,
  customerName,
  customerXp,
  customerLevel,
}: OrdersListClientProps) {
  const [filter, setFilter] = useState<"ALL" | "COMPLETED" | "PENDING">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredOrders = orders.filter((order) => {
    if (filter === "COMPLETED" && order.status !== "COMPLETED") return false;
    if (filter === "PENDING" && order.status !== "PENDING" && order.status !== "PROCESSING") return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchesNumber = order.orderNumber.toLowerCase().includes(q);
      const matchesInvoice = order.invoiceId.toLowerCase().includes(q);
      const matchesItem = order.items.some((it) =>
        it.productName.toLowerCase().includes(q)
      );
      return matchesNumber || matchesInvoice || matchesItem;
    }
    return true;
  });

  const completedCount = orders.filter((o) => o.status === "COMPLETED").length;
  const pendingCount = orders.filter((o) => o.status === "PENDING" || o.status === "PROCESSING").length;
  const totalSpent = orders
    .filter((o) => o.status === "COMPLETED")
    .reduce((acc, o) => acc + o.total, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header with Title and User Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>Orders & License Keys</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
              Level {customerLevel} • {customerXp} XP
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Access your delivered account details, passwords, instant activation keys, and invoices.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950/40 transition-colors shrink-0"
        >
          <span>Browse Marketplace</span>
          <ArrowUpRight size={14} />
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[#111118] border border-[#1e1e2e]">
          <span className="text-[11px] text-slate-400 block mb-1">Total Purchases</span>
          <p className="text-xl font-bold text-white">{orders.length}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#111118] border border-[#1e1e2e]">
          <span className="text-[11px] text-slate-400 block mb-1">Completed Deliveries</span>
          <p className="text-xl font-bold text-emerald-400">{completedCount}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#111118] border border-[#1e1e2e]">
          <span className="text-[11px] text-slate-400 block mb-1">Pending Processing</span>
          <p className="text-xl font-bold text-amber-400">{pendingCount}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#111118] border border-[#1e1e2e]">
          <span className="text-[11px] text-slate-400 block mb-1">Total Lifetime Spent</span>
          <p className="text-xl font-bold text-white">৳{totalSpent.toFixed(2)}</p>
        </div>
      </div>

      {/* Controls Bar: Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#111118] border border-[#1e1e2e] self-start">
          <button
            onClick={() => setFilter("ALL")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              filter === "ALL"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            All Orders ({orders.length})
          </button>
          <button
            onClick={() => setFilter("COMPLETED")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              filter === "COMPLETED"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Completed ({completedCount})
          </button>
          <button
            onClick={() => setFilter("PENDING")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              filter === "PENDING"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Pending ({pendingCount})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by order or product..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-[#111118] border border-[#1e1e2e] text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50"
          />
        </div>
      </div>

      {/* Empty State */}
      {filteredOrders.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#111118] border border-[#1e1e2e] text-center max-w-xl mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4 text-slate-400">
            <Package size={28} />
          </div>
          <h2 className="text-base font-bold text-white mb-2">No Matching Orders</h2>
          <p className="text-xs text-slate-400 mb-6">
            {searchQuery
              ? `No orders found matching "${searchQuery}".`
              : "When you purchase subscriptions, accounts, or keys, they will appear here with copyable logins and activation codes."}
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 py-2.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
          >
            <span>Explore Marketplace</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>
      ) : (
        /* Orders List */
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const isCompleted = order.status === "COMPLETED";
            const isPending = order.status === "PENDING" || order.status === "PROCESSING";

            return (
              <div
                key={order.id}
                className="rounded-2xl bg-[#111118] border border-[#1e1e2e] overflow-hidden hover:border-emerald-500/30 transition-all duration-200"
              >
                {/* Order Top Banner */}
                <div className="p-4 sm:p-5 border-b border-white/5 flex flex-wrap items-center justify-between gap-3 bg-white/[0.02]">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase tracking-wider">
                        Order Number
                      </span>
                      <span className="font-mono font-semibold text-white">
                        {order.orderNumber}
                      </span>
                    </div>

                    <div className="h-6 w-px bg-white/10 hidden sm:block" />

                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase tracking-wider">
                        Date Placed
                      </span>
                      <span className="text-slate-300">
                        {new Intl.DateTimeFormat("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          hour: "numeric",
                          minute: "numeric",
                        }).format(new Date(order.createdAt))}
                      </span>
                    </div>

                    <div className="h-6 w-px bg-white/10 hidden sm:block" />

                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase tracking-wider">
                        Invoice
                      </span>
                      <span className="font-mono text-emerald-400 font-medium">
                        {order.invoiceId}
                      </span>
                    </div>
                  </div>

                  {/* Status Badges & Invoice Button */}
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                        isCompleted
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : isPending
                          ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                          : "bg-red-500/10 text-red-400 border-red-500/20"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 size={13} />
                      ) : (
                        <Clock size={13} />
                      )}
                      <span>{order.status}</span>
                    </span>

                    {order.invoiceAccessToken && (
                      <Link
                        href={`/invoice/${order.invoiceAccessToken}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 transition-colors"
                      >
                        <span>Receipt</span>
                        <ExternalLink size={12} className="text-slate-400" />
                      </Link>
                    )}
                  </div>
                </div>

                {/* Items & Deliverables Section */}
                <div className="p-5 space-y-4">
                  {order.items.map((item) => {
                    const deliverables = Array.isArray(item.deliverables)
                      ? (item.deliverables as string[])
                      : item.deliverables && typeof item.deliverables === "string"
                      ? [item.deliverables]
                      : [];

                    return (
                      <div
                        key={item.id}
                        className="p-4 rounded-xl bg-black/30 border border-white/5 space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                              <Package size={18} />
                            </div>
                            <div>
                              <h4 className="text-sm font-semibold text-white">
                                {item.productName}
                              </h4>
                              {item.variantName && (
                                <span className="text-xs text-slate-400">
                                  Variant: {item.variantName}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="text-right sm:text-right">
                            <span className="text-xs text-slate-400 block">
                              Qty: {item.quantity} × ৳{item.unitPrice.toFixed(2)}
                            </span>
                            <span className="text-sm font-bold text-white font-mono">
                              ৳{item.lineTotal.toFixed(2)}
                            </span>
                          </div>
                        </div>

                        {/* Account Details / Password / Keys Deliverables Box */}
                        {deliverables.length > 0 ? (
                          <div className="pt-2 border-t border-white/5 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                                <Sparkles size={13} />
                                Delivered Account Credentials / License Keys
                              </span>
                              <span className="text-[10px] text-slate-500">
                                Instant copy ready
                              </span>
                            </div>

                            <div className="space-y-2">
                              {deliverables.map((deliv, idx) => (
                                <CredentialItemView
                                  key={idx}
                                  deliverable={deliv}
                                  index={idx}
                                />
                              ))}
                            </div>
                          </div>
                        ) : isCompleted ? (
                          <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-800/30 text-xs text-emerald-300 flex items-center gap-2">
                            <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
                            <span>
                              Order delivered to registered email <strong>{customerEmail}</strong>. If manual provision is required, open a ticket via Discord.
                            </span>
                          </div>
                        ) : (
                          <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-800/30 text-xs text-amber-300 flex items-center gap-2">
                            <Clock size={16} className="text-amber-400 shrink-0" />
                            <span>
                              Payment is being verified. Account credentials and license keys will appear here automatically upon confirmation.
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Order Footer Total */}
                <div className="px-5 py-3.5 bg-black/40 border-t border-white/5 flex items-center justify-between text-xs">
                  <span className="text-slate-400">
                    Paid via <span className="text-slate-200 capitalize font-medium">{order.paymentMethod || "Online"}</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Grand Total:</span>
                    <span className="text-base font-extrabold text-emerald-400 font-mono">
                      ৳{order.total.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
