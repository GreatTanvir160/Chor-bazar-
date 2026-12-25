"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "../context/CartContext";
import { getAccountUrl } from "@/lib/urls";
import {
  ChevronDown,
  ShieldCheck,
  Zap,
  Headphones,
  MessageSquare,
  ExternalLink,
  Mail,
  Check,
} from "lucide-react";

const footerLinks = [
  {
    heading: "Shop",
    links: [
      ["All products", "/products"],
      ["Streaming", "/products?category=streaming"],
      ["Gaming", "/products?category=gaming"],
      ["AI tools", "/products?category=ai"],
      ["VPN", "/products?category=vpn"],
    ],
  },
  {
    heading: "Account",
    links: [
      ["My panel", getAccountUrl("/dashboard")],
      ["Reseller program", "/reseller"],
      ["Shopping cart", "#cart"],
    ],
  },
  {
    heading: "Help",
    links: [["Discord support", "https://discord.gg/solarnode"]],
  },
  {
    heading: "Legal",
    links: [
      ["Terms of service", "/terms"],
      ["Server Guidelines", "/terms"],
      ["Warranty policy", "/terms#warranty"],
    ],
  },
];

export default function Footer() {
  const { openCart } = useCart();
  const [openSection, setOpenSection] = useState<string | null>("Shop");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const toggleSection = (heading: string) => {
    setOpenSection(openSection === heading ? null : heading);
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setTimeout(() => setSubscribed(false), 4000);
      setEmail("");
    }
  };

  return (
    <footer className="footer" id="footer">
      <div className="footer-inner">
        {/* ========================================================================= */}
        {/* DESKTOP LAYOUT (PC >= 768px) — UNTOUCHED & 100% IDENTICAL TO BEFORE       */}
        {/* ========================================================================= */}
        <div className="hidden md:grid footer-grid">
          <div className="footer-brand">
            <Link href="/" className="nav-logo">
              <Image src="/logo.png" alt="CHOR BAZARplace Logo" width={32} height={32} />
              <span>CHOR BAZARplace</span>
            </Link>
            <p className="footer-brand-text">
              We sell subscriptions, game keys, boosts and accounts for less than they cost anywhere else. Orders arrive within seconds, every one is covered by a warranty, and support is always nearby.
            </p>
            <Image
              src="/payment-methods.png"
              alt="Accepted payment methods: bKash, Nagad, Litecoin, Binance, and Tebex"
              width={753}
              height={250}
              className="payment-methods-image drop-shadow-md"
            />
          </div>

          {footerLinks.map(({ heading, links }) => (
            <div key={heading}>
              <h4 className="footer-heading">{heading}</h4>
              {links.map(([label, href]) =>
                label === "Shopping cart" ? (
                  <button
                    key={label}
                    onClick={openCart}
                    className="footer-link footer-link-button"
                  >
                    {label}
                  </button>
                ) : (
                  <a href={href} className="footer-link" key={label}>
                    {label}
                  </a>
                )
              )}
            </div>
          ))}

          <div className="footer-newsletter">
            <h2>Subscribe to our emails</h2>
            <p>Join our email list for restocks, new products and the odd discount code. No spam.</p>
            <form onSubmit={handleSubscribe} className="footer-newsletter-form">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                aria-label="Email address"
                required
              />
              <button type="submit">{subscribed ? "Subscribed!" : "Sign up"}</button>
            </form>
          </div>
        </div>

        <div className="hidden md:flex footer-bottom">
          <span>© 2026 CHOR BAZARplace. All rights reserved.</span>
          <div className="flex flex-wrap justify-center gap-3.5 sm:gap-6">
            <Link href="/terms" className="footer-link">Terms of Service</Link>
            <Link href="/terms" className="footer-link">Server Guidelines</Link>
            <Link href="/terms#warranty" className="footer-link">Warranty Policy</Link>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* MOBILE LAYOUT (Phones < 768px) — PREMIUM UPGRADED EXPERIENCE              */}
        {/* ========================================================================= */}
        <div className="md:hidden space-y-6">
          {/* 1. Brand Header & Tagline */}
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg overflow-hidden bg-black/40 border border-emerald-500/30 flex items-center justify-center p-0.5">
                <Image src="/logo.png" alt="Solar Logo" width={28} height={28} className="object-contain" />
              </div>
              <span className="font-bold text-lg text-white tracking-wide">
                CHOR BAZARplace
              </span>
            </Link>

            <p className="text-xs text-slate-400 leading-relaxed">
              Premium digital subscriptions, licenses & keys at wholesale rates. Instant delivery backed by 30-day replacement warranty.
            </p>

            {/* Trust Metric Badges */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="flex flex-col items-center text-center p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <Zap size={16} className="text-amber-400 mb-1" />
                <span className="text-[11px] font-bold text-white">Instant</span>
                <span className="text-[9.5px] text-slate-400">Auto Delivery</span>
              </div>
              <div className="flex flex-col items-center text-center p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <ShieldCheck size={16} className="text-emerald-400 mb-1" />
                <span className="text-[11px] font-bold text-white">30-Day</span>
                <span className="text-[9.5px] text-slate-400">Full Warranty</span>
              </div>
              <div className="flex flex-col items-center text-center p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <Headphones size={16} className="text-sky-400 mb-1" />
                <span className="text-[11px] font-bold text-white">24/7</span>
                <span className="text-[9.5px] text-slate-400">Live Support</span>
              </div>
            </div>

            {/* Direct Discord Button */}
            <a
              href="https://discord.gg/solarnode"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-xl bg-[#5865f2] hover:bg-[#4752c4] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 transition-all active:scale-[0.98]"
            >
              <MessageSquare size={15} />
              <span>Join 1,200+ Members on Discord</span>
              <ExternalLink size={12} className="opacity-75" />
            </a>
          </div>

          {/* 2. Interactive Touch Accordion Navigation */}
          <div className="space-y-2 pt-2 border-t border-white/[0.08]">
            {footerLinks.map(({ heading, links }) => {
              const isOpen = openSection === heading;
              return (
                <div
                  key={heading}
                  className="rounded-xl border border-white/[0.06] bg-[#0c111d] overflow-hidden transition-all duration-200"
                >
                  <button
                    type="button"
                    onClick={() => toggleSection(heading)}
                    className="w-full flex items-center justify-between p-3.5 text-left text-xs font-bold text-white tracking-wider uppercase transition-colors hover:bg-white/[0.02]"
                  >
                    <span>{heading}</span>
                    <ChevronDown
                      size={16}
                      className={`text-slate-400 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-emerald-400" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-3.5 pb-3 pt-1 space-y-1 border-t border-white/[0.04]">
                      {links.map(([label, href]) =>
                        label === "Shopping cart" ? (
                          <button
                            key={label}
                            onClick={openCart}
                            className="block w-full text-left py-2 px-2.5 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-white/[0.04] transition-colors"
                          >
                            {label}
                          </button>
                        ) : (
                          <Link
                            key={label}
                            href={href}
                            className="block py-2 px-2.5 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-white/[0.04] transition-colors"
                          >
                            {label}
                          </Link>
                        )
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* 3. Compact Mobile Newsletter */}
          <div className="rounded-2xl p-4 bg-gradient-to-br from-[#0e1526] to-[#080d17] border border-white/[0.08] space-y-2">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <Mail size={16} className="text-emerald-400" />
              <span>Subscribe to Restock Alerts</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Get notified immediately when Netflix, YouTube, or AI keys are restocked.
            </p>
            <form onSubmit={handleSubscribe} className="relative mt-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="w-full bg-black/50 border border-white/10 rounded-xl py-2.5 pl-3.5 pr-24 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
              />
              <button
                type="submit"
                className="absolute right-1 top-1 bottom-1 px-3.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-all"
              >
                {subscribed ? "Done!" : "Sign up"}
              </button>
            </form>
            {subscribed && (
              <p className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1 font-medium">
                <Check size={12} /> You are on the restock notification list!
              </p>
            )}
          </div>

          {/* 4. Payment Methods Badge */}
          <div className="pt-2 flex flex-col items-center text-center space-y-2">
            <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
              Accepted Payment Methods
            </span>
            <div className="flex items-center justify-center w-full max-w-sm px-2">
              <Image
                src="/payment-methods.png"
                alt="Accepted payment methods: bKash, Nagad, Litecoin, Binance, and Tebex"
                width={753}
                height={250}
                className="w-full h-auto object-contain max-h-12 drop-shadow-md"
              />
            </div>
          </div>

          {/* 5. Mobile Footer Bottom */}
          <div className="pt-4 border-t border-white/[0.08] text-center space-y-3">
            <p className="text-[11px] text-slate-500">
              © 2026 CHOR BAZARplace. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs text-slate-300">
              <Link href="/terms" className="hover:text-emerald-400 transition-colors">Terms of Service</Link>
              <span className="text-slate-600">·</span>
              <Link href="/terms" className="hover:text-emerald-400 transition-colors">Server Guidelines</Link>
              <span className="text-slate-600">·</span>
              <Link href="/terms#warranty" className="hover:text-emerald-400 transition-colors">Warranty Policy</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
