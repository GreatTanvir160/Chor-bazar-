"use client";

import { Search, CreditCard, Download, Workflow } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Search,
    title: "Choose Your Subscription",
    desc: "Browse our catalog of 500+ digital products and find the perfect fit for your needs.",
  },
  {
    number: "02",
    icon: CreditCard,
    title: "Complete Checkout",
    desc: "Pay securely with your preferred method — crypto, card, or digital wallet accepted.",
  },
  {
    number: "03",
    icon: Download,
    title: "Instant Access",
    desc: "Receive your license key or activation credentials instantly via email and dashboard.",
  },
];

export default function HowItWorks() {
  return (
    <section className="py-20 px-6" id="how-it-works">
      <div className="max-w-[1280px] mx-auto text-center">
        <span className="section-label mx-auto">
          <Workflow size={12} />
          How It Works
        </span>
        <h2 className="section-title mt-4">
          Simple. Fast. Automatic.
        </h2>
        <p className="section-subtitle mt-3 mx-auto">
          Get started in three simple steps. Purchase your subscription or tools in under 1 minute.
        </p>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-14 relative" id="steps-grid">
          {/* Connecting line (desktop only) */}
          <div
            className="hidden md:block absolute top-[60px] left-[20%] right-[20%] h-[2px]"
            style={{
              background: "linear-gradient(to right, transparent, var(--accent), var(--accent), transparent)",
              opacity: 0.2,
            }}
          />

          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <div className="step-card" key={i} id={`step-${i}`}>
                <div className="step-number">
                  {step.number}
                </div>
                <div className="mb-3" style={{ color: "var(--accent-light)" }}>
                  <Icon size={28} />
                </div>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-desc">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
