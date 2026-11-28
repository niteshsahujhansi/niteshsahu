"use client";

import React, { useEffect, useRef } from "react";
import lottie, { AnimationItem } from "lottie-web";

interface HarnessCubesVisualProps {
  className?: string;
  playing?: boolean;
  speed?: number;
}

export function HarnessCubesVisual({
  className = "",
  playing = true,
  speed = 1,
}: HarnessCubesVisualProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<AnimationItem | null>(null);
  const playingRef = useRef(playing);
  const speedRef = useRef(speed);

  useEffect(() => {
    playingRef.current = playing;
    const anim = animRef.current;
    if (!anim) return;
    if (playing) {
      anim.play();
    } else {
      anim.pause();
    }
  }, [playing]);

  useEffect(() => {
    speedRef.current = speed;
    const anim = animRef.current;
    if (anim) {
      anim.setSpeed(speed);
    }
  }, [speed]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;
    let destroyed = false;

    const anim = lottie.loadAnimation({
      container,
      renderer: "svg",
      loop: true,
      autoplay: false,
      path: "/animations/harness-hero.json",
      rendererSettings: {
        preserveAspectRatio: "xMidYMid meet",
        progressiveLoad: false,
      },
    });

    animRef.current = anim;

    const syncPlayback = () => {
      if (destroyed) return;
      anim.setSpeed(speedRef.current);
      if (reduceMotion) {
        anim.goToAndStop(144, true);
      } else if (document.visibilityState === "visible" && playingRef.current) {
        anim.play();
      } else {
        anim.pause();
      }
    };

    anim.addEventListener("DOMLoaded", syncPlayback);

    const handleVisibility = () => syncPlayback();
    const handleMotion = (e: MediaQueryListEvent) => {
      reduceMotion = e.matches;
      syncPlayback();
    };

    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery.addEventListener("change", handleMotion);

    return () => {
      destroyed = true;
      anim.removeEventListener("DOMLoaded", syncPlayback);
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery.removeEventListener("change", handleMotion);
      anim.destroy();
      animRef.current = null;
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`relative aspect-[700/605] select-none overflow-hidden rounded-3xl ${className}`}
    >
      {/* Light mode soft ice-blue radial fade matching harness.io; Dark mode glowing neon-cyan aura */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_60%_45%,rgba(214,236,252,0.78)_0%,rgba(238,247,254,0.45)_55%,transparent_84%)] dark:bg-[radial-gradient(ellipse_at_55%_45%,rgba(14,165,233,0.22)_0%,rgba(12,20,38,0.55)_58%,transparent_85%)]" />

      <div
        ref={containerRef}
        className="relative h-full w-full dark:[filter:invert(0.92)_hue-rotate(180deg)_saturate(1.45)_brightness(1.06)_contrast(1.06)] transition-[filter] duration-300"
      />
    </div>
  );
}
