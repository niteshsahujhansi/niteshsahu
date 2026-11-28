"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { HyperdriveColorMode, HyperdriveConfig } from "./types";
import { usePortfolio } from "@/context/PortfolioContext";

interface HyperdriveBgProps {
  config: HyperdriveConfig;
}

interface StarMeta {
  x: number;
  y: number;
  z: number;
  speedMul: number;
  tColor: number;
}

const MAX_STARS = 6000;
const Z_MIN = -120;
const Z_MAX = 8;
const R_MIN = 1.25;
const R_MAX = 24;
const BASE_FOV = 54;

function computeHue(
  mode: HyperdriveColorMode,
  hue: number,
  hue2: number,
  t: number
): number {
  if (mode === "rainbow") {
    return (((360 * t) % 360) + 360) % 360;
  }
  if (mode === "dual") {
    const clamped = Math.max(0, Math.min(1, t));
    const diff = ((((hue2 - hue) % 360) + 540) % 360) - 180;
    return (((hue + diff * clamped) % 360) + 360) % 360;
  }
  return ((hue % 360) + 360) % 360;
}

function spawnStarXY(): { x: number; y: number } {
  const angle = Math.random() * Math.PI * 2;
  const radius = R_MIN + Math.pow(Math.random(), 0.72) * (R_MAX - R_MIN);
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
  };
}

export function HyperdriveBg({ config }: HyperdriveBgProps) {
  const { theme } = usePortfolio();
  const containerRef = useRef<HTMLDivElement>(null);

  const configRef = useRef(config);
  const themeRef = useRef(theme);
  const updateAppearanceRef = useRef<() => void>(() => {});

  useEffect(() => {
    configRef.current = config;
    updateAppearanceRef.current();
  }, [config]);

  useEffect(() => {
    themeRef.current = theme;
    updateAppearanceRef.current();
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;
    let isVisible = document.visibilityState === "visible";

    let width = Math.max(1, container.clientWidth);
    let height = Math.max(1, container.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(BASE_FOV, width / height, 0.1, 200);
    camera.position.set(0, 0, 6);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.9,
      0.3,
      0.2
    );
    const outputPass = new OutputPass();
    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);

    // Pre-allocate LineSegments buffers for up to MAX_STARS (2 vertices per star)
    const stars: StarMeta[] = Array.from({ length: MAX_STARS }, () => {
      const { x, y } = spawnStarXY();
      return {
        x,
        y,
        z: Z_MIN + Math.random() * (Z_MAX - Z_MIN),
        speedMul: 0.65 + 0.75 * Math.random(),
        tColor: Math.random(),
      };
    });

    const positions = new Float32Array(MAX_STARS * 2 * 3);
    const colors = new Float32Array(MAX_STARS * 2 * 3);

    const geometry = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(positions, 3);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    const colorAttr = new THREE.BufferAttribute(colors, 3);
    colorAttr.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute("position", posAttr);
    geometry.setAttribute("color", colorAttr);

    const material = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const lines = new THREE.LineSegments(geometry, material);
    scene.add(lines);

    const tempColor = new THREE.Color();

    const syncColorsAndMaterial = () => {
      const cfg = configRef.current;
      const isDark = themeRef.current === "dark";

      const bgColor = new THREE.Color(isDark ? "#05060a" : "#faf9f6");
      renderer.setClearColor(bgColor, 1);
      scene.background = bgColor;

      bloomPass.strength = isDark ? 0.9 : 0;
      material.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
      material.opacity = isDark ? 1 : 0.88;
      material.needsUpdate = true;

      const sat = isDark ? 100 : 86;
      const lum = isDark ? 62 : 44;
      const tailDim = isDark ? 0.28 : 0.22;

      for (let i = 0; i < MAX_STARS; i++) {
        const h = Math.round(
          computeHue(cfg.colorMode, cfg.hue, cfg.hue2, stars[i].tColor)
        );
        tempColor.setStyle(`hsl(${h}, ${sat}%, ${lum}%)`);

        const base = i * 6;
        // Head vertex (front, closer to camera)
        colors[base] = tempColor.r;
        colors[base + 1] = tempColor.g;
        colors[base + 2] = tempColor.b;
        // Tail vertex (faded back along Z)
        colors[base + 3] = tempColor.r * tailDim;
        colors[base + 4] = tempColor.g * tailDim;
        colors[base + 5] = tempColor.b * tailDim;
      }
      colorAttr.needsUpdate = true;
    };

    updateAppearanceRef.current = syncColorsAndMaterial;
    syncColorsAndMaterial();

    let pressing = false;
    let boostMix = 0;
    let rafId = 0;
    let last = performance.now();

    const updateFrame = (now: number, stepMotion: boolean) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const cfg = configRef.current;
      const activeCount = Math.max(
        500,
        Math.min(MAX_STARS, Math.round(cfg.count))
      );
      geometry.setDrawRange(0, activeCount * 2);

      if (stepMotion) {
        const targetMix = pressing ? 1 : 0;
        const rate = pressing ? 4.2 : 2.1;
        boostMix += (targetMix - boostMix) * Math.min(1, rate * dt);
      } else {
        boostMix = 0;
      }

      const speedFactor = cfg.cruise * (1 + (cfg.warpBoost - 1) * boostMix);
      const targetFov = BASE_FOV + Math.min(20, (cfg.warpBoost - 1) * 3.6) * boostMix;
      if (Math.abs(camera.fov - targetFov) > 0.02) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }

      const travelSpeed = 20 * speedFactor;
      const streakBase = (0.35 + 2.1 * speedFactor) * cfg.streak;

      for (let i = 0; i < activeCount; i++) {
        const s = stars[i];
        if (stepMotion) {
          s.z += travelSpeed * s.speedMul * dt;
          if (s.z > Z_MAX) {
            const next = spawnStarXY();
            s.x = next.x;
            s.y = next.y;
            s.z = Z_MIN + (s.z - Z_MAX);
          }
        }

        const len = Math.max(0.14, streakBase * s.speedMul);
        const base = i * 6;

        // Head vertex
        positions[base] = s.x;
        positions[base + 1] = s.y;
        positions[base + 2] = s.z;
        // Tail vertex
        positions[base + 3] = s.x;
        positions[base + 4] = s.y;
        positions[base + 5] = s.z - len;
      }

      posAttr.needsUpdate = true;
      composer.render();
    };

    const tick = (now: number) => {
      const animate = configRef.current.animated && !reduceMotion && isVisible;
      updateFrame(now, animate);
      if (animate) {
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
        updateFrame(performance.now(), false);
      }
    };

    updateAppearanceRef.current = () => {
      syncColorsAndMaterial();
      if (!configRef.current.animated || reduceMotion) {
        updateFrame(performance.now(), false);
      }
    };

    const handleResize = () => {
      width = Math.max(1, container.clientWidth);
      height = Math.max(1, container.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      composer.setSize(width, height);
      bloomPass.resolution.set(width, height);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        target.closest("button, a, input, select, label, aside, header")
      ) {
        return;
      }
      pressing = true;
    };

    const handlePointerUp = () => {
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

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    document.documentElement.addEventListener("mouseleave", handlePointerUp);
    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery.addEventListener("change", handleMotionChange);

    startOrRedraw();

    return () => {
      updateAppearanceRef.current = () => {};
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      document.documentElement.removeEventListener("mouseleave", handlePointerUp);
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery.removeEventListener("change", handleMotionChange);
      geometry.dispose();
      material.dispose();
      bloomPass.dispose();
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#faf9f6] dark:bg-[#05060a] transition-colors duration-300"
    />
  );
}
