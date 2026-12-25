"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";

interface HeroCanvasProps {
  containerRef: React.RefObject<HTMLElement | null>;
  totalFrames?: number;
}

const START_FRAME = 1;
// 150 frames as strictly requested for 0% -> 1, 100% -> 150
const DEFAULT_TOTAL_FRAMES = 150;
const LERP_FACTOR = 0.12;

function formatFrameUrl(frameNum: number): string {
  const pad = String(frameNum).padStart(3, "0");
  return `/hero-section/ezgif-frame-${pad}.jpg`;
}

export default function HeroCanvas({
  containerRef,
  totalFrames = DEFAULT_TOTAL_FRAMES,
}: HeroCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const targetFrameRef = useRef<number>(1);
  const currentFrameRef = useRef<number>(1);
  const animFrameIdRef = useRef<number>(0);
  const isLoadedRef = useRef<boolean[]>([]);
  const [firstFrameReady, setFirstFrameReady] = useState(false);

  // Find nearest loaded frame to avoid any blank flicker during fast scrubbing
  const getNearestLoadedImage = useCallback((desiredFrame: number): HTMLImageElement | null => {
    const images = imagesRef.current;
    const isLoaded = isLoadedRef.current;

    if (isLoaded[desiredFrame] && images[desiredFrame]) {
      return images[desiredFrame];
    }

    // Search outwards from desired frame
    for (let offset = 1; offset <= totalFrames; offset++) {
      const up = desiredFrame + offset;
      if (up <= totalFrames && isLoaded[up] && images[up]) {
        return images[up];
      }
      const down = desiredFrame - offset;
      if (down >= 1 && isLoaded[down] && images[down]) {
        return images[down];
      }
    }

    return null;
  }, [totalFrames]);

  // Render a specific frame onto canvas with responsive object-fit: cover
  const renderFrame = useCallback((frameIndex: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = getNearestLoadedImage(Math.round(frameIndex));
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const displayWidth = canvas.clientWidth;
    const displayHeight = canvas.clientHeight;

    if (displayWidth === 0 || displayHeight === 0) return;

    const bufferWidth = Math.round(displayWidth * dpr);
    const bufferHeight = Math.round(displayHeight * dpr);

    if (canvas.width !== bufferWidth || canvas.height !== bufferHeight) {
      canvas.width = bufferWidth;
      canvas.height = bufferHeight;
    }

    // Object-fit: cover math
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = bufferWidth / bufferHeight;

    let drawWidth = bufferWidth;
    let drawHeight = bufferHeight;
    let offsetX = 0;
    let offsetY = 0;

    if (canvasRatio > imgRatio) {
      drawHeight = Math.round(bufferWidth / imgRatio);
      offsetY = Math.round((bufferHeight - drawHeight) / 2);
    } else {
      drawWidth = Math.round(bufferHeight * imgRatio);
      offsetX = Math.round((bufferWidth - drawWidth) / 2);
    }

    ctx.fillStyle = "#060908";
    ctx.fillRect(0, 0, bufferWidth, bufferHeight);
    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
  }, [getNearestLoadedImage]);

  // Progressive Preloading
  useEffect(() => {
    imagesRef.current = new Array(totalFrames + 1).fill(null);
    isLoadedRef.current = new Array(totalFrames + 1).fill(false);

    let isMounted = true;

    // Phase 1: High priority load frame 1
    const img1 = new Image();
    img1.src = formatFrameUrl(1);
    img1.onload = () => {
      if (!isMounted) return;
      imagesRef.current[1] = img1;
      isLoadedRef.current[1] = true;
      setFirstFrameReady(true);
      renderFrame(1);
    };

    // Phase 2: Priority batch for initial scroll range (frames 2 to 30)
    const loadBatch = (start: number, end: number, delayMs = 0) => {
      setTimeout(() => {
        if (!isMounted) return;
        for (let i = start; i <= Math.min(end, totalFrames); i++) {
          const img = new Image();
          img.src = formatFrameUrl(i);
          img.onload = () => {
            if (!isMounted) return;
            imagesRef.current[i] = img;
            isLoadedRef.current[i] = true;
          };
        }
      }, delayMs);
    };

    loadBatch(2, 30, 20);

    // Phase 3: Progressive background loading in staggered batches
    const batchSize = 30;
    for (let i = 31; i <= totalFrames; i += batchSize) {
      const start = i;
      const end = Math.min(i + batchSize - 1, totalFrames);
      const delay = 150 + ((i - 31) / batchSize) * 80;
      loadBatch(start, end, delay);
    }

    return () => {
      isMounted = false;
    };
  }, [totalFrames, renderFrame]);

  // Scroll handler to compute target frame based on scroll progress
  useEffect(() => {
    const computeProgress = () => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const totalScroll = container.offsetHeight - window.innerHeight;

      if (totalScroll <= 0) {
        targetFrameRef.current = 1;
        return;
      }

      const scrolled = -rect.top;
      const progress = Math.min(1, Math.max(0, scrolled / totalScroll));

      // 0% scroll -> frame 1, 100% scroll -> totalFrames (150)
      const target = Math.round(START_FRAME + progress * (totalFrames - START_FRAME));
      targetFrameRef.current = Math.min(totalFrames, Math.max(START_FRAME, target));
    };

    window.addEventListener("scroll", computeProgress, { passive: true });
    window.addEventListener("resize", computeProgress, { passive: true });
    computeProgress();

    return () => {
      window.removeEventListener("scroll", computeProgress);
      window.removeEventListener("resize", computeProgress);
    };
  }, [containerRef, totalFrames]);

  // Persistent requestAnimationFrame animation loop with smooth lerp interpolation
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const loop = () => {
      const target = targetFrameRef.current;
      const current = currentFrameRef.current;

      if (prefersReducedMotion) {
        currentFrameRef.current = target;
      } else {
        // Smooth lerp easing toward target frame
        const diff = target - current;
        if (Math.abs(diff) < 0.005) {
          currentFrameRef.current = target;
        } else {
          currentFrameRef.current = current + diff * LERP_FACTOR;
        }
      }

      renderFrame(currentFrameRef.current);
      animFrameIdRef.current = requestAnimationFrame(loop);
    };

    animFrameIdRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animFrameIdRef.current);
    };
  }, [renderFrame]);

  // Re-render on window resize
  useEffect(() => {
    const handleResize = () => {
      renderFrame(currentFrameRef.current);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [renderFrame]);

  return (
    <div className="hero-canvas-wrapper" aria-hidden="true">
      <canvas
        ref={canvasRef}
        className="hero-sequence-canvas"
        style={{
          opacity: firstFrameReady ? 1 : 0,
          transition: "opacity 0.6s ease-in-out",
        }}
      />
    </div>
  );
}
