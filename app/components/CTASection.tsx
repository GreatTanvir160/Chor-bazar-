"use client";

import { Rocket, ArrowRight, Download } from "lucide-react";

export default function CTASection() {
  return (
    <section className="cta-section" id="cta">
      <div className="relative z-10 max-w-[700px] mx-auto">
        <span className="section-label mx-auto mb-6">
          <Rocket size={12} />
          Join the Community
        </span>
        <h2
          className="text-[2.2rem] md:text-[2.8rem] font-bold leading-tight mb-5"
          style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}
        >
          Ready to Upgrade?
        </h2>
        <p
          className="text-[0.95rem] mb-8 max-w-lg mx-auto leading-relaxed"
          style={{ color: "var(--text-secondary)" }}
        >
          Join thousands of developers & creators who save more, keep more games, and operate
          more via manage their subscriptions through our marketplace
        </p>

        <div className="flex flex-wrap justify-center gap-4 mb-6">
          <a href="#" className="btn-primary">
            Browse All Products
            <ArrowRight size={16} />
          </a>
          <a href="#" className="btn-outline">
            Join Discord Community
          </a>
        </div>

        <div className="flex items-center justify-center gap-2 mt-2">
          <Download size={14} style={{ color: "var(--accent-light)" }} />
          <span className="text-sm" style={{ color: "var(--text-muted)" }}>
            Over 500k Downloads
          </span>
        </div>
      </div>
    </section>
  );
}
