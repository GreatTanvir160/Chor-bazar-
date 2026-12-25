"use client";

import React, { useState } from "react";
import {
  MessageCircle,
  HelpCircle,
  ArrowRight,
  ShieldCheck,
  X,
  Send,
  Sparkles,
} from "lucide-react";

export default function SupportSection() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [chatHistory, setChatHistory] = useState([
    {
      sender: "support",
      text: "Hello! Welcome to CHOR BAZARplace support. How can we help you today?",
      time: "Just now",
    },
  ]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    const userMsg = chatMessage;
    setChatHistory((prev) => [
      ...prev,
      { sender: "user", text: userMsg, time: "Just now" },
    ]);
    setChatMessage("");

    setTimeout(() => {
      setChatHistory((prev) => [
        ...prev,
        {
          sender: "support",
          text: "Thanks for reaching out! A live Solar concierge is reviewing your request and will respond within 2 minutes.",
          time: "Just now",
        },
      ]);
    }, 900);
  };

  return (
    <section className="py-20 px-6 relative overflow-hidden" id="support">
      {/* Ambient Green Aura in background */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[750px] h-[350px] blur-[150px] pointer-events-none -z-10 rounded-full"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(16, 185, 129, 0.1) 0%, transparent 70%)",
        }}
      />

      <div className="max-w-[1280px] mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight mb-2.5">
            Still need a hand?
          </h2>
          <p className="text-sm md:text-base text-slate-400 max-w-xl mx-auto">
            Three ways to reach a real person — all of them staffed 24/7.
          </p>
        </div>

        {/* 3 Support Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          {/* Card 1: Website Support */}
          <div
            onClick={() => setIsChatOpen(true)}
            className="group relative p-5 sm:p-6 rounded-2xl border border-white/10 bg-[#0d121c]/85 hover:bg-[#111724] hover:border-emerald-500/40 transition-all duration-300 shadow-xl cursor-pointer flex flex-col justify-between"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5 flex-1 min-w-0">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 flex-shrink-0 group-hover:bg-emerald-500/20 transition-colors">
                  <MessageCircle size={22} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors mb-1">
                    Website Support
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Open the support panel and get answers without leaving the site.
                  </p>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto pt-2.5 sm:pt-0 border-t sm:border-t-0 border-white/5 flex-shrink-0">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block mb-0.5 sm:text-right">
                    RESPONSE
                  </span>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>&lt; 2 min · Live</span>
                  </div>
                </div>
                <ArrowRight
                  size={16}
                  className="text-slate-500 group-hover:text-emerald-300 transition-all group-hover:translate-x-1 sm:mt-3"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Discord Support */}
          <a
            href="https://discord.gg"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative p-5 sm:p-6 rounded-2xl border border-white/10 bg-[#0d121c]/85 hover:bg-[#111724] hover:border-emerald-500/40 transition-all duration-300 shadow-xl cursor-pointer flex flex-col justify-between"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5 flex-1 min-w-0">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/25 flex items-center justify-center text-indigo-400 flex-shrink-0 group-hover:bg-indigo-500/20 transition-colors">
                  {/* Discord SVG */}
                  <svg className="h-6 w-auto fill-current" viewBox="0 0 24 24">
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors mb-1">
                    Discord Support
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Talk to our staff and 4,000+ active members in real time.
                  </p>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto pt-2.5 sm:pt-0 border-t sm:border-t-0 border-white/5 flex-shrink-0">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block mb-0.5 sm:text-right">
                    RESPONSE
                  </span>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <span>&lt; 5 min · 24/7</span>
                  </div>
                </div>
                <ArrowRight
                  size={16}
                  className="text-slate-500 group-hover:text-emerald-300 transition-all group-hover:translate-x-1 sm:mt-3"
                />
              </div>
            </div>
          </a>

          {/* Card 3: Help Center */}
          <div
            onClick={() => {
              const el = document.getElementById("how-it-works");
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }}
            className="group relative p-5 sm:p-6 rounded-2xl border border-white/10 bg-[#0d121c]/85 hover:bg-[#111724] hover:border-emerald-500/40 transition-all duration-300 shadow-xl cursor-pointer flex flex-col justify-between"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5 flex-1 min-w-0">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center text-cyan-400 flex-shrink-0 group-hover:bg-cyan-500/20 transition-colors">
                  <HelpCircle size={22} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors mb-1">
                    Help Center
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Browse guides and answers to the most common questions.
                  </p>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto pt-2.5 sm:pt-0 border-t sm:border-t-0 border-white/5 flex-shrink-0">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block mb-0.5 sm:text-right">
                    RESPONSE
                  </span>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-400">
                    <span>Self-serve</span>
                  </div>
                </div>
                <ArrowRight
                  size={16}
                  className="text-slate-500 group-hover:text-emerald-300 transition-all group-hover:translate-x-1 sm:mt-3"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Trust Notice */}
        <div className="flex items-center justify-center gap-2 text-xs md:text-sm text-slate-400 text-center px-4">
          <ShieldCheck size={16} className="text-emerald-400 flex-shrink-0" />
          <span>
            <strong className="text-slate-200 font-semibold">
              Reliable &amp; fast customer support.
            </strong>{" "}
            Ready to assist you — anytime needed.
          </span>
        </div>
      </div>

      {/* Live Support Panel Modal */}
      {isChatOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setIsChatOpen(false)}
          />
          <div
            className="relative w-full max-w-md h-[480px] max-h-[85vh] flex flex-col rounded-2xl border border-emerald-500/30 bg-[#0e141c] shadow-2xl z-10 animate-fade-in-up overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-emerald-950/20">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Sparkles size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Live Website Concierge</h4>
                  <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Average response: &lt; 2 minutes</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsChatOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {chatHistory.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${
                    msg.sender === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded-xl px-3.5 py-2.5 text-xs ${
                      msg.sender === "user"
                        ? "bg-emerald-600 text-white"
                        : "bg-white/5 border border-white/10 text-slate-200"
                    }`}
                  >
                    <p>{msg.text}</p>
                    <span className="text-[9px] opacity-60 mt-1 block text-right">
                      {msg.time}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-white/10 bg-black/40 flex gap-2">
              <input
                type="text"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder="Type your question or issue..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs transition-colors flex items-center justify-center cursor-pointer"
              >
                <Send size={13} />
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
