"use client";

import React, { useEffect, useRef } from "react";
import {
  DungeonWeatherConfig,
  WeatherColorMode,
  WeatherType,
} from "./types";
import { usePortfolio } from "@/context/PortfolioContext";

interface DungeonWeatherBgProps {
  config: DungeonWeatherConfig;
}

interface WeatherParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  alpha: number;
  spin: number;
}

interface SignatureHSL {
  h: number;
  s: number;
  l: number;
}

const POOL_CAPACITY = 800;

const SIGNATURE_PALETTES: Record<WeatherType, SignatureHSL> = {
  rain: { h: 210, s: 25, l: 65 },
  snow: { h: 210, s: 20, l: 96 },
  sandstorm: { h: 38, s: 45, l: 62 },
  volcanic_ash: { h: 18, s: 70, l: 52 },
  void_particles: { h: 272, s: 65, l: 55 },
  crystal_shimmer: { h: 192, s: 90, l: 66 },
  plague_spores: { h: 92, s: 60, l: 45 },
  underwater_bubbles: { h: 202, s: 75, l: 75 },
  fireflies: { h: 96, s: 90, l: 60 },
  falling_leaves: { h: 78, s: 45, l: 48 },
};

function getHue(
  mode: WeatherColorMode,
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

function resetParticle(
  p: WeatherParticle,
  weather: WeatherType,
  w: number,
  h: number,
  scale: number,
  seedInitialLife = false
) {
  p.x = Math.random() * w;
  p.y = Math.random() * h;
  p.vx = 0;
  p.vy = 0;
  p.maxLife = (60 + 120 * Math.random()) / 60;
  p.life = seedInitialLife ? Math.random() * p.maxLife * 0.85 : 0;
  p.size = 2 * scale;
  p.alpha = 0.5 + 0.5 * Math.random();
  p.spin = Math.random() * Math.PI * 2;

  switch (weather) {
    case "rain":
      p.vy = (4 + 3 * Math.random()) * 60;
      p.vx = -60;
      p.size = scale;
      break;
    case "snow":
      p.vy = (0.5 + Math.random()) * 60;
      p.vx = (0.5 * Math.random() - 0.25) * 60;
      p.size = (2 + 2 * Math.random()) * scale;
      break;
    case "sandstorm":
      p.vx = (3 + 2 * Math.random()) * 60;
      p.vy = (Math.random() - 0.5) * 60;
      p.alpha = 0.3;
      break;
    case "volcanic_ash":
      p.vy = (-0.5 - Math.random()) * 60;
      p.vx = (Math.random() - 0.5) * 60;
      p.size = (1 + 2 * Math.random()) * scale;
      break;
    case "void_particles":
      p.vx = (2 * Math.random() - 1) * 60;
      p.vy = (2 * Math.random() - 1) * 60;
      p.size = (1 + 3 * Math.random()) * scale;
      break;
    case "crystal_shimmer":
      p.vx = 0;
      p.vy = 0;
      p.size = scale;
      p.alpha = Math.random();
      break;
    case "plague_spores":
      p.vy = (-0.3 - 0.5 * Math.random()) * 60;
      p.vx = (Math.random() - 0.5) * 60;
      p.size = (2 + 3 * Math.random()) * scale;
      break;
    case "underwater_bubbles":
      p.vy = (-1 - Math.random()) * 60;
      p.vx = (0.3 * Math.random() - 0.15) * 60;
      p.size = (2 + 4 * Math.random()) * scale;
      break;
    case "fireflies":
      p.vx = (Math.random() - 0.5) * 60;
      p.vy = (Math.random() - 0.5) * 60;
      p.size = 2 * scale;
      break;
    case "falling_leaves":
      p.vy = (0.5 + Math.random()) * 60;
      p.vx = (0.5 + Math.random()) * 60;
      p.size = (3 + 3 * Math.random()) * scale;
      break;
  }
}

export function DungeonWeatherBg({ config }: DungeonWeatherBgProps) {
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
    let scale = 1;
    let rafId = 0;
    let last = performance.now();
    let activeWeather: WeatherType = configRef.current.weather;

    const pool: WeatherParticle[] = Array.from(
      { length: POOL_CAPACITY },
      () => ({
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 2,
        size: 2,
        alpha: 0.75,
        spin: 0,
      })
    );

    const initPool = (weather: WeatherType) => {
      activeWeather = weather;
      for (let i = 0; i < POOL_CAPACITY; i++) {
        resetParticle(pool[i], weather, w, h, scale, true);
      }
    };

    const renderFrame = (now: number, stepMotion: boolean) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const tSec = now / 1000;

      const cfg = configRef.current;
      const isDark = themeRef.current === "dark";

      if (cfg.weather !== activeWeather) {
        initPool(cfg.weather);
      }

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = isDark ? "#05060a" : "#faf9f6";
      ctx.fillRect(0, 0, w, h);

      const count = Math.min(
        POOL_CAPACITY,
        Math.max(24, Math.round((cfg.density * w * h) / 4500))
      );
      const windPx = 90 * cfg.wind;
      const sig = SIGNATURE_PALETTES[cfg.weather];

      const colorFn = (tNorm: number, targetL: number, alpha: number) => {
        if (cfg.colorMode === "signature") {
          if (isDark) {
            const lum = Math.min(98, sig.l + (targetL - 60));
            return `hsla(${sig.h}, ${sig.s}%, ${lum}%, ${alpha})`;
          }
          // Light mode adaptation: high-contrast ink/mineral tones against #faf9f6
          const lightLum = Math.max(24, Math.min(52, 92 - sig.l * 0.65));
          const lightSat = Math.min(90, Math.max(35, sig.s));
          return `hsla(${sig.h}, ${lightSat}%, ${lightLum}%, ${Math.min(0.92, alpha * 0.9)})`;
        }

        const hueVal = getHue(cfg.colorMode, cfg.hue, cfg.hue2, tNorm);
        if (isDark) {
          return `hsla(${hueVal}, 90%, ${targetL}%, ${alpha})`;
        }
        const lightLum = Math.max(26, Math.min(50, 88 - targetL * 0.6));
        return `hsla(${hueVal}, 82%, ${lightLum}%, ${Math.min(0.92, alpha * 0.9)})`;
      };

      for (let i = 0; i < count; i++) {
        const p = pool[i];

        if (stepMotion) {
          p.x += (p.vx * cfg.speed + windPx) * dt;
          p.y += p.vy * cfg.speed * dt;
          p.life += dt;

          if (p.x > w) p.x = 0;
          else if (p.x < 0) p.x = w;

          if (p.y > h) p.y = 0;
          else if (p.y < 0) p.y = h;

          if (p.life >= p.maxLife) {
            resetParticle(p, cfg.weather, w, h, scale, false);
          }
        }

        const fadeIn = Math.min(1, p.life / 0.35);
        const fadeOut = Math.min(1, (p.maxLife - p.life) / 0.35);
        const s = p.alpha * fadeIn * fadeOut;
        const o = (p.x / Math.max(1, w) + p.y / Math.max(1, h)) * 0.5;

        switch (cfg.weather) {
          case "rain": {
            ctx.strokeStyle = colorFn(o, 70, s);
            ctx.lineWidth = Math.max(1, p.size);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - 0.012 * windPx, p.y + 6 * p.size);
            ctx.stroke();
            break;
          }
          case "snow": {
            const sway = Math.sin(1.5 * tSec + p.spin) * p.size * 1.5;
            ctx.fillStyle = colorFn(o, 92, s);
            ctx.beginPath();
            ctx.arc(p.x + sway, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case "sandstorm": {
            ctx.fillStyle = colorFn(o, 60, 0.8 * s);
            ctx.fillRect(p.x, p.y, 3 * p.size, p.size);
            break;
          }
          case "volcanic_ash": {
            ctx.fillStyle = colorFn(0.2, 52, s);
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case "void_particles": {
            ctx.globalCompositeOperation = isDark ? "lighter" : "source-over";
            ctx.fillStyle = colorFn(o, 58, s);
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalCompositeOperation = "source-over";
            break;
          }
          case "crystal_shimmer": {
            const twinkle = Math.abs(Math.sin(6 * p.life + p.spin));
            const sz = p.size * (1.5 + 2.5 * twinkle);
            ctx.fillStyle = colorFn(o, 70, s * twinkle);
            ctx.fillRect(p.x - sz / 2, p.y - sz / 2, sz, sz);
            break;
          }
          case "plague_spores": {
            ctx.fillStyle = colorFn(o, 45, 0.7 * s);
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case "underwater_bubbles": {
            ctx.strokeStyle = colorFn(o, 80, s);
            ctx.lineWidth = Math.max(1, 0.3 * p.size);
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.stroke();
            break;
          }
          case "fireflies": {
            const pulse = 0.5 + 0.5 * Math.sin(3 * tSec + p.spin);
            ctx.globalCompositeOperation = isDark ? "lighter" : "source-over";
            const grad = ctx.createRadialGradient(
              p.x,
              p.y,
              0,
              p.x,
              p.y,
              4 * p.size
            );
            grad.addColorStop(0, colorFn(o, 70, s * pulse));
            grad.addColorStop(1, colorFn(o, 60, 0));
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4 * p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalCompositeOperation = "source-over";
            break;
          }
          case "falling_leaves": {
            const angle = 2 * p.life + p.spin;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(angle);
            ctx.fillStyle = colorFn(o, 48, s);
            ctx.fillRect(-0.6 * p.size, -0.4 * p.size, 1.2 * p.size, 0.8 * p.size);
            ctx.restore();
            break;
          }
        }
      }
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
      scale = Math.max(1, Math.min(w, h) / 360);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initPool(configRef.current.weather);
      startOrRedraw();
    };

    redrawRef.current = startOrRedraw;
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    const handleVisibility = () => {
      isVisible = document.visibilityState === "visible";
      startOrRedraw();
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reduceMotion = e.matches;
      startOrRedraw();
    };

    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      redrawRef.current = () => {};
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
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
