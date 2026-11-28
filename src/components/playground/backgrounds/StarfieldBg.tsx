"use client";

import React, { useEffect, useRef } from "react";
import { StarDensity, StarfieldConfig } from "./types";
import { usePortfolio } from "@/context/PortfolioContext";
import "./backgrounds.css";

interface StarfieldBgProps {
  config: StarfieldConfig;
}

interface Star {
  x: number;
  y: number;
  depth: number;
  radius: number;
  baseAlpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  driftX: number;
  driftY: number;
  toneIndex: 0 | 1 | 2;
  hasCrossFlare: boolean;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
}

const DENSITY_MULTIPLIER: Record<StarDensity, number> = {
  sparse: 0.6,
  balanced: 1.0,
  dense: 1.55,
};

export function StarfieldBg({ config }: StarfieldBgProps) {
  const { theme } = usePortfolio();
  const shellRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const shell = shellRef.current;
    const canvas = canvasRef.current;
    if (!shell || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let stars: Star[] = [];
    let shootingStar: ShootingStar | null = null;
    let nextShootTime = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const margin = 48;
    const pointer = {
      x: 0,
      y: 0,
      targetNormX: 0,
      targetNormY: 0,
      normX: 0,
      normY: 0,
      active: false,
    };

    const buildStars = () => {
      const area = Math.max(1, width * height);
      const baseCount = Math.round((area / 9200) * DENSITY_MULTIPLIER[config.density]);
      const count = Math.max(45, Math.min(340, baseCount));

      stars = [];
      for (let i = 0; i < count; i++) {
        // Bias more stars toward deep background for realistic sky depth
        const depth = 0.2 + Math.pow(Math.random(), 1.35) * 0.8;
        const radius = 0.55 + depth * 1.45;
        const baseAlpha = 0.22 + depth * 0.62;
        const roll = Math.random();
        const toneIndex: 0 | 1 | 2 = roll < 0.68 ? 0 : roll < 0.87 ? 1 : 2;

        stars.push({
          x: -margin + Math.random() * (width + margin * 2),
          y: -margin + Math.random() * (height + margin * 2),
          depth,
          radius,
          baseAlpha,
          twinklePhase: Math.random() * Math.PI * 2,
          // Gentle slow sinusoidal twinkle (~5s to 12s period, WCAG 2.3.1 safe)
          twinkleSpeed: 0.5 + Math.random() * 0.85,
          driftX: (0.008 + Math.random() * 0.012) * depth,
          driftY: -(0.014 + Math.random() * 0.022) * depth,
          toneIndex,
          hasCrossFlare: depth > 0.86 && Math.random() > 0.55,
        });
      }
    };

    const getPalette = () => {
      const isDark = theme === "dark";
      const isCosmic = config.atmosphere === "cosmic";

      if (isDark) {
        return {
          tones: isCosmic
            ? ["248, 250, 252", "186, 230, 253", "253, 230, 138"]
            : ["244, 244, 245", "203, 213, 225", "226, 232, 240"],
          linkRgb: isCosmic ? "165, 180, 252" : "226, 232, 240",
          pointerHaloRgb: isCosmic ? "129, 140, 248" : "226, 232, 240",
          shootRgb: "248, 250, 252",
          alphaBoost: isCosmic ? 1.05 : 0.88,
        };
      }

      // Celestial Star Chart in Light Mode
      return {
        tones: isCosmic
          ? ["24, 24, 27", "49, 46, 129", "15, 118, 110"]
          : ["24, 24, 27", "51, 65, 85", "71, 85, 105"],
        linkRgb: isCosmic ? "67, 56, 202" : "63, 63, 70",
        pointerHaloRgb: isCosmic ? "79, 70, 229" : "39, 39, 42",
        shootRgb: "39, 39, 42",
        alphaBoost: isCosmic ? 0.72 : 0.62,
      };
    };

    const spawnShootingStar = (now: number) => {
      const startX = width * (0.15 + Math.random() * 0.7);
      const startY = height * (0.05 + Math.random() * 0.35);
      const angle = Math.PI * (0.16 + Math.random() * 0.14);
      const speed = 460 + Math.random() * 220;
      shootingStar = {
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 85 + Math.random() * 65,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.35,
      };
      const delay =
        config.atmosphere === "cosmic"
          ? 3800 + Math.random() * 3000
          : 7500 + Math.random() * 4500;
      nextShootTime = now + delay;
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const palette = getPalette();
      const isDark = theme === "dark";
      const animateSky = config.animated && !reduceMotion;
      const enableParallax = config.cursorMode !== "off" && !reduceMotion;
      const enableConstellations = config.cursorMode === "constellations";

      ctx.clearRect(0, 0, width, height);

      // Smoothly interpolate pointer parallax offset
      if (enableParallax) {
        const ease = 0.065;
        pointer.normX += (pointer.targetNormX - pointer.normX) * ease;
        pointer.normY += (pointer.targetNormY - pointer.normY) * ease;
      } else {
        pointer.normX = 0;
        pointer.normY = 0;
      }

      const maxParallax = 34;
      const wrapW = width + margin * 2;
      const wrapH = height + margin * 2;

      const projected: {
        sx: number;
        sy: number;
        star: Star;
        alpha: number;
        distToPointer: number;
      }[] = [];

      const constellationRadius = 165;
      const nearStars: number[] = [];

      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];

        if (animateSky) {
          star.x += star.driftX * (dt * 60);
          star.y += star.driftY * (dt * 60);
          star.twinklePhase += star.twinkleSpeed * dt;

          if (star.x > width + margin) star.x -= wrapW;
          if (star.x < -margin) star.x += wrapW;
          if (star.y < -margin) star.y += wrapH;
          if (star.y > height + margin) star.y -= wrapH;
        }

        const parallaxScale = star.depth * maxParallax;
        const sx = star.x - pointer.normX * parallaxScale;
        const sy = star.y - pointer.normY * parallaxScale;

        // Skip out-of-bounds stars
        if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) {
          continue;
        }

        const twinkle = animateSky
          ? 0.78 + 0.22 * Math.sin(star.twinklePhase)
          : 0.92;
        const distToPointer = pointer.active
          ? Math.hypot(sx - pointer.x, sy - pointer.y)
          : Infinity;
        const proximity =
          distToPointer < constellationRadius
            ? 1 - distToPointer / constellationRadius
            : 0;

        const alpha = Math.min(
          0.95,
          star.baseAlpha * twinkle * palette.alphaBoost + proximity * 0.28
        );

        const idx = projected.length;
        projected.push({ sx, sy, star, alpha, distToPointer });

        if (enableConstellations && pointer.active && distToPointer < constellationRadius) {
          nearStars.push(idx);
        }
      }

      // Draw subtle constellation links near cursor
      if (enableConstellations && pointer.active && nearStars.length > 0) {
        // Subtle pointer celestial aura
        const haloGrad = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          constellationRadius
        );
        haloGrad.addColorStop(
          0,
          `rgba(${palette.pointerHaloRgb}, ${isDark ? 0.08 : 0.05})`
        );
        haloGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = haloGrad;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, constellationRadius, 0, Math.PI * 2);
        ctx.fill();

        const neighborMaxDist = 110;
        ctx.lineWidth = 0.9;

        for (let i = 0; i < nearStars.length; i++) {
          const a = projected[nearStars[i]];
          const pFalloff = 1 - a.distToPointer / constellationRadius;

          // Subtle link from cursor to nearest brightest stars
          if (a.distToPointer < 120 && a.star.depth > 0.45) {
            const cursorLineAlpha = pFalloff * (isDark ? 0.24 : 0.18);
            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(a.sx, a.sy);
            ctx.strokeStyle = `rgba(${palette.linkRgb}, ${cursorLineAlpha.toFixed(3)})`;
            ctx.stroke();
          }

          // Star-to-star constellation edges (capped per star to keep geometry clean)
          let links = 0;
          for (let j = i + 1; j < nearStars.length && links < 3; j++) {
            const b = projected[nearStars[j]];
            const d = Math.hypot(a.sx - b.sx, a.sy - b.sy);
            if (d < neighborMaxDist) {
              const bFalloff = 1 - b.distToPointer / constellationRadius;
              const edgeStrength =
                (1 - d / neighborMaxDist) * Math.min(pFalloff, bFalloff);
              const lineAlpha = edgeStrength * (isDark ? 0.42 : 0.3);
              if (lineAlpha > 0.02) {
                ctx.beginPath();
                ctx.moveTo(a.sx, a.sy);
                ctx.lineTo(b.sx, b.sy);
                ctx.strokeStyle = `rgba(${palette.linkRgb}, ${lineAlpha.toFixed(3)})`;
                ctx.stroke();
                links++;
              }
            }
          }
        }
      }

      // Draw stars
      for (let i = 0; i < projected.length; i++) {
        const { sx, sy, star, alpha, distToPointer } = projected[i];
        const rgb = palette.tones[star.toneIndex];
        const proximity =
          enableConstellations && pointer.active && distToPointer < constellationRadius
            ? 1 - distToPointer / constellationRadius
            : 0;
        const r = star.radius + proximity * 0.75;

        // Soft halo on brighter foreground stars in dark mode
        if (isDark && (star.depth > 0.72 || proximity > 0.25)) {
          const glowR = r * 3.4;
          const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, glowR);
          glow.addColorStop(0, `rgba(${rgb}, ${(alpha * 0.35).toFixed(3)})`);
          glow.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(sx, sy, glowR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Core star point
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.fill();

        // Delicate 4-point celestial cross flare on brightest anchor stars
        if (star.hasCrossFlare) {
          const flareLen = r * (3.2 + proximity * 1.4);
          ctx.strokeStyle = `rgba(${rgb}, ${(alpha * 0.32).toFixed(3)})`;
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(sx - flareLen, sy);
          ctx.lineTo(sx + flareLen, sy);
          ctx.moveTo(sx, sy - flareLen);
          ctx.lineTo(sx, sy + flareLen);
          ctx.stroke();
        }
      }

      // Optional rare shooting star
      if (animateSky) {
        if (!shootingStar && now >= nextShootTime) {
          spawnShootingStar(now);
        }
        if (shootingStar) {
          shootingStar.x += shootingStar.vx * dt;
          shootingStar.y += shootingStar.vy * dt;
          shootingStar.life += dt;

          const progress = shootingStar.life / shootingStar.maxLife;
          if (progress >= 1) {
            shootingStar = null;
          } else {
            const fade = Math.sin(progress * Math.PI);
            const mag = Math.hypot(shootingStar.vx, shootingStar.vy) || 1;
            const tailX =
              shootingStar.x - (shootingStar.vx / mag) * shootingStar.length;
            const tailY =
              shootingStar.y - (shootingStar.vy / mag) * shootingStar.length;

            const grad = ctx.createLinearGradient(
              tailX,
              tailY,
              shootingStar.x,
              shootingStar.y
            );
            grad.addColorStop(0, `rgba(${palette.shootRgb}, 0)`);
            grad.addColorStop(
              1,
              `rgba(${palette.shootRgb}, ${(fade * (isDark ? 0.65 : 0.42)).toFixed(3)})`
            );

            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(tailX, tailY);
            ctx.lineTo(shootingStar.x, shootingStar.y);
            ctx.stroke();
          }
        }
      } else {
        shootingStar = null;
      }

      // Keep animating when sky motion is active or parallax is easing toward target
      const parallaxSettling =
        enableParallax &&
        (Math.abs(pointer.targetNormX - pointer.normX) > 0.002 ||
          Math.abs(pointer.targetNormY - pointer.normY) > 0.002);

      if (animateSky || parallaxSettling) {
        rafId = window.requestAnimationFrame(drawFrame);
      } else {
        rafId = 0;
      }
    };

    const ensureLoop = () => {
      if (rafId === 0) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const resize = () => {
      const rect = shell.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStars();
      nextShootTime =
        performance.now() +
        (config.atmosphere === "cosmic" ? 2400 : 5200);
      lastTime = performance.now();
      drawFrame(lastTime);
      if (config.animated && !reduceMotion) {
        ensureLoop();
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(shell);
    resize();

    const handlePointerMove = (e: PointerEvent) => {
      const rect = shell.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.targetNormX = (pointer.x / rect.width - 0.5) * 2;
      pointer.targetNormY = (pointer.y / rect.height - 0.5) * 2;
      pointer.active = true;

      if (reduceMotion || (!config.animated && config.cursorMode === "constellations")) {
        drawFrame(performance.now());
      }
      if (!reduceMotion && (config.animated || config.cursorMode !== "off")) {
        ensureLoop();
      }
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.targetNormX = 0;
      pointer.targetNormY = 0;
      if (reduceMotion) {
        drawFrame(performance.now());
      } else if (config.cursorMode !== "off") {
        ensureLoop();
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reduceMotion = e.matches;
      drawFrame(performance.now());
      if (!reduceMotion && config.animated) {
        ensureLoop();
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", handlePointerLeave);
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener("mouseleave", handlePointerLeave);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, [config.density, config.cursorMode, config.atmosphere, config.animated, theme]);

  return (
    <div
      ref={shellRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-exp-starfield-shell transition-colors duration-300"
    >
      {config.atmosphere === "cosmic" && (
        <div className="absolute inset-0 bg-exp-starfield-nebula" />
      )}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 block"
      />
    </div>
  );
}
