import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Braces,
  Check,
  ChevronDown,
  CircleDollarSign,
  Database,
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Zap,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export const metadata: Metadata = {
  title: "Reseller Programme | CHOR BAZARplace",
  description:
    "Sell CHOR BAZARplace products through your own storefront with live stock, instant delivery, and a simple reseller API.",
};

const faqs = [
  {
    question: "Do I need my own website?",
    answer:
      "No. You can sell through a website, Discord server, social channel, or anywhere your customers already shop. You control the storefront and the price.",
  },
  {
    question: "Do I have to be approved?",
    answer:
      "No. Every customer account can create a reseller key from the dashboard, add balance, and start ordering immediately.",
  },
  {
    question: "Which products can I resell?",
    answer:
      "Public products with available stock are automatically available. Your catalogue and API feed always show the products that can be ordered right now.",
  },
  {
    question: "How does delivery work?",
    answer:
      "Order details are returned in the same response, so your customers receive their digital products without a manual queue or delayed fulfilment.",
  },
];

const catalogue = [
  { name: "Streaming subscriptions", count: "128", tone: "from-emerald-400/20 to-cyan-400/5" },
  { name: "Software licences", count: "64", tone: "from-sky-400/20 to-indigo-400/5" },
  { name: "Gaming top-ups", count: "39", tone: "from-amber-400/20 to-orange-400/5" },
  { name: "VPN access", count: "212", tone: "from-violet-400/20 to-fuchsia-400/5" },
];

export default function ResellerPage() {
  return (
    <>
      <Navbar />

      <main className="overflow-hidden">
        <section className="relative px-6 pb-20 pt-36 sm:pb-28 sm:pt-44">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_76%_18%,rgba(16,185,129,0.18),transparent_28%),radial-gradient(circle_at_8%_40%,rgba(14,165,233,0.09),transparent_24%)]" />
          <div className="mx-auto grid max-w-[1280px] items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
            <div className="animate-fade-in-up">
              <span className="section-label"><Zap size={12} /> Reseller programme</span>
              <h1 className="max-w-3xl font-display text-5xl font-bold leading-[0.98] tracking-tight text-white sm:text-7xl">
                Your shop.<br />Our stock.<br /><span className="text-emerald-400">Your margin.</span>
              </h1>
              <p className="mt-7 max-w-xl text-base leading-8 text-slate-400 sm:text-lg">
                Add CHOR BAZARplace products to your own storefront with live stock, instant fulfilment, and an API built for straightforward selling.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link href="/dashboard" className="btn-primary">
                  Start reselling <ArrowRight size={16} />
                </Link>
                <Link href="/products" className="btn-outline">
                  Browse catalogue
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs text-slate-500">
                <span className="flex items-center gap-2"><Check size={14} className="text-emerald-400" /> No application</span>
                <span className="flex items-center gap-2"><Check size={14} className="text-emerald-400" /> Live stock</span>
                <span className="flex items-center gap-2"><Check size={14} className="text-emerald-400" /> Instant delivery</span>
              </div>
            </div>

            <div className="relative animate-fade-in-up stagger-2">
              <div className="absolute -inset-5 rounded-[2rem] bg-emerald-500/10 blur-3xl" />
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#111118]/90 shadow-2xl shadow-black/40 backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white"><LayoutDashboard size={16} className="text-emerald-400" /> Reseller panel</div>
                  <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-400"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Live</span>
                </div>
                <div className="grid grid-cols-2 gap-px bg-white/10">
                  <div className="bg-[#15151e] p-5 sm:p-6"><p className="text-[10px] uppercase tracking-[0.16em] text-slate-500">Partner tier</p><p className="mt-3 text-xl font-bold text-white">Active</p><p className="mt-1 text-xs text-emerald-400">Open to every account</p></div>
                  <div className="bg-[#15151e] p-5 sm:p-6"><p className="text-[10px] uppercase tracking-[0.16em] text-slate-500">Your discount</p><p className="mt-3 text-3xl font-bold text-emerald-400">15%</p><p className="mt-1 text-xs text-slate-500">On every API order</p></div>
                </div>
                <div className="p-5 sm:p-6">
                  <div className="mb-4 flex items-center justify-between"><span className="text-xs font-medium text-slate-300">Public catalogue</span><span className="text-[10px] text-slate-500">Updated just now</span></div>
                  <div className="space-y-2">
                    {catalogue.slice(0, 3).map((item) => <div key={item.name} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.03] px-3 py-3"><div className="flex items-center gap-3"><span className={`h-8 w-8 rounded-lg bg-gradient-to-br ${item.tone}`} /><span className="text-xs text-slate-300">{item.name}</span></div><span className="text-[10px] text-emerald-400">{item.count} in stock</span></div>)}
                  </div>
                </div>
                <div className="border-t border-white/10 bg-emerald-400/[0.06] px-5 py-4"><div className="flex items-center gap-2 text-xs text-emerald-300"><ShieldCheck size={15} /> Deliveries are fulfilled automatically</div></div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-white/5 bg-white/[0.015] px-6 py-20 sm:py-24">
          <div className="mx-auto max-w-[1280px]">
            <div className="mb-12 max-w-2xl"><span className="section-label">01 / Getting in</span><h2 className="section-title mt-1 text-3xl sm:text-4xl">No forms. No approval.</h2><p className="section-subtitle mt-4">Create a key, add balance, and start ordering. The reseller programme is open the moment you decide to use it.</p></div>
            <div className="grid gap-4 md:grid-cols-3">
              {[
                { icon: KeyRound, title: "Generate your key", text: "One key per account, shown once in your dashboard and ready for your storefront." },
                { icon: CircleDollarSign, title: "Top up your balance", text: "Every API sale is drawn from your selling balance. Add funds whenever you need them." },
                { icon: PackageCheck, title: "Sell at your price", text: "Order from live stock, deliver instantly, and keep everything you charge above list price." },
              ].map(({ icon: Icon, title, text }, index) => <div key={title} className="glass rounded-2xl p-6 sm:p-7"><div className="mb-7 flex items-center justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400"><Icon size={21} /></span><span className="font-display text-sm text-slate-600">0{index + 1}</span></div><h3 className="font-display text-lg font-semibold text-white">{title}</h3><p className="mt-3 text-sm leading-7 text-slate-400">{text}</p></div>)}
            </div>
          </div>
        </section>

        <section className="px-6 py-20 sm:py-28">
          <div className="mx-auto grid max-w-[1280px] items-center gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <div><span className="section-label">02 / Catalogue</span><h2 className="section-title mt-1 text-3xl sm:text-4xl">See exactly what you can sell.</h2><p className="section-subtitle mt-4">Every public product appears automatically, with live prices and live stock. New products flow into your feed without another setup step.</p><Link href="/products" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 transition-colors hover:text-emerald-300">View all products <ArrowRight size={15} /></Link></div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">{catalogue.map((item) => <div key={item.name} className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#12121a] p-5 sm:p-6"><div className={`absolute inset-0 bg-gradient-to-br ${item.tone} opacity-60`} /><div className="relative"><RefreshCw size={17} className="text-slate-500" /><h3 className="mt-8 max-w-[140px] text-sm font-semibold leading-5 text-white sm:text-base">{item.name}</h3><div className="mt-6 flex items-end justify-between"><span className="text-xs text-slate-500">In stock</span><span className="font-display text-2xl font-bold text-emerald-400">{item.count}</span></div></div></div>)}</div>
          </div>
        </section>

        <section className="border-y border-white/5 bg-[#0d0d14] px-6 py-20 sm:py-28">
          <div className="mx-auto max-w-[1280px]"><div className="mb-12 max-w-2xl"><span className="section-label">03 / API</span><h2 className="section-title mt-1 text-3xl sm:text-4xl">Let your shop do the ordering.</h2><p className="section-subtitle mt-4">One key, one request: check stock, place an order, and get the details back in the same reply.</p></div><div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]"><div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111118] shadow-2xl"><div className="flex items-center gap-2 border-b border-white/10 px-5 py-4 text-xs text-slate-400"><Braces size={15} className="text-emerald-400" /> create-order.http <span className="ml-auto rounded bg-emerald-400/10 px-2 py-1 text-[10px] text-emerald-400">201 Created</span></div><pre className="overflow-x-auto p-5 text-xs leading-7 text-slate-400 sm:p-7"><code><span className="text-emerald-400">POST</span> /api/v1/reseller/orders{`\n`}Authorization: Bearer <span className="text-amber-300">rs_live_••••••••</span>{`\n`}Idempotency-Key: <span className="text-sky-300">1f2a-11c4-…c9d1</span>{`\n\n`}&#123;{`\n`}  <span className="text-sky-300">&quot;product_id&quot;</span>: 4211,{`\n`}  <span className="text-sky-300">&quot;variant_id&quot;</span>: 9054,{`\n`}  <span className="text-sky-300">&quot;quantity&quot;</span>: 3{`\n`}&#125;{`\n\n`}<span className="text-emerald-400">RESPONSE</span> 412 ms{`\n`}&#123; <span className="text-sky-300">&quot;status&quot;</span>: <span className="text-amber-300">&quot;completed&quot;</span>,{`\n`}  <span className="text-sky-300">&quot;deliverables&quot;</span>: [<span className="text-amber-300">&quot;KEY-7F3A-XXXX&quot;</span>, ...] &#125;</code></pre></div><div className="grid gap-4 sm:grid-cols-3"><div className="glass rounded-2xl p-5"><Zap size={17} className="text-emerald-400" /><p className="mt-4 text-sm font-semibold text-white">Instant delivery</p><p className="mt-2 text-xs leading-5 text-slate-500">Details return in the order response.</p></div><div className="glass rounded-2xl p-5"><Database size={17} className="text-emerald-400" /><p className="mt-4 text-sm font-semibold text-white">Live inventory</p><p className="mt-2 text-xs leading-5 text-slate-500">No stale catalogue or manual sync.</p></div><div className="glass rounded-2xl p-5"><LifeBuoy size={17} className="text-emerald-400" /><p className="mt-4 text-sm font-semibold text-white">Built-in support</p><p className="mt-2 text-xs leading-5 text-slate-500">We are here when your customers need you.</p></div></div></div></div>
        </section>

        <section className="px-6 py-20 sm:py-28"><div className="mx-auto max-w-3xl"><div className="text-center"><span className="section-label">Questions</span><h2 className="section-title text-3xl sm:text-4xl">Anything else?</h2></div><div className="mt-10 divide-y divide-white/10 border-y border-white/10">{faqs.map((faq) => <details key={faq.question} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-semibold text-white marker:hidden">{faq.question}<ChevronDown size={17} className="shrink-0 text-slate-500 transition-transform group-open:rotate-180" /></summary><p className="max-w-2xl pt-3 pr-8 text-sm leading-7 text-slate-400">{faq.answer}</p></details>)}</div></div></section>

        <section className="px-6 pb-24"><div className="relative mx-auto max-w-[1280px] overflow-hidden rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.07] px-6 py-12 text-center sm:px-12 sm:py-16"><div className="pointer-events-none absolute left-1/2 top-0 h-40 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-400/20 blur-3xl" /><div className="relative"><h2 className="font-display text-3xl font-bold text-white sm:text-4xl">Ready to build your shop?</h2><p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-slate-400">Sign in, generate your key, top up your balance, and place your first order.</p><Link href="/dashboard" className="btn-primary mt-7">Get started <ArrowRight size={16} /></Link></div></div></section>
      </main>

      <Footer />
    </>
  );
}