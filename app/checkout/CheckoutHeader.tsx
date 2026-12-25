"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Check, Lock } from "lucide-react";

export type CheckoutStep = "details" | "payment" | "delivery";

interface CheckoutHeaderProps {
  currentStep: CheckoutStep;
  onStepClick?: (step: CheckoutStep) => void;
  backHref?: string;
}

export default function CheckoutHeader({
  currentStep,
  onStepClick,
  backHref = "/",
}: CheckoutHeaderProps) {
  const steps: { id: CheckoutStep; number: string; label: string }[] = [
    { id: "details", number: "1", label: "Order details" },
    { id: "payment", number: "2", label: "Payment" },
    { id: "delivery", number: "3", label: "Delivery" },
  ];

  const getStepStatus = (stepId: CheckoutStep) => {
    if (stepId === currentStep) return "active";
    if (currentStep === "delivery") return "completed";
    if (currentStep === "payment" && stepId === "details") return "completed";
    return "upcoming";
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b backdrop-blur-xl bg-[#0a0a0f]/90 border-[#1e1e2e]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Back Link */}
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium text-slate-300 hover:text-emerald-400 transition-colors group shrink-0"
        >
          <ArrowLeft
            size={15}
            className="transition-transform group-hover:-translate-x-1 text-slate-400 group-hover:text-emerald-400"
          />
          <span className="hidden min-[380px]:inline">Back to product</span>
          <span className="min-[380px]:hidden">Back</span>
        </Link>

        {/* Stepper Indicator */}
        <div className="flex items-center gap-1 sm:gap-3">
          {steps.map((step, idx) => {
            const status = getStepStatus(step.id);
            const isClickable =
              onStepClick &&
              (status === "completed" ||
                (currentStep === "payment" && step.id === "details") ||
                (currentStep === "delivery" && step.id !== "delivery"));

            return (
              <React.Fragment key={step.id}>
                {idx > 0 && (
                  <div
                    className={`w-2.5 sm:w-6 h-px transition-colors duration-300 ${
                      status === "active" || status === "completed"
                        ? "bg-emerald-500/50"
                        : "bg-slate-800"
                    }`}
                  />
                )}
                <button
                  type="button"
                  onClick={() => isClickable && onStepClick(step.id)}
                  disabled={!isClickable}
                  className={`flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm transition-all duration-200 ${
                    status === "active"
                      ? "text-emerald-400 font-semibold"
                      : status === "completed"
                      ? "text-slate-300 hover:text-white"
                      : "text-slate-500"
                  } ${isClickable ? "cursor-pointer" : "cursor-default"}`}
                >
                  <span
                    className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[10px] sm:text-xs font-bold transition-all ${
                      status === "active"
                        ? "bg-emerald-500 text-black shadow-[0_0_12px_rgba(16,185,129,0.5)]"
                        : status === "completed"
                        ? "bg-emerald-950/80 text-emerald-400 border border-emerald-600/50"
                        : "bg-slate-800/80 text-slate-400 border border-slate-700/50"
                    }`}
                  >
                    {status === "completed" ? (
                      <Check size={12} className="stroke-[3]" />
                    ) : (
                      step.number
                    )}
                  </span>
                  <span className="hidden sm:inline whitespace-nowrap">
                    {step.label}
                  </span>
                </button>
              </React.Fragment>
            );
          })}
        </div>

        {/* Security assurance tag */}
        <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-400">
          <Lock size={13} className="text-emerald-400" />
          <span className="font-mono text-[11px] text-slate-400">256-BIT SSL</span>
        </div>
      </div>
    </header>
  );
}
