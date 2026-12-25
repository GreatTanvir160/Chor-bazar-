"use client";

import { TrendingUp, ArrowRight } from "lucide-react";

export default function LevelUpBanner() {
  return (
    <section className="py-16 px-6" id="level-up">
      <div className="max-w-[1280px] mx-auto">
        <div className="levelup-banner">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            {/* Left Content */}
            <div className="flex-1">
              <span className="section-label mb-4">
                <TrendingUp size={12} />
                A.M. - Special Offer
              </span>
              <h2
                className="text-[2rem] lg:text-[2.5rem] font-bold leading-tight mb-4"
                style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}
              >
                Level Up Your Digital Experience
              </h2>
              <p
                className="text-[0.92rem] mb-6 max-w-lg leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                Unlock your big & wide variety: devices — all-in monthly, for a fraction, for Business
                & enterprise: exclusively available only here at Solar right now!
              </p>
              <div className="flex flex-col sm:flex-row flex-wrap gap-3 w-full sm:w-auto">
                <a href="#popular-subscriptions" className="btn-primary justify-center">
                  Explore Premium Plans
                  <ArrowRight size={16} />
                </a>
                <a href="#how-it-works" className="btn-outline justify-center">
                  Learn More
                </a>
              </div>
            </div>

            {/* Right Stats */}
            <div className="w-full lg:w-auto flex-shrink-0">
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 w-full">
                <div className="glass rounded-xl p-3 sm:p-5 text-center min-w-0">
                  <div
                    className="text-xl sm:text-2xl font-bold mb-1"
                    style={{ fontFamily: "var(--font-display)", color: "var(--accent-light)" }}
                  >
                    100%
                  </div>
                  <div className="text-[11px] sm:text-xs" style={{ color: "var(--text-muted)" }}>
                    Replacement Guarantee
                  </div>
                </div>
                <div className="glass rounded-xl p-3 sm:p-5 text-center min-w-0">
                  <div
                    className="text-xl sm:text-2xl font-bold mb-1"
                    style={{ fontFamily: "var(--font-display)", color: "var(--accent-light)" }}
                  >
                    24/7
                  </div>
                  <div className="text-[11px] sm:text-xs" style={{ color: "var(--text-muted)" }}>
                    Customer Support
                  </div>
                </div>
                <div className="glass rounded-xl p-3 sm:p-5 text-center min-w-0">
                  <div
                    className="text-xl sm:text-2xl font-bold mb-1"
                    style={{ fontFamily: "var(--font-display)", color: "var(--accent-light)" }}
                  >
                    45K+
                  </div>
                  <div className="text-[11px] sm:text-xs" style={{ color: "var(--text-muted)" }}>
                    Happy Customers
                  </div>
                </div>
                <div className="glass rounded-xl p-3 sm:p-5 text-center min-w-0">
                  <div
                    className="text-xl sm:text-2xl font-bold mb-1"
                    style={{ fontFamily: "var(--font-display)", color: "var(--accent-light)" }}
                  >
                    500+
                  </div>
                  <div className="text-[11px] sm:text-xs" style={{ color: "var(--text-muted)" }}>
                    Digital Products
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
