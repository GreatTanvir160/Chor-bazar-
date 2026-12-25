"use client";

import React, { useEffect, useRef } from "react";

interface CyberDotGridProps {
  className?: string;
  dotSpacing?: number;
  baseDotColor?: string;
  accentDotColor?: string;
  glowColor?: string;
}

export default function CyberDotGrid({
  className = "hero-dot-grid",
  dotSpacing = 36,
  baseDotColor = "rgba(255, 255, 255, 0.25)",
  accentDotColor = "rgba(255, 255, 255, 0.85)",
  glowColor = "rgba(52, 211, 153, 0.35)", // Subtle emerald glow matching Solar
}: CyberDotGridProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    // Deterministic random generator for fixed accent dot locations
    const isAccent = (col: number, row: number) => {
      // Create a pseudo-random yet stable constellation pattern like the screenshot
      const hash = Math.sin(col * 12.9898 + row * 78.233) * 43758.5453;
      return (hash - Math.floor(hash)) > 0.88;
    };

    const handleResize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.scale(dpr, dpr);
      draw();
    };

    let tick = 0;
    const draw = () => {
      if (!ctx || width === 0 || height === 0) return;

      ctx.clearRect(0, 0, width, height);

      const mouse = mouseRef.current;
      const hoverRadius = 140;

      const cols = Math.ceil(width / dotSpacing) + 1;
      const rows = Math.ceil(height / dotSpacing) + 1;
      const offsetX = (width % dotSpacing) / 2;
      const offsetY = (height % dotSpacing) / 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * dotSpacing;
          const y = offsetY + r * dotSpacing;

          const dx = mouse.active ? mouse.x - x : 9999;
          const dy = mouse.active ? mouse.y - y : 9999;
          const dist = Math.sqrt(dx * dx + dy * dy);

          const accent = isAccent(c, r);

          let radius = accent ? 2.2 : 1.2;
          let alpha = accent ? 0.8 : 0.22;
          let isHovered = false;

          // Mouse proximity effect
          if (mouse.active && dist < hoverRadius) {
            isHovered = true;
            const factor = 1 - dist / hoverRadius;
            radius += factor * 1.8;
            alpha = Math.min(1, alpha + factor * 0.7);
          }

          // Gentle ambient twinkle on accent dots
          if (accent && !isHovered) {
            const twinkle = Math.sin(tick * 0.03 + c * 0.5 + r * 0.3) * 0.15;
            alpha = Math.max(0.4, Math.min(1, alpha + twinkle));
          }

          // Draw dot
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);

          if (isHovered) {
            ctx.fillStyle = "#ffffff";
            ctx.shadowColor = glowColor;
            ctx.shadowBlur = 8;
          } else if (accent) {
            ctx.fillStyle = accentDotColor;
            ctx.shadowColor = "rgba(255, 255, 255, 0.4)";
            ctx.shadowBlur = 4;
          } else {
            ctx.fillStyle = baseDotColor;
            ctx.shadowColor = "transparent";
            ctx.shadowBlur = 0;
          }

          ctx.fill();
        }
      }
    };

    const loop = () => {
      tick++;
      draw();
      animId = requestAnimationFrame(loop);
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
    };

    const onMouseLeave = () => {
      mouseRef.current.active = false;
    };

    // Attach mouse listeners to window/parent
    window.addEventListener("resize", handleResize);
    canvas.parentElement?.addEventListener("mousemove", onMouseMove);
    canvas.parentElement?.addEventListener("mouseleave", onMouseLeave);

    handleResize();
    loop();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      canvas.parentElement?.removeEventListener("mousemove", onMouseMove);
      canvas.parentElement?.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [dotSpacing, baseDotColor, accentDotColor, glowColor]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 2,
      }}
    />
  );
}
