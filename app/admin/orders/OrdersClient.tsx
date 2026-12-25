"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, Clock, Eye, Search, XCircle } from "lucide-react";

type Status = "PENDING" | "PROCESSING" | "COMPLETED" | "CANCELLED" | "REFUNDED";
interface OrderItem { id: string; productName: string; quantity: number; unitPrice: number; lineTotal: number; }
interface Payment { method: string; transactionId: string | null; amount: number; status: string; createdAt: string; provider?: string | null; providerPaymentId?: string | null; expectedAmountLtc?: number | null; receivedAmountLtc?: number | null; confirmations?: number; paymentAddress?: string | null; }
interface Order { id: string; orderNumber: string; invoiceId: string; status: Status; subtotal: number; discount: number; tax: number; fees: number; total: number; currency: string; createdAt: string; updatedAt: string; customer: { id: string; name: string; email: string }; items: OrderItem[]; payments: Payment[]; invoice: { invoiceId: string } | null; statusHistory?: Array<{ previous: Status | null; next: Status; changedBy: string; createdAt: string }>; }

const statuses: Status[] = ["PENDING", "PROCESSING", "COMPLETED", "CANCELLED", "REFUNDED"];
const statusStyle: Record<Status, string> = { PENDING: "bg-amber-500/15 text-amber-400 border-amber-500/30", PROCESSING: "bg-blue-500/15 text-blue-300 border-blue-500/30", COMPLETED: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30", CANCELLED: "bg-slate-500/15 text-slate-300 border-slate-500/30", REFUNDED: "bg-purple-500/15 text-purple-300 border-purple-500/30" };

export default function OrdersClient() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selected, setSelected] = useState<Order | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadOrders() {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), pageSize: "20", sort });
    if (search.trim()) params.set("search", search.trim());
    if (status !== "ALL") params.set("status", status);
    const response = await fetch(`/api/admin/orders?${params}`);
    const data = await response.json();
    if (!response.ok) setError(data.error || "Unable to load orders");
    else { setOrders(data.orders); setPages(data.pagination.pages || 1); setError(""); }
    setLoading(false);
  }

  useEffect(() => { const timer = setTimeout(() => void loadOrders(), 0); return () => clearTimeout(timer); }, [page, status, sort]);
  useEffect(() => { const timer = setTimeout(() => { setPage(1); void loadOrders(); }, 300); return () => clearTimeout(timer); }, [search]);

  async function updateStatus(order: Order, next: Status) {
    const response = await fetch(`/api/admin/orders/${order.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: next }) });
    const data = await response.json();
    if (!response.ok) { setError(data.error || "Unable to update order"); return; }
    await loadOrders();
    if (selected?.id === order.id) setSelected({ ...selected, status: next, updatedAt: new Date().toISOString() });
  }

  async function openOrder(order: Order) {
    const response = await fetch(`/api/admin/orders/${order.id}`);
    const data = await response.json();
    if (response.ok) setSelected(data.order);
  }

  return <>
    <div className="flex flex-col gap-3 rounded-2xl border border-[#1e1e2e] bg-[#111118] p-4 md:flex-row md:items-center">
      <div className="relative flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search order, invoice, customer, transaction..." className="w-full rounded-xl border border-[#232338] bg-[#14141e] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none" /></div>
      <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="rounded-xl border border-[#232338] bg-[#14141e] px-3 py-2 text-xs text-white focus:outline-none"><option value="ALL">All statuses</option>{statuses.map((value) => <option key={value}>{value}</option>)}</select>
      <select value={sort} onChange={(event) => setSort(event.target.value)} className="rounded-xl border border-[#232338] bg-[#14141e] px-3 py-2 text-xs text-white focus:outline-none"><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="highest">Highest value</option><option value="lowest">Lowest value</option></select>
    </div>
    {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">{error}</p>}
    <div className="overflow-hidden rounded-2xl border border-[#1e1e2e] bg-[#111118]">
      <div className="overflow-x-auto"><table className="w-full min-w-[920px] text-left text-xs"><thead className="border-b border-white/5 text-slate-400"><tr>{["Order / Invoice", "Customer", "Products", "Amount", "Payment", "Status", "Date", ""].map((heading) => <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>)}</tr></thead><tbody className="divide-y divide-white/5">
        {loading ? <tr><td colSpan={8} className="p-12 text-center text-slate-500">Loading orders...</td></tr> : orders.length === 0 ? <tr><td colSpan={8} className="p-12 text-center text-slate-500">No orders found.</td></tr> : orders.map((order) => <tr key={order.id} className="transition-colors hover:bg-white/[0.02]"><td className="px-4 py-3"><button onClick={() => setSelected(order)} className="text-left"><p className="font-mono font-semibold text-emerald-400">{order.orderNumber}</p><p className="mt-1 font-mono text-[10px] text-slate-500">{order.invoiceId}</p></button></td><td className="px-4 py-3"><p className="font-semibold text-white">{order.customer.name}</p><p className="text-[11px] text-slate-400">{order.customer.email}</p></td><td className="max-w-[180px] px-4 py-3 text-slate-300">{order.items.map((item) => `${item.productName} x${item.quantity}`).join(", ")}</td><td className="px-4 py-3 font-bold text-white">{order.currency} {order.total.toFixed(2)}</td><td className="px-4 py-3"><span className="text-slate-300">{order.payments[0]?.method || "-"}</span><p className="text-[10px] text-emerald-400">{order.payments[0]?.status || "-"}</p></td><td className="px-4 py-3"><select value={order.status} onChange={(event) => void updateStatus(order, event.target.value as Status)} className={`rounded-full border px-2 py-1 text-[10px] font-bold ${statusStyle[order.status]}`} aria-label={`Update status for ${order.orderNumber}`}>{statuses.map((value) => <option key={value} value={value} className="bg-[#111118] text-white">{value}</option>)}</select></td><td className="px-4 py-3 text-slate-400">{new Date(order.createdAt).toLocaleString()}</td><td className="px-4 py-3"><button onClick={() => setSelected(order)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white" title="View order"><Eye size={15} /></button></td></tr>)}
      </tbody></table></div>
      <div className="flex items-center justify-between border-t border-white/5 px-4 py-3 text-xs text-slate-500"><span>Page {page} of {pages}</span><div className="flex gap-2"><button disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded-lg border border-white/10 p-2 disabled:opacity-30"><ChevronLeft size={14} /></button><button disabled={page >= pages} onClick={() => setPage((value) => value + 1)} className="rounded-lg border border-white/10 p-2 disabled:opacity-30"><ChevronRight size={14} /></button></div></div>
    </div>
    {selected && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setSelected(null)}><div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111118] p-6 shadow-2xl" onClick={(event) => event.stopPropagation()}><div className="flex items-start justify-between"><div><p className="font-mono text-sm text-emerald-400">{selected.invoiceId}</p><h2 className="mt-1 text-xl font-bold text-white">Order {selected.orderNumber}</h2></div><button onClick={() => setSelected(null)} className="text-slate-500 hover:text-white"><XCircle size={20} /></button></div><div className="mt-6 grid gap-3 sm:grid-cols-2"><div className="rounded-xl border border-white/10 bg-white/[0.03] p-4"><p className="text-[10px] uppercase tracking-wider text-slate-500">Customer</p><p className="mt-2 font-semibold text-white">{selected.customer.name}</p><p className="text-xs text-slate-400">{selected.customer.email}</p><p className="mt-2 font-mono text-[10px] text-slate-500">{selected.customer.id}</p></div><div className="rounded-xl border border-white/10 bg-white/[0.03] p-4"><p className="text-[10px] uppercase tracking-wider text-slate-500">Payment</p><p className="mt-2 text-sm text-white">{selected.payments[0]?.method} / {selected.payments[0]?.status}</p><p className="mt-1 text-xs text-slate-400">Transaction: {selected.payments[0]?.transactionId || "Not available"}</p><p className="mt-1 text-xs text-slate-400">{new Date(selected.createdAt).toLocaleString()}</p></div></div><div className="mt-5 rounded-xl border border-white/10 p-4"><h3 className="text-sm font-semibold text-white">Purchased products</h3>{selected.items.map((item) => <div key={item.id} className="flex items-center justify-between border-b border-white/5 py-3 text-xs last:border-0"><span className="text-slate-300">{item.productName} x{item.quantity}<span className="ml-2 text-slate-500">{selected.currency} {item.unitPrice.toFixed(2)} each</span></span><span className="font-semibold text-white">{selected.currency} {item.lineTotal.toFixed(2)}</span></div>)}<div className="mt-3 flex justify-between border-t border-white/10 pt-3 font-bold text-white"><span>Total</span><span>{selected.currency} {selected.total.toFixed(2)}</span></div></div><div className="mt-5 flex items-center gap-2 text-xs text-slate-500"><Clock size={14} /> Last updated {new Date(selected.updatedAt).toLocaleString()} <CheckCircle2 size={14} className="ml-2 text-emerald-400" /> Status changes are audited</div></div></div>}
  </>;
}
