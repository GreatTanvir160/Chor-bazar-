import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, KeyRound, Star } from "lucide-react";
import { prisma } from "@/lib/prisma";

export default async function InvoicePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invoice = await prisma.storeInvoice.findUnique({
    where: { accessToken: token },
    include: { order: { include: { customer: true, items: true, payments: true } } },
  });
  if (!invoice) notFound();

  const payment = invoice.order.payments[0];
  const deliverables = invoice.order.items.flatMap((item) => Array.isArray(item.deliverables) ? item.deliverables.filter((value): value is string => typeof value === "string") : []);

  return <main className="min-h-screen bg-[#0a0a0f] px-4 py-10 text-white sm:px-6"><div className="mx-auto max-w-2xl space-y-5"><div className="rounded-2xl border border-emerald-500/30 bg-[#111118] p-6 shadow-2xl"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400"><Check size={22} /></span><div><p className="text-xs uppercase tracking-widest text-emerald-400">CHOR BAZARplace invoice</p><h1 className="text-xl font-bold">{invoice.invoiceId}</h1></div></div><div className="mt-6 grid gap-3 text-sm sm:grid-cols-2"><div><p className="text-xs text-slate-500">Order</p><p className="font-mono text-slate-200">{invoice.order.orderNumber}</p></div><div><p className="text-xs text-slate-500">Customer</p><p className="text-slate-200">{invoice.customerId === invoice.order.customerId ? invoice.order.customer.email : "Customer"}</p></div><div><p className="text-xs text-slate-500">Payment</p><p className="text-slate-200">{payment?.method || "-"} · {payment?.status || "-"}</p></div><div><p className="text-xs text-slate-500">Total</p><p className="font-bold text-emerald-400">{invoice.currency} {invoice.total.toFixed(2)}</p></div></div></div><div className="rounded-2xl border border-white/10 bg-[#111118] p-6"><h2 className="text-sm font-bold text-white">Products and delivery</h2><div className="mt-3 divide-y divide-white/5">{invoice.order.items.map((item) => <div key={item.id} className="flex justify-between gap-4 py-3 text-sm"><span className="text-slate-300">{item.productName} × {item.quantity}</span><span className="text-slate-400">{invoice.currency} {item.lineTotal.toFixed(2)}</span></div>)}</div>{deliverables.length > 0 && <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4"><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400"><KeyRound size={14} /> Delivered license keys</p><div className="mt-3 space-y-2">{deliverables.map((key) => <code key={key} className="block rounded-lg bg-black/40 px-3 py-2 font-mono text-sm text-emerald-200">{key}</code>)}</div></div>}</div><div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.04] p-6"><h2 className="flex items-center gap-2 text-sm font-bold text-white"><Star size={16} className="text-amber-400" /> Review your purchase</h2><p className="mt-2 text-xs leading-6 text-slate-400">Sign in to your account to submit a verified review for the purchased product.</p><Link href={`/products/${invoice.order.items[0]?.productId || ""}`} className="mt-4 inline-flex rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-black">Review product</Link></div><p className="text-center text-xs text-slate-600">Keep this private invoice link to access your order later.</p></div></main>;
}
