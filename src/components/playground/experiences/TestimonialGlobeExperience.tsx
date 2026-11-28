"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePortfolio } from "@/context/PortfolioContext";
import {
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
} from "lucide-react";

export type GlobeSpinDir = "forward" | "reverse";
export type GlobeColorMode = "single" | "dual" | "rainbow";

export interface TestimonialGlobeConfig {
  cards: number;
  spinSpeed: number;
  spinDir: GlobeSpinDir;
  radius: number;
  autoSpin: boolean;
  showLinks: boolean;
  colorMode: GlobeColorMode;
  hue: number;
  hue2: number;
}

export const TESTIMONIAL_GLOBE_DEFAULT: TestimonialGlobeConfig = {
  cards: 7,
  spinSpeed: 12,
  spinDir: "forward",
  radius: 300,
  autoSpin: true,
  showLinks: true,
  colorMode: "dual",
  hue: 200,
  hue2: 280,
};

export interface GlobePreset {
  id: string;
  label: string;
  values: TestimonialGlobeConfig;
}

export const TESTIMONIAL_GLOBE_PRESETS: GlobePreset[] = [
  {
    id: "cyan-drift",
    label: "Cyan Drift",
    values: TESTIMONIAL_GLOBE_DEFAULT,
  },
  {
    id: "ember-reverse",
    label: "Ember Reverse",
    values: {
      cards: 9,
      spinSpeed: 18,
      spinDir: "reverse",
      radius: 340,
      autoSpin: true,
      showLinks: true,
      colorMode: "dual",
      hue: 18,
      hue2: 320,
    },
  },
  {
    id: "calm-spectrum",
    label: "Calm Spectrum",
    values: {
      cards: 5,
      spinSpeed: 6,
      spinDir: "forward",
      radius: 260,
      autoSpin: true,
      showLinks: false,
      colorMode: "rainbow",
      hue: 200,
      hue2: 280,
    },
  },
];

interface TestimonialItem {
  initials: string;
  name: string;
  role: string;
  quote: string;
}

const TESTIMONIALS: TestimonialItem[] = [
  {
    initials: "SC",
    name: "Sarah Chen",
    role: "Product Lead",
    quote:
      "Working with this team felt easy from the first call to launch day.",
  },
  {
    initials: "MR",
    name: "Marcus Rivera",
    role: "Founder",
    quote:
      "They listened closely and turned a rough brief into something we are proud of.",
  },
  {
    initials: "EW",
    name: "Emily Watson",
    role: "Operations Director",
    quote:
      "Clear communication and steady progress, with a result that matched the plan.",
  },
  {
    initials: "JP",
    name: "James Park",
    role: "Marketing Manager",
    quote:
      "Our site finally reflects who we are, and visitors notice the difference.",
  },
  {
    initials: "LT",
    name: "Lisa Thompson",
    role: "Brand Director",
    quote:
      "Every detail got real care, and the timeline held without surprises.",
  },
  {
    initials: "DK",
    name: "David Kim",
    role: "CTO",
    quote:
      "Ideas Realized helped us ship faster than we thought we could.",
  },
  {
    initials: "RA",
    name: "Rachel Adams",
    role: "Engineering Lead",
    quote:
      "The handoff was smooth and the notes made it simple to maintain.",
  },
  {
    initials: "MT",
    name: "Michael Torres",
    role: "Growth Lead",
    quote:
      "They balanced bold design with real usability, and customers stayed longer.",
  },
  {
    initials: "JL",
    name: "Jennifer Liu",
    role: "Design Lead",
    quote:
      "A calm, organized process that respected our budget and our goals.",
  },
];

function computeCardHue(
  mode: GlobeColorMode,
  hue: number,
  hue2: number,
  index: number,
  total: number
): number {
  if (mode === "rainbow") {
    return (((hue + (index / Math.max(1, total)) * 360) % 360) + 360) % 360;
  }
  if (mode === "dual") {
    const t = total <= 1 ? 0 : index / (total - 1);
    const diff = ((((hue2 - hue) % 360) + 540) % 360) - 180;
    return (((hue + diff * t) % 360) + 360) % 360;
  }
  return ((hue % 360) + 360) % 360;
}

interface SpherePoint {
  x: number;
  y: number;
  z: number;
}

function buildFibonacciSphere(count: number): SpherePoint[] {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const points: SpherePoint[] = [];
  for (let i = 0; i < count; i++) {
    // Keep slightly away from exact +/-1 poles so every card rotates naturally
    const y = (1 - (2 * (i + 0.5)) / count) * 0.86;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    points.push({
      x: Math.cos(theta) * r,
      y,
      z: Math.sin(theta) * r,
    });
  }
  return points;
}

function buildNeighborPairs(points: SpherePoint[]): [number, number][] {
  const pairs = new Set<string>();
  const result: [number, number][] = [];
  for (let i = 0; i < points.length; i++) {
    const dists = points
      .map((p, j) => ({
        j,
        d:
          i === j
            ? Infinity
            : Math.hypot(
                points[i].x - p.x,
                points[i].y - p.y,
                points[i].z - p.z
              ),
      }))
      .sort((a, b) => a.d - b.d);

    for (let k = 0; k < Math.min(3, dists.length); k++) {
      const a = Math.min(i, dists[k].j);
      const b = Math.max(i, dists[k].j);
      const key = `${a}-${b}`;
      if (!pairs.has(key)) {
        pairs.add(key);
        result.push([a, b]);
      }
    }
  }
  return result;
}

interface TestimonialGlobeExperienceProps {
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export function TestimonialGlobeExperience({
  isFullscreen,
  onToggleFullscreen,
}: TestimonialGlobeExperienceProps) {
  const { theme } = usePortfolio();
  const [config, setConfig] = useState<TestimonialGlobeConfig>(
    TESTIMONIAL_GLOBE_DEFAULT
  );
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const svgRef = useRef<SVGSVGElement>(null);
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const spokeRefs = useRef<(SVGLineElement | null)[]>([]);
  const coreRef = useRef<HTMLDivElement>(null);

  const configRef = useRef(config);
  const themeRef = useRef(theme);
  const activeIndexRef = useRef(0);

  useEffect(() => {
    configRef.current = config;
  }, [config]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  const cardCount = Math.max(5, Math.min(9, Math.round(config.cards)));
  const visibleTestimonials = TESTIMONIALS.slice(0, cardCount);
  const spherePoints = React.useMemo(
    () => buildFibonacciSphere(cardCount),
    [cardCount]
  );
  const neighborPairs = React.useMemo(
    () => buildNeighborPairs(spherePoints),
    [spherePoints]
  );

  // Rotation & interaction physics state
  const physicsRef = useRef({
    rotY: 0.4,
    rotX: 0.14,
    velY: 0,
    velX: 0,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    lastX: 0,
    lastY: 0,
    dragMoved: false,
    targetRotY: null as number | null,
    targetRotX: null as number | null,
  });

  const focusCard = useCallback(
    (index: number) => {
      const p = spherePoints[index];
      if (!p) return;
      const phys = physicsRef.current;

      // Rotate point (p.x, p.y, p.z) around Y by rotY then X by rotX so it faces +Z (0, 0, 1)
      const desiredY = -Math.atan2(p.x, p.z);
      let deltaY = (desiredY - phys.rotY) % (Math.PI * 2);
      if (deltaY > Math.PI) deltaY -= Math.PI * 2;
      if (deltaY < -Math.PI) deltaY += Math.PI * 2;

      const desiredX = Math.asin(Math.max(-0.85, Math.min(0.85, p.y)));

      phys.targetRotY = phys.rotY + deltaY;
      phys.targetRotX = desiredX;
      phys.velY = 0;
      phys.velX = 0;
      activeIndexRef.current = index;
      setActiveIndex(index);
    },
    [spherePoints]
  );

  const randomize = useCallback(() => {
    const modes: GlobeColorMode[] = ["single", "dual", "rainbow"];
    const dirs: GlobeSpinDir[] = ["forward", "reverse"];
    setConfig((prev) => ({
      ...prev,
      cards: 5 + Math.floor(Math.random() * 5),
      spinSpeed: Math.floor(Math.random() * 41),
      spinDir: dirs[Math.floor(Math.random() * dirs.length)],
      radius: 220 + Math.floor(Math.random() * 17) * 10,
      showLinks: Math.random() > 0.2,
      colorMode: modes[Math.floor(Math.random() * modes.length)],
      hue: Math.floor(Math.random() * 360),
      hue2: Math.floor(Math.random() * 360),
    }));
  }, []);

  // Hotkey `R` to randomize
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        randomize();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [randomize]);

  // 3D CSS sphere animation loop
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const cfg = configRef.current;
      const isDark = themeRef.current === "dark";
      const phys = physicsRef.current;
      const stage = stageRef.current;

      if (stage) {
        const w = stage.clientWidth;
        const h = stage.clientHeight;
        const cx = w * 0.5;
        const cy = h * 0.5;

        // Responsive radius fit on smaller viewports while honoring slider
        const effectiveRadius = Math.min(
          cfg.radius,
          Math.max(155, Math.min(w, h) * 0.42)
        );
        const perspective = 920;

        if (!phys.dragging) {
          if (phys.targetRotY !== null && phys.targetRotX !== null) {
            const ease = reduceMotion ? 1 : Math.min(1, 7.5 * dt);
            phys.rotY += (phys.targetRotY - phys.rotY) * ease;
            phys.rotX += (phys.targetRotX - phys.rotX) * ease;
            if (
              Math.abs(phys.targetRotY - phys.rotY) < 0.004 &&
              Math.abs(phys.targetRotX - phys.rotX) < 0.004
            ) {
              phys.rotY = phys.targetRotY;
              phys.rotX = phys.targetRotX;
              phys.targetRotY = null;
              phys.targetRotX = null;
            }
          } else {
            // Momentum decay
            phys.rotY += phys.velY * dt;
            phys.rotX += phys.velX * dt;
            const damp = Math.exp(-3.5 * dt);
            phys.velY *= damp;
            phys.velX *= damp;

            // Auto-spin
            if (cfg.autoSpin && !reduceMotion) {
              const dir = cfg.spinDir === "reverse" ? -1 : 1;
              phys.rotY += dir * cfg.spinSpeed * 0.022 * dt;
            }
          }
        }

        phys.rotX = Math.max(-0.72, Math.min(0.72, phys.rotX));

        const cosY = Math.cos(phys.rotY);
        const sinY = Math.sin(phys.rotY);
        const cosX = Math.cos(phys.rotX);
        const sinX = Math.sin(phys.rotX);

        const projected: { sx: number; sy: number; pz: number }[] = [];
        let frontIdx = 0;
        let maxZ = -Infinity;

        for (let i = 0; i < spherePoints.length; i++) {
          const pt = spherePoints[i];
          // Rotate around Y
          const x1 = pt.x * cosY + pt.z * sinY;
          const z1 = -pt.x * sinY + pt.z * cosY;
          const y1 = pt.y;

          // Rotate around X
          const y2 = y1 * cosX - z1 * sinX;
          const z2 = y1 * sinX + z1 * cosX;
          const x2 = x1;

          const px = x2 * effectiveRadius;
          const py = y2 * effectiveRadius;
          const pz = z2 * effectiveRadius;

          if (pz > maxZ) {
            maxZ = pz;
            frontIdx = i;
          }

          const pScale = perspective / Math.max(200, perspective - pz);
          const sx = cx + px * pScale;
          const sy = cy + py * pScale;
          projected.push({ sx, sy, pz });

          const el = cardRefs.current[i];
          if (el) {
            const depthNorm = (pz + effectiveRadius) / (2 * effectiveRadius);
            const opacity = Math.max(
              0.14,
              Math.min(1, 0.14 + Math.pow(depthNorm, 1.5) * 0.86)
            );
            const blurPx =
              pz < 0 ? Math.min(4.5, (-pz / effectiveRadius) * 4.2) : 0;

            const cardYaw = Math.atan2(px, pz);
            const cardPitch = -Math.atan2(py, Math.hypot(px, pz)) * 0.55;

            el.style.transform = `translate3d(${sx - cx}px, ${sy - cy}px, 0) translate(-50%, -50%) scale(${pScale.toFixed(4)}) perspective(900px) rotateY(${cardYaw.toFixed(4)}rad) rotateX(${cardPitch.toFixed(4)}rad)`;
            el.style.opacity = opacity.toFixed(3);
            el.style.filter = blurPx > 0.1 ? `blur(${blurPx.toFixed(2)}px)` : "none";
            el.style.zIndex = `${Math.round(depthNorm * 100) + 10}`;
          }
        }

        if (frontIdx !== activeIndexRef.current && phys.targetRotY === null) {
          activeIndexRef.current = frontIdx;
          setActiveIndex(frontIdx);
        }

        const activeHue = computeCardHue(
          cfg.colorMode,
          cfg.hue,
          cfg.hue2,
          activeIndexRef.current,
          cardCount
        );

        // Update active card glow border styling
        for (let i = 0; i < spherePoints.length; i++) {
          const el = cardRefs.current[i];
          if (!el) continue;
          const isFront = i === activeIndexRef.current;
          const cHue = computeCardHue(
            cfg.colorMode,
            cfg.hue,
            cfg.hue2,
            i,
            cardCount
          );
          if (isFront) {
            el.style.borderColor = isDark
              ? `hsla(${cHue}, 92%, 62%, 0.8)`
              : `hsla(${cHue}, 82%, 46%, 0.78)`;
            el.style.boxShadow = isDark
              ? `0 0 28px hsla(${cHue}, 92%, 58%, 0.28), inset 0 0 18px hsla(${cHue}, 92%, 58%, 0.08)`
              : `0 12px 32px hsla(${cHue}, 80%, 50%, 0.18), 0 0 0 1px hsla(${cHue}, 82%, 46%, 0.2)`;
          } else {
            el.style.borderColor = isDark
              ? "rgba(255, 255, 255, 0.1)"
              : "rgba(24, 24, 27, 0.12)";
            el.style.boxShadow = isDark
              ? "none"
              : "0 6px 20px rgba(24, 24, 27, 0.05)";
          }
        }

        // Update central glowing energy core color
        const coreEl = coreRef.current;
        if (coreEl) {
          coreEl.style.setProperty("--core-hue", `${activeHue}`);
        }

        // Update SVG Nexus Links
        if (svgRef.current) {
          svgRef.current.setAttribute("viewBox", `0 0 ${w} ${h}`);
        }
        if (cfg.showLinks) {
          for (let i = 0; i < neighborPairs.length; i++) {
            const [a, b] = neighborPairs[i];
            const line = lineRefs.current[i];
            if (!line || !projected[a] || !projected[b]) continue;
            line.setAttribute("x1", projected[a].sx.toFixed(1));
            line.setAttribute("y1", projected[a].sy.toFixed(1));
            line.setAttribute("x2", projected[b].sx.toFixed(1));
            line.setAttribute("y2", projected[b].sy.toFixed(1));
            const avgDepth =
              (projected[a].pz + projected[b].pz + 2 * effectiveRadius) /
              (4 * effectiveRadius);
            const strokeAlpha = (0.08 + avgDepth * 0.22).toFixed(3);
            line.setAttribute(
              "stroke",
              isDark
                ? `hsla(${activeHue}, 85%, 64%, ${strokeAlpha})`
                : `hsla(${activeHue}, 75%, 44%, ${strokeAlpha})`
            );
          }

          for (let i = 0; i < projected.length; i++) {
            const spoke = spokeRefs.current[i];
            if (!spoke) continue;
            spoke.setAttribute("x1", cx.toFixed(1));
            spoke.setAttribute("y1", cy.toFixed(1));
            spoke.setAttribute("x2", projected[i].sx.toFixed(1));
            spoke.setAttribute("y2", projected[i].sy.toFixed(1));
            const depthNorm =
              (projected[i].pz + effectiveRadius) / (2 * effectiveRadius);
            const spokeAlpha = (0.04 + depthNorm * 0.14).toFixed(3);
            spoke.setAttribute(
              "stroke",
              isDark
                ? `hsla(${activeHue}, 85%, 64%, ${spokeAlpha})`
                : `hsla(${activeHue}, 75%, 44%, ${spokeAlpha})`
            );
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reduceMotion = e.matches;
    };
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, [cardCount, neighborPairs, spherePoints]);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (
      target &&
      target.closest("button, a, input, select, label, aside")
    ) {
      // Allow clicking cards (which are <button>) to handle drag OR click cleanly?
      // If clicking a card directly, still support dragging across cards too!
      if (!target.closest("[data-globe-card='true']")) {
        return;
      }
    }

    const phys = physicsRef.current;
    phys.dragging = true;
    phys.dragStartX = e.clientX;
    phys.dragStartY = e.clientY;
    phys.lastX = e.clientX;
    phys.lastY = e.clientY;
    phys.dragMoved = false;
    phys.targetRotY = null;
    phys.targetRotX = null;
    phys.velY = 0;
    phys.velX = 0;
  };

  useEffect(() => {
    const handleWindowPointerMove = (e: PointerEvent) => {
      const phys = physicsRef.current;
      if (!phys.dragging) return;

      const dx = e.clientX - phys.lastX;
      const dy = e.clientY - phys.lastY;
      phys.lastX = e.clientX;
      phys.lastY = e.clientY;

      if (
        !phys.dragMoved &&
        Math.hypot(e.clientX - phys.dragStartX, e.clientY - phys.dragStartY) > 5
      ) {
        phys.dragMoved = true;
      }

      phys.rotY += dx * 0.0065;
      phys.rotX = Math.max(-0.72, Math.min(0.72, phys.rotX - dy * 0.005));
      phys.velY = dx * 0.35;
      phys.velX = -dy * 0.25;
    };

    const handleWindowPointerUp = () => {
      physicsRef.current.dragging = false;
    };

    window.addEventListener("pointermove", handleWindowPointerMove, {
      passive: true,
    });
    window.addEventListener("pointerup", handleWindowPointerUp);
    window.addEventListener("pointercancel", handleWindowPointerUp);

    return () => {
      window.removeEventListener("pointermove", handleWindowPointerMove);
      window.removeEventListener("pointerup", handleWindowPointerUp);
      window.removeEventListener("pointercancel", handleWindowPointerUp);
    };
  }, []);

  const activeCardHue = computeCardHue(
    config.colorMode,
    config.hue,
    config.hue2,
    activeIndex,
    cardCount
  );

  return (
    <div
      ref={stageRef}
      onPointerDown={handleStagePointerDown}
      className="relative flex-1 w-full min-h-[calc(100vh-4rem)] overflow-hidden select-none bg-[#faf9f6] dark:bg-[#05060a] transition-colors cursor-grab active:cursor-grabbing"
    >
      {/* Subtle Top Eyebrow Heading */}
      <div className="pointer-events-none absolute top-6 inset-x-0 z-20 flex justify-center">
        <span className="text-[11px] font-medium uppercase tracking-[0.35em] text-zinc-500 dark:text-zinc-400">
          Words That Matter
        </span>
      </div>

      {/* Top-Right Fullscreen Expand Button */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-30">
        <button
          type="button"
          onClick={onToggleFullscreen}
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-zinc-300/80 bg-white/80 text-xs font-medium text-zinc-700 backdrop-blur-md hover:bg-white dark:border-white/10 dark:bg-[#0b0d14]/80 dark:text-[#e7ecf5] dark:hover:bg-white/10 transition cursor-pointer"
        >
          {isFullscreen ? (
            <>
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Exit</span>
            </>
          ) : (
            <>
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Expand</span>
            </>
          )}
        </button>
      </div>

      {/* SVG Nexus Links Layer */}
      {config.showLinks && (
        <svg
          ref={svgRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full z-0"
        >
          {neighborPairs.map((_, idx) => (
            <line
              key={`link-${idx}`}
              ref={(el) => {
                lineRefs.current[idx] = el;
              }}
              strokeWidth={1}
            />
          ))}
          {visibleTestimonials.map((_, idx) => (
            <line
              key={`spoke-${idx}`}
              ref={(el) => {
                spokeRefs.current[idx] = el;
              }}
              strokeWidth={0.85}
            />
          ))}
        </svg>
      )}

      {/* Central Glowing Energy Core */}
      <div
        ref={coreRef}
        aria-hidden="true"
        style={{ "--core-hue": `${activeCardHue}` } as React.CSSProperties}
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[5]"
      >
        <div
          className="h-56 w-56 rounded-full opacity-75 dark:opacity-100 transition-colors duration-300"
          style={{
            background:
              "radial-gradient(circle, hsla(var(--core-hue, 200), 92%, 60%, 0.24) 0%, hsla(var(--core-hue, 200), 90%, 55%, 0.08) 38%, transparent 72%)",
          }}
        />
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-9 w-9 rounded-full border transition-colors duration-300"
          style={{
            borderColor: "hsla(var(--core-hue, 200), 90%, 66%, 0.28)",
            background:
              "radial-gradient(circle, hsla(var(--core-hue, 200), 95%, 72%, 0.55) 0%, transparent 75%)",
          }}
        />
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full transition-colors duration-300"
          style={{
            backgroundColor: "hsla(var(--core-hue, 200), 100%, 76%, 0.95)",
            boxShadow: "0 0 18px hsla(var(--core-hue, 200), 100%, 68%, 0.85)",
          }}
        />
      </div>

      {/* Orbiting CSS 3D Testimonial Cards */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-0 w-0">
        {visibleTestimonials.map((item, idx) => {
          const cHue = computeCardHue(
            config.colorMode,
            config.hue,
            config.hue2,
            idx,
            cardCount
          );
          return (
            <button
              key={item.name}
              type="button"
              data-globe-card="true"
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onClick={() => {
                if (!physicsRef.current.dragMoved) {
                  focusCard(idx);
                }
              }}
              style={{ willChange: "transform, opacity, filter" }}
              className="pointer-events-auto absolute left-0 top-0 w-[238px] sm:w-[258px] rounded-2xl border bg-white/82 p-4 sm:p-5 text-left backdrop-blur-md dark:bg-[#0b0d14]/82 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7c5cff]"
            >
              {/* Stylized Quote Mark */}
              <div
                aria-hidden="true"
                className="text-lg font-serif leading-none mb-2 select-none"
                style={{
                  color:
                    theme === "dark"
                      ? `hsla(${cHue}, 90%, 68%, 0.78)`
                      : `hsla(${cHue}, 82%, 44%, 0.85)`,
                }}
              >
                &ldquo;
              </div>

              {/* Quote */}
              <p className="text-[12.5px] sm:text-[13px] leading-relaxed text-zinc-900 dark:text-[#e7ecf5] mb-4">
                {item.quote}
              </p>

              {/* Author Footer */}
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white shadow-xs"
                  style={{
                    background: `linear-gradient(135deg, hsl(${cHue}, 88%, 54%), hsl(${(cHue + 28) % 360}, 85%, 44%))`,
                  }}
                >
                  {item.initials}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-zinc-950 dark:text-white truncate">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-[#8b93a7] truncate">
                    {item.role}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom Pagination Dots */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 rounded-full border border-zinc-300/70 bg-white/75 px-3 py-1.5 backdrop-blur-md dark:border-white/[0.08] dark:bg-[#0b0d14]/75 transition-all ${
          dockCollapsed ? "bottom-16" : "bottom-36 sm:bottom-32"
        }`}
      >
        {visibleTestimonials.map((item, idx) => {
          const isSelected = idx === activeIndex;
          const dotHue = computeCardHue(
            config.colorMode,
            config.hue,
            config.hue2,
            idx,
            cardCount
          );
          return (
            <button
              key={item.name}
              type="button"
              aria-label={`Show testimonial from ${item.name}`}
              onClick={() => focusCard(idx)}
              className="h-2 rounded-full transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white"
              style={{
                width: isSelected ? "22px" : "8px",
                backgroundColor: isSelected
                  ? `hsl(${dotHue}, 90%, ${theme === "dark" ? 62 : 48}%)`
                  : theme === "dark"
                  ? "rgba(255, 255, 255, 0.24)"
                  : "rgba(24, 24, 27, 0.22)",
                boxShadow: isSelected
                  ? `0 0 10px hsla(${dotHue}, 95%, 60%, 0.65)`
                  : "none",
              }}
            />
          );
        })}
      </div>

      {/* Floating Bottom Controls Dock */}
      <aside
        aria-label="Testimonial Globe Controls"
        className={
          dockCollapsed
            ? "fixed bottom-4 right-4 z-40 max-w-[calc(100%-2rem)] cursor-auto"
            : "fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-4xl cursor-auto"
        }
      >
        <div
          className={`border border-zinc-300/90 bg-white/94 backdrop-blur-xl shadow-lg dark:border-zinc-700/90 dark:bg-zinc-900/94 ${
            dockCollapsed
              ? "rounded-full px-3 py-1.5"
              : "rounded-2xl p-3 sm:px-4 sm:py-3 space-y-2.5"
          }`}
        >
          {/* Presets & Actions Row */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 ${
              dockCollapsed
                ? ""
                : "pb-2 border-b border-zinc-200/80 dark:border-zinc-800"
            }`}
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-zinc-900 dark:text-zinc-100 px-1">
                Testimonial Globe
              </span>
              {!dockCollapsed &&
                TESTIMONIAL_GLOBE_PRESETS.map((preset) => {
                  const isPresetActive =
                    config.cards === preset.values.cards &&
                    config.spinSpeed === preset.values.spinSpeed &&
                    config.spinDir === preset.values.spinDir &&
                    config.radius === preset.values.radius &&
                    config.showLinks === preset.values.showLinks &&
                    config.colorMode === preset.values.colorMode &&
                    config.hue === preset.values.hue;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setConfig(preset.values)}
                      className={`px-2 py-1 rounded-md text-[11px] font-medium transition cursor-pointer ${
                        isPresetActive
                          ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                          : "border border-zinc-300/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
            </div>

            <div className="flex items-center gap-1.5">
              {!dockCollapsed && (
                <>
                  <button
                    type="button"
                    onClick={randomize}
                    title="Randomize globe controls (Hotkey: R)"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition cursor-pointer"
                  >
                    <Shuffle className="w-3 h-3" />
                    <span className="hidden sm:inline">Randomize</span>
                    <kbd className="hidden md:inline-block px-1 py-0 text-[9px] font-mono rounded bg-zinc-100 text-zinc-500 border border-zinc-300/80 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700">
                      R
                    </kbd>
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfig(TESTIMONIAL_GLOBE_DEFAULT)}
                    title="Reset to Cyan Drift"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span className="hidden sm:inline">Reset</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setDockCollapsed(!dockCollapsed)}
                aria-label={dockCollapsed ? "Expand controls" : "Collapse controls"}
                title={dockCollapsed ? "Expand controls" : "Collapse controls"}
                className="inline-flex items-center justify-center h-7 w-7 rounded-md border border-zinc-300/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition cursor-pointer"
              >
                {dockCollapsed ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Sliders & Toggles */}
          {!dockCollapsed && (
            <div className="space-y-2 text-[11px]">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-2">
                <label className="flex items-center justify-between gap-2">
                  <span className="font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                    Cards{" "}
                    <span className="font-mono text-zinc-900 dark:text-zinc-100">
                      ({config.cards})
                    </span>
                  </span>
                  <input
                    type="range"
                    min={5}
                    max={9}
                    step={1}
                    value={config.cards}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        cards: Number(e.target.value),
                      }))
                    }
                    className="w-24 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between gap-2">
                  <span className="font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                    Spin speed{" "}
                    <span className="font-mono text-zinc-900 dark:text-zinc-100">
                      ({config.spinSpeed})
                    </span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={40}
                    step={1}
                    value={config.spinSpeed}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        spinSpeed: Number(e.target.value),
                      }))
                    }
                    className="w-24 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between gap-2">
                  <span className="font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                    Radius{" "}
                    <span className="font-mono text-zinc-900 dark:text-zinc-100">
                      ({config.radius})
                    </span>
                  </span>
                  <input
                    type="range"
                    min={220}
                    max={380}
                    step={10}
                    value={config.radius}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        radius: Number(e.target.value),
                      }))
                    }
                    className="w-24 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between gap-2">
                  <span className="font-medium text-zinc-600 dark:text-zinc-400">
                    Spin dir
                  </span>
                  <select
                    value={config.spinDir}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        spinDir: e.target.value as GlobeSpinDir,
                      }))
                    }
                    className="rounded-md border border-zinc-300/90 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 cursor-pointer"
                  >
                    <option value="forward">Forward</option>
                    <option value="reverse">Reverse</option>
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-zinc-200/70 dark:border-zinc-800/80">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={config.showLinks}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          showLinks: e.target.checked,
                        }))
                      }
                      className="h-3.5 w-3.5 rounded accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                    />
                    <span>Nexus links</span>
                  </label>

                  <div className="flex items-center gap-1">
                    <span className="font-medium text-zinc-600 dark:text-zinc-400 mr-0.5">
                      Color:
                    </span>
                    {(
                      [
                        { id: "single", label: "Single" },
                        { id: "dual", label: "Dual" },
                        { id: "rainbow", label: "Rainbow" },
                      ] as { id: GlobeColorMode; label: string }[]
                    ).map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({
                            ...prev,
                            colorMode: mode.id,
                          }))
                        }
                        className={`px-2 py-0.5 rounded text-[11px] font-medium transition cursor-pointer ${
                          config.colorMode === mode.id
                            ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                            : "border border-zinc-300/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-full border border-zinc-400/50"
                        style={{
                          backgroundColor: `hsl(${config.hue}, 85%, 55%)`,
                        }}
                      />
                      <span>
                        Hue{" "}
                        <span className="font-mono text-zinc-900 dark:text-zinc-100">
                          ({config.hue}°)
                        </span>
                      </span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      step={1}
                      value={config.hue}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          hue: Number(e.target.value),
                        }))
                      }
                      className="w-20 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                    />
                  </label>

                  {config.colorMode === "dual" && (
                    <label className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 rounded-full border border-zinc-400/50"
                          style={{
                            backgroundColor: `hsl(${config.hue2}, 85%, 55%)`,
                          }}
                        />
                        <span>
                          Second{" "}
                          <span className="font-mono text-zinc-900 dark:text-zinc-100">
                            ({config.hue2}°)
                          </span>
                        </span>
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={360}
                        step={1}
                        value={config.hue2}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            hue2: Number(e.target.value),
                          }))
                        }
                        className="w-20 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                      />
                    </label>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setConfig((prev) => ({
                        ...prev,
                        autoSpin: !prev.autoSpin,
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 transition cursor-pointer shrink-0"
                  >
                    {config.autoSpin ? (
                      <>
                        <Pause className="w-3 h-3" />
                        <span>Auto Spin</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3" />
                        <span>Paused</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
