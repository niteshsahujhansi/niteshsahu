"use client";

import React, { useEffect, useRef } from "react";
import { WarpColorMode, WarpFieldConfig } from "./types";
import { usePortfolio } from "@/context/PortfolioContext";

interface WarpFieldBgProps {
  config: WarpFieldConfig;
}

interface WarpStar {
  x: number;
  y: number;
  z: number;
  px: number;
  py: number;
  jitter: number;
  hueOff: number;
}

const POOL_CAPACITY = 2000;

function getHue(
  mode: WarpColorMode,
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

export function WarpFieldBg({ config }: WarpFieldBgProps) {
  const { theme } = usePortfolio();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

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

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;
    let isVisible = document.visibilityState === "visible";

    let w = 0;
    let h = 0;
    let dpr = 1;
    let fov = 400;
    let maxZ = 1000;
    let cx = 0;
    let cy = 0;
    let tx = 0;
    let ty = 0;
    let boost = 1;
    let pressing = false;
    let rafId = 0;
    let last = performance.now();

    const pool: WarpStar[] = Array.from({ length: POOL_CAPACITY }, () => ({
      x: 0,
      y: 0,
      z: 100,
      px: 0,
      py: 0,
      jitter: 1,
      hueOff: 0,
    }));

    const project = (star: WarpStar) => ({
      sx: (star.x / star.z) * fov + cx,
      sy: (star.y / star.z) * fov + cy,
    });

    const resetStar = (star: WarpStar) => {
      star.x = (Math.random() - 0.5) * w * 2;
      star.y = (Math.random() - 0.5) * h * 2;
      star.z = Math.random() * w * 1.2 + 0.2 * w;
      star.jitter = 0.5 + 1.2 * Math.random();
      star.hueOff = (Math.random() - 0.5) * 50;
      const { sx, sy } = project(star);
      star.px = sx;
      star.py = sy;
    };

    const initPool = () => {
      for (let i = 0; i < POOL_CAPACITY; i++) {
        resetStar(pool[i]);
      }
    };

    const renderFrame = (now: number, stepMotion: boolean) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const cfg = configRef.current;
      const isDark = themeRef.current === "dark";
      const activeCount = Math.max(200, Math.min(POOL_CAPACITY, Math.round(cfg.count)));

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = isDark ? "#05060a" : "#faf9f6";
      ctx.fillRect(0, 0, w, h);

      if (stepMotion) {
        cx += (tx - cx) * Math.min(1, 3 * dt);
        cy += (ty - cy) * Math.min(1, 3 * dt);
        const targetBoost = pressing ? 6 : 1;
        const boostRate = pressing ? 3.5 * dt : 1.8 * dt;
        boost += (targetBoost - boost) * Math.min(1, boostRate);
      } else {
        cx = 0.5 * w;
        cy = 0.5 * h;
        boost = 1;
      }

      ctx.globalCompositeOperation = isDark ? "lighter" : "source-over";
      ctx.lineCap = "round";

      for (let i = 0; i < activeCount; i++) {
        const star = pool[i];

        const prev = project(star);
        star.px = prev.sx;
        star.py = prev.sy;

        if (stepMotion) {
          star.z -= fov * cfg.speed * boost * star.jitter * dt;
          if (star.z < 1) {
            resetStar(star);
          }
        }

        const { sx, sy } = project(star);
        if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) {
          continue;
        }

        const p = Math.max(0, Math.min(1, 1 - star.z / maxZ));
        const tAngle = Math.atan2(star.y, star.x) / (2 * Math.PI) + 0.5;
        const hDeg = getHue(cfg.colorMode, cfg.hue, cfg.hue2, tAngle) + star.hueOff;

        const color = isDark
          ? `hsla(${hDeg}, ${90 - 55 * p}%, ${60 + 40 * p}%, ${0.25 + 0.75 * p})`
          : `hsla(${hDeg}, ${82 - 20 * p}%, ${58 - 30 * p}%, ${0.25 + 0.72 * p})`;

        if (cfg.streaks) {
          ctx.strokeStyle = color;
          ctx.lineWidth = 0.6 + 2.4 * p;
          ctx.beginPath();
          ctx.moveTo(star.px, star.py);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        } else {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(sx, sy, 0.6 + 2.2 * p, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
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
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      fov = 0.55 * Math.max(w, h);
      maxZ = 1.4 * w;
      cx = 0.5 * w;
      cy = 0.5 * h;
      tx = cx;
      ty = cy;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initPool();
      startOrRedraw();
    };

    redrawRef.current = startOrRedraw;
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      tx = e.clientX - rect.left;
      ty = e.clientY - rect.top;
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        target.closest("button, a, input, select, label, aside, header")
      ) {
        return;
      }
      const rect = container.getBoundingClientRect();
      tx = e.clientX - rect.left;
      ty = e.clientY - rect.top;
      pressing = true;
    };

    const handlePointerUp = () => {
      pressing = false;
    };

    const handlePointerLeave = () => {
      tx = 0.5 * w;
      ty = 0.5 * h;
      pressing = false;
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
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    document.documentElement.addEventListener("mouseleave", handlePointerLeave);
    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      redrawRef.current = () => {};
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      document.documentElement.removeEventListener("mouseleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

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
