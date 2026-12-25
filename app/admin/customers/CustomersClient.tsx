"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, Search, X } from "lucide-react";

interface Customer { id: string; name: string; email: string; status: string; createdAt: string; totalOrders: number; completedOrders: number; pendingOrders: number; totalSpent: number; lastPurchase: string | null; }
interface CustomerDetail extends Customer { orders: Array<{ id: string; orderNumber: string; invoiceId: string; status: string; total: number; currency: string; createdAt: string; items: Array<{ productName: string; quantity: number }>; payments: Array<{ status: string }> }>; }

export default function CustomersClient() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selected, setSelected] = useState<CustomerDetail | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadCustomers() {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), pageSize: "20" });
    if (search.trim()) params.set("search", search.trim());
    const response = await fetch(`/api/admin/customers?${params}`);
    const data = await response.json();
    if (!response.ok) setError(data.error || "Unable to load customers");
    else { setCustomers(data.customers); setPages(data.pagination.pages || 1); setError(""); }
    setLoading(false);
  }
  useEffect(() => { const timer = setTimeout(() => void loadCustomers(), 0); return () => clearTimeout(timer); }, [page]);
  useEffect(() => { const timer = setTimeout(() => { setPage(1); void loadCustomers(); }, 300); return () => clearTimeout(timer); }, [search]);

  async function openCustomer(id: string) {
    const response = await fetch(`/api/admin/customers/${id}`);
    const data = await response.json();
    if (response.ok) setSelected({ ...data.customer, totalOrders: data.customer.orders.length, completedOrders: data.customer.orders.filter((order: CustomerDetail["orders"][number]) => order.status === "COMPLETED").length, pendingOrders: data.customer.orders.filter((order: CustomerDetail["orders"][number]) => order.status === "PENDING" || order.status === "PROCESSING").length, totalSpent: data.customer.orders.filter((order: CustomerDetail["orders"][number]) => order.status === "COMPLETED").reduce((sum: number, order: CustomerDetail["orders"][number]) => sum + order.total, 0), lastPurchase: data.customer.orders[0]?.createdAt ?? null });
  }

  return <>
    <div className="flex items-center gap-3 rounded-2xl border border-[#1e1e2e] bg-[#111118] p-4"><div className="relative flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, or customer ID..." className="w-full rounded-xl border border-[#232338] bg-[#14141e] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none" /></div></div>
    {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">{error}</p>}
    <div className="overflow-hidden rounded-2xl border border-[#1e1e2e] bg-[#111118]"><div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-xs"><thead className="border-b border-white/5 text-slate-400"><tr>{["Customer", "Orders", "Completed", "Pending", "Total spent", "Last purchase", "Joined", ""].map((heading) => <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>)}</tr></thead><tbody className="divide-y divide-white/5">{loading ? <tr><td colSpan={8} className="p-12 text-center text-slate-500">Loading customers...</td></tr> : customers.length === 0 ? <tr><td colSpan={8} className="p-12 text-center text-slate-500">No customers found.</td></tr> : customers.map((customer) => <tr key={customer.id} className="hover:bg-white/[0.02]"><td className="px-4 py-3"><p className="font-semibold text-white">{customer.name}</p><p className="text-[11px] text-slate-400">{customer.email}</p><p className="mt-1 font-mono text-[10px] text-slate-600">{customer.id}</p></td><td className="px-4 py-3 text-white">{customer.totalOrders}</td><td className="px-4 py-3 text-emerald-400">{customer.completedOrders}</td><td className="px-4 py-3 text-amber-400">{customer.pendingOrders}</td><td className="px-4 py-3 font-semibold text-white">€{customer.totalSpent.toFixed(2)}</td><td className="px-4 py-3 text-slate-400">{customer.lastPurchase ? new Date(customer.lastPurchase).toLocaleDateString() : "-"}</td><td className="px-4 py-3 text-slate-400">{new Date(customer.createdAt).toLocaleDateString()}</td><td className="px-4 py-3"><button onClick={() => void openCustomer(customer.id)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white" title="View customer"><Eye size={15} /></button></td></tr>)}</tbody></table></div><div className="flex items-center justify-between border-t border-white/5 px-4 py-3 text-xs text-slate-500"><span>Page {page} of {pages}</span><div className="flex gap-2"><button disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded-lg border border-white/10 p-2 disabled:opacity-30"><ChevronLeft size={14} /></button><button disabled={page >= pages} onClick={() => setPage((value) => value + 1)} className="rounded-lg border border-white/10 p-2 disabled:opacity-30"><ChevronRight size={14} /></button></div></div></div>
    {selected && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setSelected(null)}><div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111118] p-6 shadow-2xl" onClick={(event) => event.stopPropagation()}><div className="flex justify-between"><div><h2 className="text-xl font-bold text-white">{selected.name}</h2><p className="mt-1 text-sm text-slate-400">{selected.email}</p><p className="mt-1 font-mono text-[10px] text-slate-600">{selected.id}</p></div><button onClick={() => setSelected(null)} className="text-slate-500 hover:text-white"><X size={20} /></button></div><div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">{[["Total orders", selected.totalOrders], ["Completed", selected.completedOrders], ["Pending", selected.pendingOrders], ["Total spent", `€${selected.totalSpent.toFixed(2)}`]].map(([label, value]) => <div key={String(label)} className="rounded-xl border border-white/10 bg-white/[0.03] p-4"><p className="text-[10px] uppercase tracking-wider text-slate-500">{label}</p><p className="mt-2 text-lg font-bold text-white">{value}</p></div>)}</div><h3 className="mt-7 text-sm font-semibold text-white">Purchase history</h3><div className="mt-3 divide-y divide-white/5 rounded-xl border border-white/10">{selected.orders.length === 0 ? <p className="p-5 text-xs text-slate-500">No purchases yet.</p> : selected.orders.map((order) => <div key={order.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-mono text-xs text-emerald-400">{order.invoiceId}</p><p className="mt-1 text-xs text-slate-300">{order.items.map((item) => `${item.productName} x${item.quantity}`).join(", ")}</p><p className="mt-1 text-[10px] text-slate-500">{new Date(order.createdAt).toLocaleString()}</p></div><div className="text-left sm:text-right"><p className="font-semibold text-white">{order.currency} {order.total.toFixed(2)}</p><p className="text-[10px] text-slate-400">{order.payments[0]?.status || "-"} · {order.status}</p></div></div>)}</div></div></div>}
  </>;
}
