"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";

interface Review { id: string; productId: string; rating: number; title: string | null; body: string; status: "PENDING" | "APPROVED" | "REJECTED"; createdAt: string; customer: { name: string; email: string } }

export default function ReviewsClient() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [error, setError] = useState("");
  async function load() { const response = await fetch("/api/admin/reviews"); const data = await response.json(); if (response.ok) setReviews(data.reviews); else setError(data.error || "Unable to load reviews"); }
  useEffect(() => { void load(); }, []);
  async function moderate(id: string, status: Review["status"]) { const response = await fetch("/api/admin/reviews", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) }); if (!response.ok) { const data = await response.json(); setError(data.error || "Unable to update review"); return; } await load(); }
  return <div className="space-y-3">{error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">{error}</p>}{reviews.length === 0 ? <div className="rounded-2xl border border-[#1e1e2e] bg-[#111118] p-12 text-center text-xs text-slate-500">No customer reviews yet.</div> : reviews.map((review) => <article key={review.id} className="rounded-2xl border border-[#1e1e2e] bg-[#111118] p-5"><div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between"><div><div className="flex items-center gap-2"><div className="flex text-amber-400">{Array.from({ length: 5 }, (_, index) => <span key={index}>{index < review.rating ? "★" : "☆"}</span>)}</div><span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-slate-400">{review.status}</span></div><p className="mt-3 font-semibold text-white">{review.title || "Untitled review"}</p><p className="mt-1 text-sm leading-6 text-slate-400">{review.body}</p><p className="mt-3 text-[11px] text-slate-500">{review.customer.name} · {review.customer.email} · Product {review.productId}</p></div><div className="flex shrink-0 gap-2">{review.status !== "APPROVED" && <button onClick={() => void moderate(review.id, "APPROVED")} className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300"><Check size={14} /> Approve</button>}{review.status !== "REJECTED" && <button onClick={() => void moderate(review.id, "REJECTED")} className="inline-flex items-center gap-1 rounded-lg bg-red-500/15 px-3 py-2 text-xs font-semibold text-red-300"><X size={14} /> Reject</button>}</div></div></article>)}</div>;
}
