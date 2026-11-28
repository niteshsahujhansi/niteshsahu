"use client";

import React, { useEffect, useRef } from "react";
import { ParallaxColorMode, ParallaxDepthConfig } from "./types";
import { usePortfolio } from "@/context/PortfolioContext";

interface ParallaxDepthBgProps {
  config: ParallaxDepthConfig;
}

interface DepthLayer {
  depth: number;
  sizeMul: number;
  speedMul: number;
  alpha: number;
  glow: number;
}

interface Mote {
  baseX: number;
  y: number;
  size: number;
  speedY: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  t: number;
  layer: 0 | 1 | 2;
}

const LAYERS: readonly [DepthLayer, DepthLayer, DepthLayer] = [
  { depth: 0.18, sizeMul: 0.65, speedMul: 0.4, alpha: 0.4, glow: 3.4 },
  { depth: 0.5, sizeMul: 1, speedMul: 0.7, alpha: 0.62, glow: 2.6 },
  { depth: 1, sizeMul: 1.7, speedMul: 1, alpha: 0.9, glow: 1.8 },
];

function getHue(
  mode: ParallaxColorMode,
  hue: number,
  hue2: number,
  t: number
): number {
  if (mode === "rainbow") {
    return (((360 * t) % 360) + 360) % 360;
  }
  if (mode === "dual") {
    const clampedT = Math.max(0, Math.min(1, t));
    const delta = ((((hue2 - hue) % 360) + 540) % 360) - 180;
    return (((hue + delta * clampedT) % 360) + 360) % 360;
  }
  return ((hue % 360) + 360) % 360;
}

export function ParallaxDepthBg({ config }: ParallaxDepthBgProps) {
  const { theme } = usePortfolio();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Keep latest live parameters in a ref so slider adjustments don't respawn existing motes unnecessarily
  const configRef = useRef(config);
  const themeRef = useRef(theme);
  const redrawRef = useRef<() => void>(() => {});
  useEffect(() => {
    configRef.current = config;
    redrawRef.current();
  }, [config]);
  useEffect(() => {
    themeRef.current = theme;
    redrawRef.current();
  }, [theme]);

  const countClamp = Math.max(10, Math.min(220, Math.round(config.count)));

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;
    let isVisible = document.visibilityState === "visible";

    let width = 0;
    let height = 0;
    let dpr = 1;
    let motes: Mote[] = [];
    let rafId = 0;
    let last = performance.now();

    let tx = 0;
    let ty = 0;
    let px = 0;
    let py = 0;

    const buildMotes = () => {
      const total = Math.max(
        10,
        Math.min(
          260,
          Math.round((width * height * countClamp) / 240000 + 0.5 * countClamp)
        )
      );

      motes = [];
      for (let i = 0; i < total; i++) {
        const frac = i / total;
        const layerIdx: 0 | 1 | 2 = frac < 0.45 ? 0 : frac < 0.78 ? 1 : 2;
        const layer = LAYERS[layerIdx];
        motes.push({
          baseX: Math.random() * width,
          y: Math.random() * (height + 80) - 40,
          size: (2 + 4 * Math.random()) * layer.sizeMul,
          speedY: (14 + 22 * Math.random()) * layer.speedMul,
          driftAmp: (8 + 22 * Math.random()) * layer.sizeMul,
          driftFreq: 0.2 + 0.6 * Math.random(),
          phase: Math.random() * Math.PI * 2,
          t: Math.random(),
          layer: layerIdx,
        });
      }
    };

    const renderFrame = (now: number, stepMotion: boolean) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const u = now / 1000;

      const cfg = configRef.current;
      const isDark = themeRef.current === "dark";

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = isDark ? "#05060a" : "#faf9f6";
      ctx.fillRect(0, 0, width, height);

      if (stepMotion) {
        const lerpAlpha = Math.min(1, 3 * dt);
        px += (tx - px) * lerpAlpha;
        py += (ty - py) * lerpAlpha;
      } else {
        px = 0;
        py = 0;
      }

      ctx.globalCompositeOperation = isDark ? "lighter" : "source-over";

      for (let i = 0; i < motes.length; i++) {
        const p = motes[i];
        const layer = LAYERS[p.layer];

        if (stepMotion) {
          p.y -= p.speedY * dt;
          if (p.y < -p.size - 20) {
            p.y = height + p.size + 20;
            p.baseX = Math.random() * width;
          }
        }

        const sway = stepMotion
          ? Math.sin(u * p.driftFreq + p.phase) * p.driftAmp * cfg.drift
          : 0;
        const shift = layer.depth * cfg.separation * 60;
        const drawX = p.baseX + sway - px * shift;
        const drawY = p.y - py * shift * 0.4;

        const h = getHue(cfg.colorMode, cfg.hue, cfg.hue2, p.t);
        const glowRadius = p.size * layer.glow * (isDark ? 1 : 0.9);
        const coreRadius = p.size * (0.45 + 0.12 * p.layer);

        // Pass 1: Soft radial glow halo
        const grad = ctx.createRadialGradient(
          drawX,
          drawY,
          0,
          drawX,
          drawY,
          glowRadius
        );
        if (isDark) {
          grad.addColorStop(0, `hsla(${h}, 90%, 70%, ${(0.5 * layer.alpha).toFixed(3)})`);
          grad.addColorStop(1, "transparent");
        } else {
          grad.addColorStop(0, `hsla(${h}, 84%, 52%, ${(0.28 * layer.alpha).toFixed(3)})`);
          grad.addColorStop(1, "transparent");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(drawX, drawY, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        // Pass 2: Crisp inner core disc
        if (isDark) {
          ctx.globalAlpha = layer.alpha;
          ctx.fillStyle = `hsla(${h}, 95%, ${(70 + 6 * p.layer).toFixed(0)}%, ${layer.alpha.toFixed(3)})`;
        } else {
          ctx.globalAlpha = Math.min(1, layer.alpha * 0.92);
          ctx.fillStyle = `hsla(${h}, 86%, ${(48 - 4 * p.layer).toFixed(0)}%, ${(0.85 * layer.alpha).toFixed(3)})`;
        }
        ctx.beginPath();
        ctx.arc(drawX, drawY, coreRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      ctx.globalCompositeOperation = "source-over";
    };

    const tick = (now: number) => {
      const active = configRef.current.animated && !reduceMotion && isVisible;
      renderFrame(now, active);
      if (active) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startOrRedraw = () => {
      if (configRef.current.animated && !reduceMotion && isVisible) {
        if (rafId === 0) {
          last = performance.now();
          rafId = window.requestAnimationFrame(tick);
        }
      } else {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        renderFrame(performance.now(), false);
      }
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildMotes();
      startOrRedraw();
    };

    const resizeObserver = new ResizeObserver(resize);
    redrawRef.current = startOrRedraw;
    resizeObserver.observe(container);
    resize();

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      tx = (x / rect.width - 0.5) * 2;
      ty = (y / rect.height - 0.5) * 2;
    };

    const handlePointerReset = () => {
      tx = 0;
      ty = 0;
    };

    const handleVisibility = () => {
      isVisible = document.visibilityState === "visible";
      startOrRedraw();
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reduceMotion = e.matches;
      startOrRedraw();
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", handlePointerReset);
    window.addEventListener("pointerup", handlePointerReset);
    window.addEventListener("pointercancel", handlePointerReset);
    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      redrawRef.current = () => {};
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerMove);
      document.documentElement.removeEventListener("mouseleave", handlePointerReset);
      window.removeEventListener("pointerup", handlePointerReset);
      window.removeEventListener("pointercancel", handlePointerReset);
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, [countClamp]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#faf9f6] dark:bg-[#05060a] transition-colors duration-300"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
