"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePortfolio } from "@/context/PortfolioContext";
import { Maximize2, Minimize2 } from "lucide-react";

type DotCount = 4 | 6 | 9;
type SpeedKey = "chill" | "normal" | "fast";
type GamePhase = "idle" | "watch" | "repeat" | "gameover";

const SPEEDS: Record<SpeedKey, { label: string; on: number; gap: number }> = {
  chill: { label: "Chill", on: 520, gap: 260 },
  normal: { label: "Normal", on: 400, gap: 180 },
  fast: { label: "Fast", on: 250, gap: 110 },
};

const PHASE_LABELS: Record<GamePhase, string> = {
  idle: "Ready",
  watch: "Watch…",
  repeat: "Your turn",
  gameover: "Game over",
};

function getGameOverMessage(score: number): string {
  if (score === 0) return "Everyone misfires on the first one. Try again.";
  if (score < 5) return "A solid start. Your memory is warming up.";
  if (score < 9) return "Sharp recall. The sequence never stood a chance.";
  return "Elite memory. Are you even human?";
}

interface DotState {
  angle: number;
  hue: number;
  bobPhaseX: number;
  bobPhaseY: number;
  bobPulse: number;
  flash: number;
  x: number;
  y: number;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  life: number;
  hue: number;
}

interface SimonSaysExperienceProps {
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export function SimonSaysExperience({
  isFullscreen,
  onToggleFullscreen,
}: SimonSaysExperienceProps) {
  const { theme } = usePortfolio();

  const [dotCount, setDotCount] = useState<DotCount>(6);
  const [speedKey, setSpeedKey] = useState<SpeedKey>("normal");
  const [phase, setPhase] = useState<GamePhase>("idle");
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const themeRef = useRef(theme);
  const phaseRef = useRef<GamePhase>(phase);
  const dotCountRef = useRef<DotCount>(dotCount);
  const speedKeyRef = useRef<SpeedKey>(speedKey);

  const dotsRef = useRef<DotState[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const sequenceRef = useRef<number[]>([]);
  const inputIndexRef = useRef(0);
  const inputLockedRef = useRef(false);
  const timeoutsRef = useRef<number[]>([]);

  // Absorption cursor state
  const pointerRef = useRef({
    rawX: 0,
    rawY: 0,
    cx: 0,
    cy: 0,
    q: 0,
    active: false,
    armed: true,
    nearestIdx: -1,
    rippleCooldown: 0,
  });

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    dotCountRef.current = dotCount;
  }, [dotCount]);

  useEffect(() => {
    speedKeyRef.current = speedKey;
  }, [speedKey]);

  const clearScheduledTimers = useCallback(() => {
    for (const id of timeoutsRef.current) {
      window.clearTimeout(id);
    }
    timeoutsRef.current = [];
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  const emitRipple = useCallback((dot: DotState) => {
    const stage = stageRef.current;
    const w = stage?.clientWidth || 600;
    const h = stage?.clientHeight || 500;
    const dotR = Math.max(14, 0.072 * Math.min(w, h));
    ripplesRef.current.push({
      x: dot.x,
      y: dot.y,
      r: dotR,
      life: 1,
      hue: dot.hue,
    });
  }, []);

  const flashDot = useCallback(
    (idx: number) => {
      const dot = dotsRef.current[idx];
      if (!dot) return;
      dot.flash = 1;
      emitRipple(dot);
    },
    [emitRipple]
  );

  const playSequence = useCallback(
    (seq: number[]) => {
      clearScheduledTimers();
      setPhase("watch");
      phaseRef.current = "watch";
      inputLockedRef.current = true;
      pointerRef.current.q = 0;
      pointerRef.current.armed = true;

      const { on, gap } = SPEEDS[speedKeyRef.current];
      const stepMs = on + gap;
      const leadInMs = 600;

      seq.forEach((dotIdx, stepIdx) => {
        scheduleTimer(() => {
          flashDot(dotIdx);
        }, leadInMs + stepIdx * stepMs);
      });

      const totalWatchMs = leadInMs + Math.max(0, seq.length - 1) * stepMs + on;
      scheduleTimer(() => {
        inputIndexRef.current = 0;
        inputLockedRef.current = false;
        pointerRef.current.q = 0;
        pointerRef.current.armed = true;
        setPhase("repeat");
        phaseRef.current = "repeat";
      }, totalWatchMs);
    },
    [clearScheduledTimers, flashDot, scheduleTimer]
  );

  const startGame = useCallback(() => {
    clearScheduledTimers();
    const first = Math.floor(Math.random() * dotCountRef.current);
    const nextSeq = [first];
    sequenceRef.current = nextSeq;
    inputIndexRef.current = 0;
    setRound(1);
    setScore(0);
    playSequence(nextSeq);
  }, [clearScheduledTimers, playSequence]);

  const handleDotPick = useCallback(
    (idx: number) => {
      if (phaseRef.current !== "repeat" || inputLockedRef.current) return;
      const seq = sequenceRef.current;
      const expected = seq[inputIndexRef.current];

      flashDot(idx);

      if (idx === expected) {
        inputIndexRef.current += 1;
        if (inputIndexRef.current >= seq.length) {
          inputLockedRef.current = true;
          setScore((prev) => prev + 1);

          scheduleTimer(() => {
            const nextDot = Math.floor(Math.random() * dotCountRef.current);
            const updatedSeq = [...sequenceRef.current, nextDot];
            sequenceRef.current = updatedSeq;
            setRound((prev) => prev + 1);
            playSequence(updatedSeq);
          }, 750);
        }
      } else {
        inputLockedRef.current = true;
        scheduleTimer(() => {
          setPhase("gameover");
          phaseRef.current = "gameover";
        }, 450);
      }
    },
    [flashDot, playSequence, scheduleTimer]
  );

  const handlePickRef = useRef(handleDotPick);
  useEffect(() => {
    handlePickRef.current = handleDotPick;
  }, [handleDotPick]);

  // Rebuild dots when dotCount changes
  useEffect(() => {
    const nextDots: DotState[] = Array.from({ length: dotCount }, (_, i) => ({
      angle: (i / dotCount) * Math.PI * 2 - Math.PI / 2,
      hue: Math.round((i / dotCount) * 360),
      bobPhaseX: i * 1.37,
      bobPhaseY: i * 2.11,
      bobPulse: i * 0.95,
      flash: 0,
      x: 0,
      y: 0,
    }));
    dotsRef.current = nextDots;
    ripplesRef.current = [];
    pointerRef.current.q = 0;
    pointerRef.current.armed = true;
  }, [dotCount]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      clearScheduledTimers();
    };
  }, [clearScheduledTimers]);

  // Canvas 2D loop + Absorption Cursor physics
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let rafId = 0;
    let last = performance.now();

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!pointerRef.current.active) {
        pointerRef.current.rawX = w / 2;
        pointerRef.current.rawY = h / 2;
        pointerRef.current.cx = w / 2;
        pointerRef.current.cy = h / 2;
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);
    resize();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const t = now / 1000;

      const isDark = themeRef.current === "dark";
      const dots = dotsRef.current;
      const ptr = pointerRef.current;

      const minDim = Math.min(w, h);
      const orbitR = 0.34 * minDim;
      const dotR = Math.max(14, 0.072 * minDim);
      const absorbRange = 4.5 * dotR;

      // Update dot positions + flash decay
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const bx = w / 2 + Math.cos(d.angle) * orbitR;
        const by = h / 2 + Math.sin(d.angle) * orbitR;
        if (reduceMotion) {
          d.x = bx;
          d.y = by;
        } else {
          d.x = bx + Math.sin(0.8 * t + d.bobPhaseX) * (0.16 * dotR);
          d.y = by + Math.cos(0.9 * t + d.bobPhaseY) * (0.16 * dotR);
        }
        d.flash = Math.max(0, d.flash - dt / 0.5);
      }

      // Smooth cursor position
      const followRate = reduceMotion ? 1 : 1 - Math.pow(0.0008, dt);
      ptr.cx += (ptr.rawX - ptr.cx) * followRate;
      ptr.cy += (ptr.rawY - ptr.cy) * followRate;

      // Find nearest dot & compute absorption charge q
      let nearestIdx = -1;
      let nearestDist = Infinity;
      if (ptr.active) {
        for (let i = 0; i < dots.length; i++) {
          const dist = Math.hypot(dots[i].x - ptr.cx, dots[i].y - ptr.cy);
          if (dist < nearestDist) {
            nearestDist = dist;
            nearestIdx = i;
          }
        }
      }
      ptr.nearestIdx = nearestIdx;

      const prox =
        nearestIdx >= 0 && nearestDist < absorbRange
          ? Math.max(0, 1 - nearestDist / absorbRange)
          : 0;

      // Re-arm hysteresis: must move outside 0.2 proximity before triggering again
      if (!ptr.armed && prox < 0.2) {
        ptr.armed = true;
      }

      const canAbsorb =
        phaseRef.current === "repeat" &&
        !inputLockedRef.current &&
        ptr.active &&
        ptr.armed &&
        nearestIdx >= 0 &&
        nearestDist < absorbRange;

      if (canAbsorb) {
        const pullLerp = 1 - Math.pow(0.004, dt);
        const targetQ = Math.min(1, prox * 1.18);
        ptr.q += (targetQ - ptr.q) * pullLerp;

        // Subtle magnetic cursor pull toward the hovered dot
        const targetDot = dots[nearestIdx];
        ptr.cx += (targetDot.x - ptr.cx) * (0.28 * ptr.q * (1 - Math.pow(0.01, dt)));
        ptr.cy += (targetDot.y - ptr.cy) * (0.28 * ptr.q * (1 - Math.pow(0.01, dt)));

        // Emit periodic absorption ripples while charging
        if (ptr.q > 0.35) {
          ptr.rippleCooldown -= dt;
          if (ptr.rippleCooldown <= 0) {
            emitRipple(targetDot);
            ptr.rippleCooldown = 0.16;
          }
        }

        if (ptr.q >= 0.8) {
          ptr.armed = false;
          ptr.q = 0;
          ptr.rippleCooldown = 0;
          handlePickRef.current(nearestIdx);
        }
      } else {
        ptr.q = Math.max(0, ptr.q - dt * 4.5);
        ptr.rippleCooldown = 0;
      }

      // Draw background + subtle center radial glow
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = isDark ? "#05060a" : "#faf9f6";
      ctx.fillRect(0, 0, w, h);

      const bgGlow = ctx.createRadialGradient(
        w / 2,
        h / 2,
        0,
        w / 2,
        h / 2,
        0.7 * Math.max(w, h)
      );
      if (isDark) {
        bgGlow.addColorStop(0, "rgba(124, 92, 255, 0.05)");
        bgGlow.addColorStop(1, "rgba(5, 6, 10, 0)");
      } else {
        bgGlow.addColorStop(0, "rgba(124, 92, 255, 0.06)");
        bgGlow.addColorStop(1, "rgba(250, 249, 246, 0)");
      }
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = isDark ? "lighter" : "source-over";

      // Draw dots (3 layers: outer glow, main disc, hot inner core)
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const dist = ptr.active ? Math.hypot(d.x - ptr.cx, d.y - ptr.cy) : Infinity;
        const dotProx = dist < absorbRange ? Math.max(0, 1 - dist / absorbRange) : 0;
        const isNearest = i === nearestIdx && phaseRef.current === "repeat" && ptr.armed;
        const r = Math.min(1, d.flash + 0.4 * dotProx + (isNearest ? 0.6 * ptr.q : 0));

        const breathe = reduceMotion ? 0 : 0.05 * Math.sin(2 * t + d.bobPulse);
        const c = dotR * (1 + breathe + 0.32 * r);

        // Layer 1: Outer radial glow
        const outerR = c * (2.3 + 1.7 * r);
        const glowGrad = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, outerR);
        if (isDark) {
          glowGrad.addColorStop(
            0,
            `hsla(${d.hue}, 85%, 60%, ${(0.18 + 0.45 * r).toFixed(3)})`
          );
          glowGrad.addColorStop(1, "transparent");
        } else {
          glowGrad.addColorStop(
            0,
            `hsla(${d.hue}, 82%, 52%, ${(0.14 + 0.32 * r).toFixed(3)})`
          );
          glowGrad.addColorStop(1, "transparent");
        }
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(d.x, d.y, outerR, 0, Math.PI * 2);
        ctx.fill();

        // Layer 2: Main orb disc
        ctx.fillStyle = isDark
          ? `hsla(${d.hue}, ${(72 + 25 * r).toFixed(0)}%, ${(52 + 30 * r).toFixed(0)}%, ${(0.55 + 0.45 * r).toFixed(3)})`
          : `hsla(${d.hue}, ${(80 + 15 * r).toFixed(0)}%, ${(46 + 12 * r).toFixed(0)}%, ${(0.72 + 0.28 * r).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, c, 0, Math.PI * 2);
        ctx.fill();

        // Layer 3: Hot inner core
        if (r > 0.02) {
          ctx.fillStyle = isDark
            ? `hsla(${d.hue}, 100%, 92%, ${(0.9 * r).toFixed(3)})`
            : `hsla(${d.hue}, 95%, 88%, ${(0.85 * r).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y, 0.42 * c, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw & update ripples
      const ripples = ripplesRef.current;
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i];
        rip.r += 220 * dt;
        rip.life -= 1.5 * dt;
        if (rip.life <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = isDark
          ? `hsla(${rip.hue}, 90%, 70%, ${(0.55 * rip.life).toFixed(3)})`
          : `hsla(${rip.hue}, 82%, 46%, ${(0.48 * rip.life).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw purple Absorption Cursor (hue 265)
      if (ptr.active) {
        const baseR = Math.max(10, 0.32 * dotR);
        const pulse = reduceMotion ? 0 : 0.12 * Math.sin(2.4 * t);
        const e = Math.max(2.5, baseR * (1 + pulse) * (1 - 0.72 * ptr.q));

        // Cursor ambient glow
        const cursorGlowR = e * 2.8;
        const cGlow = ctx.createRadialGradient(
          ptr.cx,
          ptr.cy,
          0,
          ptr.cx,
          ptr.cy,
          cursorGlowR
        );
        cGlow.addColorStop(
          0,
          isDark ? "hsla(265, 92%, 68%, 0.42)" : "hsla(265, 85%, 54%, 0.28)"
        );
        cGlow.addColorStop(1, "transparent");
        ctx.fillStyle = cGlow;
        ctx.beginPath();
        ctx.arc(ptr.cx, ptr.cy, cursorGlowR, 0, Math.PI * 2);
        ctx.fill();

        // Pulsing charge ring when q > 0.25
        if (ptr.q > 0.25) {
          const ringR = e + 8 + (reduceMotion ? 0 : 3 * Math.sin(6 * t));
          ctx.strokeStyle = isDark
            ? `hsla(265, 90%, 72%, ${(0.6 * ptr.q).toFixed(3)})`
            : `hsla(265, 84%, 50%, ${(0.58 * ptr.q).toFixed(3)})`;
          ctx.lineWidth = 1.75;
          ctx.beginPath();
          ctx.arc(ptr.cx, ptr.cy, ringR, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Solid purple head
        ctx.fillStyle = isDark
          ? "hsla(265, 92%, 66%, 0.92)"
          : "hsla(265, 86%, 52%, 0.92)";
        ctx.beginPath();
        ctx.arc(ptr.cx, ptr.cy, e, 0, Math.PI * 2);
        ctx.fill();

        // Bright core
        ctx.fillStyle = "hsla(265, 100%, 94%, 0.95)";
        ctx.beginPath();
        ctx.arc(ptr.cx, ptr.cy, 0.4 * e, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = "source-over";
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reduceMotion = e.matches;
    };
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, [emitRipple]);

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    pointerRef.current.rawX = x;
    pointerRef.current.rawY = y;
    if (!pointerRef.current.active) {
      pointerRef.current.cx = x;
      pointerRef.current.cy = y;
    }
    pointerRef.current.active = true;
  };

  const handleStagePointerLeave = () => {
    pointerRef.current.active = false;
    pointerRef.current.q = 0;
  };

  // Immediate click/tap fallback within 1.5 * dotR
  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    pointerRef.current.rawX = x;
    pointerRef.current.rawY = y;
    pointerRef.current.cx = x;
    pointerRef.current.cy = y;
    pointerRef.current.active = true;

    if (phaseRef.current !== "repeat" || inputLockedRef.current) return;

    const dotR = Math.max(14, 0.072 * Math.min(rect.width, rect.height));
    const clickRadius = 1.5 * dotR;
    const dots = dotsRef.current;
    let bestIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < dots.length; i++) {
      const dist = Math.hypot(dots[i].x - x, dots[i].y - y);
      if (dist < clickRadius && dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    if (bestIdx >= 0) {
      pointerRef.current.armed = false;
      pointerRef.current.q = 0;
      handleDotPick(bestIdx);
    }
  };

  const countLocked = phase === "watch" || phase === "repeat";

  return (
    <div
      ref={stageRef}
      onPointerMove={handleStagePointerMove}
      onPointerLeave={handleStagePointerLeave}
      className={`relative flex-1 w-full min-h-[calc(100vh-4rem)] overflow-hidden select-none bg-[#faf9f6] dark:bg-[#05060a] transition-colors ${
        phase === "watch" || phase === "repeat" ? "cursor-none" : ""
      }`}
    >
      {/* Canvas 2D Playfield */}
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        className="block h-full w-full"
      />

      {/* Top-Left Status HUD Pill */}
      <div className="pointer-events-auto absolute top-4 left-4 sm:top-6 sm:left-6 z-20 cursor-auto">
        <div className="inline-flex items-center gap-3 rounded-2xl border border-zinc-300/80 bg-white/85 px-4 py-2 text-xs backdrop-blur-md shadow-xs dark:border-white/[0.08] dark:bg-[#0b0d14]/85">
          <div className="flex items-center gap-1.5">
            <span className="text-zinc-500 dark:text-[#8b93a7]">Round</span>
            <span className="font-semibold tabular-nums text-zinc-950 dark:text-[#e7ecf5]">
              {round}
            </span>
          </div>
          <span className="h-3.5 w-px bg-zinc-300/80 dark:bg-white/10" />
          <div className="flex items-center gap-1.5">
            <span className="text-zinc-500 dark:text-[#8b93a7]">Score</span>
            <span className="font-semibold tabular-nums text-teal-600 dark:text-[#18e0d8]">
              {score}
            </span>
          </div>
          <span className="h-3.5 w-px bg-zinc-300/80 dark:bg-white/10" />
          <span className="font-medium text-zinc-700 dark:text-[#8b93a7]">
            {PHASE_LABELS[phase]}
          </span>
        </div>
      </div>

      {/* Top-Right Controls HUD Pill */}
      <div className="pointer-events-auto absolute top-4 right-4 sm:top-6 sm:right-6 z-20 cursor-auto">
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-zinc-300/80 bg-white/85 px-3 py-1.5 text-xs backdrop-blur-md shadow-xs dark:border-white/[0.08] dark:bg-[#0b0d14]/85">
          <button
            type="button"
            onClick={startGame}
            className="rounded-lg border border-zinc-300/90 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 dark:border-white/15 dark:bg-white/10 dark:text-[#e7ecf5] dark:hover:bg-white/15 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7c5cff]"
          >
            {phase === "idle" ? "Start" : "Restart"}
          </button>

          {/* Dot Count Selector: 4 | 6 | 9 */}
          <div
            role="group"
            aria-label="Dot count"
            className="inline-flex items-center gap-1"
          >
            {([4, 6, 9] as DotCount[]).map((c) => {
              const selected = dotCount === c;
              return (
                <button
                  key={c}
                  type="button"
                  disabled={countLocked}
                  onClick={() => setDotCount(c)}
                  className={`h-7 w-7 rounded-full text-xs font-semibold transition ${
                    countLocked
                      ? "opacity-45 cursor-not-allowed"
                      : "cursor-pointer"
                  } ${
                    selected
                      ? "border border-[#7c5cff] bg-[#7c5cff]/15 text-[#5b3ee0] dark:text-[#e7ecf5]"
                      : "border border-zinc-300/80 text-zinc-600 hover:border-zinc-400 dark:border-white/10 dark:text-[#8b93a7] dark:hover:border-white/25"
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>

          {/* Playback Speed Select */}
          <select
            aria-label="Playback speed"
            value={speedKey}
            onChange={(e) => setSpeedKey(e.target.value as SpeedKey)}
            className="h-7 rounded-lg border border-zinc-300/80 bg-white px-2 text-xs font-medium text-zinc-800 dark:border-white/10 dark:bg-[#0d1018] dark:text-[#e7ecf5] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7c5cff]"
          >
            {(Object.keys(SPEEDS) as SpeedKey[]).map((key) => (
              <option key={key} value={key}>
                {SPEEDS[key].label}
              </option>
            ))}
          </select>

          {/* Expand / Exit Fullscreen */}
          <button
            type="button"
            onClick={onToggleFullscreen}
            className="inline-flex items-center gap-1 h-7 rounded-lg border border-zinc-300/80 px-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-white/10 dark:text-[#e7ecf5] dark:hover:bg-white/10 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7c5cff]"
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
      </div>

      {/* Idle Overlay Card */}
      {phase === "idle" && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-4">
          <div className="pointer-events-auto cursor-auto w-full max-w-xs rounded-2xl border border-zinc-300/80 bg-white/80 p-6 text-center backdrop-blur-md shadow-lg dark:border-white/[0.08] dark:bg-[#080a10]/75 space-y-4">
            <h2 className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-[#e7ecf5]">
              Simon Says
            </h2>
            <p className="text-xs leading-relaxed text-zinc-600 dark:text-[#8b93a7]">
              Watch the glowing dots flash, then repeat the sequence from memory.
              Hover your absorption cursor over a dot until it pulls in to
              select it, no clicking needed. The sequence grows each round.
            </p>
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center justify-center rounded-full border border-[#7c5cff] bg-[#7c5cff]/10 px-6 py-2 text-xs font-semibold text-[#5b3ee0] hover:bg-[#7c5cff]/20 dark:bg-transparent dark:text-[#a894ff] dark:hover:bg-[#7c5cff]/15 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7c5cff]"
            >
              Start
            </button>
          </div>
        </div>
      )}

      {/* Game Over Modal */}
      {phase === "gameover" && (
        <div className="pointer-events-auto cursor-auto absolute inset-0 z-30 flex items-center justify-center bg-[#faf9f6]/70 dark:bg-[#05060a]/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-xs rounded-2xl border border-zinc-300/90 bg-white/95 p-6 text-center shadow-xl dark:border-white/[0.08] dark:bg-[#0b0d14]/95 space-y-4">
            <div className="space-y-1.5">
              <h2 className="text-lg font-semibold text-zinc-950 dark:text-[#e7ecf5]">
                You remembered {score}!
              </h2>
              <p className="text-xs leading-relaxed text-zinc-600 dark:text-[#8b93a7]">
                {getGameOverMessage(score)}
              </p>
            </div>
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center justify-center rounded-full border border-[#7c5cff] bg-[#7c5cff]/10 px-6 py-2 text-xs font-semibold text-[#5b3ee0] hover:bg-[#7c5cff]/20 dark:bg-transparent dark:text-[#a894ff] dark:hover:bg-[#7c5cff]/15 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7c5cff]"
            >
              Play again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
