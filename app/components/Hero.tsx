"use client";

import React, { useEffect, useState } from "react";
import CyberDotGrid from "./CyberDotGrid";

/* ─── Brand SVG Icons ─── */
const BrandIcons: Record<string, React.ReactNode> = {
  Canva: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="#00C4CC">
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm3.6 16.08c-.48.72-1.32 1.2-2.28 1.2-1.56 0-3-1.32-3.84-3.36-.72-1.68-1.08-3.72-1.08-5.52 0-1.44.36-2.52 1.08-3.12.48-.36 1.08-.6 1.68-.6.96 0 1.68.48 2.04 1.32.12.36.24.84.24 1.32 0 .36-.12.6-.36.72-.24.12-.48.12-.6 0-.24-.24-.36-.72-.48-1.2-.12-.36-.36-.6-.72-.6s-.72.24-.96.72c-.36.6-.48 1.56-.48 2.64 0 2.16.48 4.32 1.32 5.88.6 1.08 1.32 1.68 2.04 1.68.48 0 .84-.24 1.08-.6.12-.24.36-.24.48-.12.24.12.24.48-.12.72z"/>
    </svg>
  ),
  Duolingo: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="#58CC02">
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm-1.5 6c.828 0 1.5.672 1.5 1.5S11.328 9 10.5 9 9 8.328 9 7.5 9.672 6 10.5 6zm3 0c.828 0 1.5.672 1.5 1.5S14.328 9 13.5 9 12 8.328 12 7.5 12.672 6 13.5 6zM12 18c-2.485 0-4.5-2.015-4.5-4.5h9c0 2.485-2.015 4.5-4.5 4.5z"/>
    </svg>
  ),
  Spotify: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="#1DB954">
      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
    </svg>
  ),
  Netflix: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="#E50914">
      <path d="M5.398 0v24l6.735-2.153V0H5.398zm6.867 0v21.847L18.602 24V0h-6.337zM5.398 0l6.868 24h6.336L11.734 0H5.398z"/>
    </svg>
  ),
  "Disney+": (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="#113CCF">
      <path d="M2.2 14.6c-.1.1-.1.3 0 .4.5.7 2 2.2 5.2 2.2 4.1 0 7.5-2.7 8.9-5.5.2-.4 0-.8-.3-.8h-2.1c-.2 0-.3.1-.4.3-.8 1.5-2.8 3.2-5.4 3.2-1.4 0-2.4-.4-3-.8-.1-.1-.3 0-.3.1v.9zm19.6-5.3c-.1-.3-.4-.5-.7-.3-1.5.8-3.4 1.2-5.4 1.2-4.4 0-7.7-2.4-7.7-4.4 0-.5.2-1 .7-1.4.2-.2.1-.5-.1-.6C7.8 3.2 6.8 3 5.8 3 2.6 3 0 5.7 0 9c0 3.1 2.4 5.6 5.4 5.9h.2c.2 0 .3-.1.4-.3.1-.3 0-.6-.3-.7C3.4 13.2 2 11.3 2 9c0-2.1 1.6-3.8 3.6-3.8.3 0 .7 0 1 .1-1.1.9-1.5 2-1.5 3 0 3.5 4.4 6.3 9.5 6.3 2.5 0 4.7-.5 6.6-1.5.3-.2.5-.4.5-.8l.1-3z"/>
    </svg>
  ),
  "Prime Video": (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="#00A8E1">
      <path d="M1.625 17.527c-.109.239.084.522.347.432C5.625 16.385 10.125 15.5 15 16c1.875.188 3.9.797 5.625 1.528.328.14.703-.094.703-.453V16.5c0-.156-.078-.313-.234-.406C19.031 14.969 16.875 14.25 15 14c-4.922-.656-9.188.25-13.125 2.25-.094.047-.203.156-.25.277zM22 13.5v-.953c0-.484-.313-.906-.766-1.031L12.5 9.062c-.156-.047-.328-.047-.5 0L3.266 11.516A1.07 1.07 0 0 0 2.5 12.547V13.5c0 .281.234.5.5.5h.156l8.344-2.25 8.344 2.25H20c.266 0 .5-.219.5-.5z"/>
    </svg>
  ),
  Max: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="#ffffff">
      <path d="M4 7h2.8l2 4 2-4H13.6v10H11.5v-5.6l-1.9 3.8H8.4L6.5 11.4V17H4V7zm10.8 10h2.4l.7-2h3l.7 2H24L20.8 7h-2.8l-3.2 10zm3.8-4l.9-2.6.9 2.6h-1.8z"/>
    </svg>
  ),
  YouTube: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="#FF0000">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
  ),
  Crunchyroll: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="#F47521">
      <path d="M2.933 13.467a10.08 10.08 0 1 1 7.6 7.6 6.667 6.667 0 1 0-7.6-7.6zM12 3.2a8.8 8.8 0 1 0 0 17.6A8.8 8.8 0 0 0 12 3.2zm2.4 11.2a3.6 3.6 0 1 1 0-7.2 3.6 3.6 0 0 1 0 7.2z"/>
    </svg>
  ),
};

const BRANDS = [
  "Canva", "Duolingo", "Spotify", "Netflix", "Disney+", "Prime Video", "Max", "YouTube", "Crunchyroll",
];

/* ─── Recent Purchase Toast ─── */
function RecentPurchase() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="hero-recent-purchase">
      <span className="hero-recent-dot" />
      <span className="hero-recent-label">RECENT PURCHASE</span>
      <span className="hero-recent-live">• LIVE</span>
    </div>
  );
}

/* ─── Changing Text Phrases ─── */
const CHANGING_PHRASES = [
  "in seconds, not days.",
  "with instant delivery.",
  "with full warranty.",
  "at unbeatable prices.",
  "24/7 automatically.",
];

/* ─── Main Hero Component ─── */
export default function Hero() {
  const [isVisible, setIsVisible] = useState(false);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 80);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimating(true);
      setTimeout(() => {
        setPhraseIndex((prev) => (prev + 1) % CHANGING_PHRASES.length);
        setAnimating(false);
      }, 320);
    }, 2800);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="hero-section" id="hero">
      {/* Dynamic Background layers */}
      <CyberDotGrid />
      <div className="hero-ambient-glow" />
      <div className="hero-bg-image" />
      <div className="hero-gradient-overlay" />

      {/* Centered Content with High-End Styling */}
      <div
        className="hero-content hero-content-centered"
        style={{
          position: "relative",
          zIndex: 10,
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? "translateY(0)" : "translateY(24px)",
          transition: "all 0.85s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        {/* Animated Top Sale Pill */}
        <div className="hero-top-badge">
          <span className="hero-badge-live-dot" />
          <span className="hero-badge-tag">SALE IS ON</span>
          <span className="hero-badge-sep">•</span>
          <span className="hero-badge-desc">
            Use code <span className="hero-badge-code">FLASH20</span> for 20% OFF
          </span>
        </div>

        {/* Main Heading with Solid Gradient Green Changing Text */}
        <h1 className="hero-heading">
          Premium accounts, delivered <br />
          <span className="hero-accent-wrapper">
            <span
              key={phraseIndex}
              className={`hero-heading-accent ${animating ? "hero-text-exit" : "hero-text-enter"}`}
            >
              {CHANGING_PHRASES[phraseIndex]}
            </span>
          </span>
        </h1>

        {/* Subtitle */}
        <p className="hero-subtitle">
          Streaming, gaming and AI accounts for a fraction of the official price
          — every one checked before it ships, backed by a warranty, and
          delivered to you within seconds after paying.
        </p>

        {/* CTA Buttons with Modern Shimmer Effects */}
        <div className="hero-cta-row">
          <a href="/products" className="hero-btn-shop">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span>Shop Now</span>
            <span className="hero-btn-arrow">→</span>
          </a>

          <a
            href="https://discord.gg/solarmarketplace"
            target="_blank"
            rel="noopener noreferrer"
            className="hero-btn-discord"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286z" />
            </svg>
            <span>Join Discord</span>
            <span className="hero-btn-arrow">→</span>
          </a>
        </div>

        {/* Trust Badges */}
        <div className="hero-trust-row">
          <span className="hero-trust-item">
            <span className="hero-trust-dot" />
            Instant Delivery
          </span>
          <span className="hero-trust-item">
            <span className="hero-trust-dot" />
            Secure Payments
          </span>
          <span className="hero-trust-item">
            <span className="hero-trust-dot" />
            24/7 Support
          </span>
        </div>
      </div>

      {/* Brand Ticker Marquee */}
      <div className="hero-brands-ticker">
        <RecentPurchase />
        <div className="hero-brands-mask">
          <div className="hero-brands-track">
            {[...BRANDS, ...BRANDS, ...BRANDS].map((brand, i) => (
              <div className="hero-brand-item" key={i}>
                <span className="hero-brand-icon">{BrandIcons[brand]}</span>
                <span className="hero-brand-name">{brand}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
