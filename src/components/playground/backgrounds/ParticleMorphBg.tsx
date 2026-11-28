"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { MorphColorMode, ParticleMorphConfig } from "./types";
import { usePortfolio } from "@/context/PortfolioContext";

interface ParticleMorphBgProps {
  config: ParticleMorphConfig;
  morphTrigger?: number;
}

function computeHue(
  mode: MorphColorMode,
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

function buildShapes(count: number): [Float32Array, Float32Array, Float32Array, Float32Array] {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const R = 2.6;
  const sphere = new Float32Array(count * 3);
  const cube = new Float32Array(count * 3);
  const torus = new Float32Array(count * 3);
  const cone = new Float32Array(count * 3);

  const denom = Math.max(1, count - 1);

  for (let d = 0; d < count; d++) {
    const k = d * 3;

    // Shape 0: Fibonacci Sphere (R = 2.6)
    const m = 1 - (d / denom) * 2;
    const g = Math.sqrt(Math.max(0, 1 - m * m));
    const v = goldenAngle * d;
    sphere[k] = Math.cos(v) * g * R;
    sphere[k + 1] = R * m;
    sphere[k + 2] = Math.sin(v) * g * R;

    // Shape 1: Cube (uniform random across 6 faces, half-extent 2.6)
    const u1 = 2 * Math.random() - 1;
    const u2 = 2 * Math.random() - 1;
    switch (Math.floor(6 * Math.random())) {
      case 0:
        cube[k] = R;
        cube[k + 1] = R * u1;
        cube[k + 2] = R * u2;
        break;
      case 1:
        cube[k] = -R;
        cube[k + 1] = R * u1;
        cube[k + 2] = R * u2;
        break;
      case 2:
        cube[k] = R * u1;
        cube[k + 1] = R;
        cube[k + 2] = R * u2;
        break;
      case 3:
        cube[k] = R * u1;
        cube[k + 1] = -R;
        cube[k + 2] = R * u2;
        break;
      case 4:
        cube[k] = R * u1;
        cube[k + 1] = R * u2;
        cube[k + 2] = R;
        break;
      default:
        cube[k] = R * u1;
        cube[k + 1] = R * u2;
        cube[k + 2] = -R;
        break;
    }

    // Shape 2: Torus (major 1.872 = 2.6 * 0.72, minor 0.78 = 2.6 * 0.3)
    const w = goldenAngle * d;
    const phi = goldenAngle * d * 2;
    const major = 1.872;
    const minor = 0.78;
    torus[k] = (major + minor * Math.cos(phi)) * Math.cos(w);
    torus[k + 1] = minor * Math.sin(phi);
    torus[k + 2] = (major + minor * Math.cos(phi)) * Math.sin(w);

    // Shape 3: Cone (apex +2.47, base -2.47, height 4.94, radius 2.47)
    const T = Math.random();
    const C = 2.47 * T;
    const E = Math.random() * Math.PI * 2;
    cone[k] = Math.cos(E) * C;
    cone[k + 1] = 4.94 * (0.5 - T);
    cone[k + 2] = Math.sin(E) * C;
  }

  return [sphere, cube, torus, cone];
}

function buildColors(
  count: number,
  colorMode: MorphColorMode,
  hue: number,
  hue2: number,
  isDark: boolean
): Float32Array {
  const colors = new Float32Array(count * 3);
  const tempColor = new THREE.Color();
  const denom = Math.max(1, count - 1);
  const sat = isDark ? 100 : 88;
  const lum = isDark ? 62 : 44;

  for (let d = 0; d < count; d++) {
    const f = d / denom;
    const h = Math.round(computeHue(colorMode, hue, hue2, f));
    tempColor.setStyle(`hsl(${h}, ${sat}%, ${lum}%)`);
    const k = d * 3;
    colors[k] = tempColor.r;
    colors[k + 1] = tempColor.g;
    colors[k + 2] = tempColor.b;
  }

  return colors;
}

export function ParticleMorphBg({
  config,
  morphTrigger = 0,
}: ParticleMorphBgProps) {
  const { theme } = usePortfolio();
  const containerRef = useRef<HTMLDivElement>(null);

  const configRef = useRef(config);
  const themeRef = useRef(theme);
  const advanceRef = useRef<() => void>(() => {});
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
    if (morphTrigger > 0) {
      advanceRef.current();
    }
  }, [morphTrigger]);

  const countClamp = Math.min(
    12000,
    Math.max(1000, Math.round(config.count))
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;
    let isVisible = document.visibilityState === "visible";

    let width = Math.max(1, container.clientWidth);
    let height = Math.max(1, container.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(0, 0, 7);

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

    // OrbitControls matching exact reference config
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.6;
    controls.zoomSpeed = 0.9;
    controls.panSpeed = 0.8;
    controls.screenSpacePanning = true;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 0.6;
    controls.minDistance = 1.5;
    controls.maxDistance = 60;
    controls.mouseButtons = {
      LEFT: THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.PAN,
      RIGHT: THREE.MOUSE.PAN,
    };
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };

    // Post-processing Composer + Bloom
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

    // Build point cloud geometry
    const shapes = buildShapes(countClamp);
    const positions = new Float32Array(shapes[0]);
    const phases = new Float32Array(countClamp);
    for (let i = 0; i < countClamp; i++) {
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geometry = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(positions, 3);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute("position", posAttr);

    const initCfg = configRef.current;
    const initDark = themeRef.current === "dark";
    const initialColors = buildColors(
      countClamp,
      initCfg.colorMode,
      initCfg.hue,
      initCfg.hue2,
      initDark
    );
    const colorAttr = new THREE.BufferAttribute(initialColors, 3);
    geometry.setAttribute("color", colorAttr);

    const material = new THREE.PointsMaterial({
      size: Math.max(0.005, initCfg.pointSize),
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: initDark ? 1 : 0.9,
      depthWrite: false,
      blending: initDark ? THREE.AdditiveBlending : THREE.NormalBlending,
    });

    const group = new THREE.Group();
    const points = new THREE.Points(geometry, material);
    group.add(points);
    scene.add(group);

    const state = {
      from: 0,
      to: 1,
      progress: 0,
      hold: 0,
      settled: false,
      pending: false,
    };

    const advance = () => {
      if (state.settled) {
        state.from = state.to;
        state.to = (state.to + 1) % 4;
        state.progress = 0;
        state.hold = 0;
        state.settled = false;
        state.pending = false;
      } else {
        state.pending = true;
      }
    };

    advanceRef.current = advance;

    const applyAppearance = () => {
      const cfg = configRef.current;
      const isDark = themeRef.current === "dark";

      const bgHex = isDark ? "#05060a" : "#faf9f6";
      const bgColor = new THREE.Color(bgHex);
      renderer.setClearColor(bgColor, 1);
      scene.background = bgColor;

      bloomPass.strength = isDark ? 0.9 : 0;
      material.size = Math.max(0.005, cfg.pointSize);
      material.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
      material.opacity = isDark ? 1 : 0.9;
      material.needsUpdate = true;

      const updatedColors = buildColors(
        countClamp,
        cfg.colorMode,
        cfg.hue,
        cfg.hue2,
        isDark
      );
      (colorAttr.array as Float32Array).set(updatedColors);
      colorAttr.needsUpdate = true;
    };

    updateAppearanceRef.current = applyAppearance;
    applyAppearance();

    // Click-to-morph (distinguished from orbit drag by < 5px movement)
    let downX = 0;
    let downY = 0;
    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      downX = e.clientX;
      downY = e.clientY;
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) < 5) {
        advance();
      }
    };
    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("pointerup", handlePointerUp);

    let rafId = 0;
    let last = performance.now();

    const renderScene = (now: number, stepMotion: boolean) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const tSec = 0.001 * now;
      const cfg = configRef.current;
      const morphSpeed = Math.max(0.05, cfg.morphSpeed);
      const autoMorph = cfg.autoMorph;

      if (stepMotion) {
        group.rotation.y += 0.12 * dt;

        const fromArr = shapes[state.from];
        const toArr = shapes[state.to];
        const posArr = posAttr.array as Float32Array;

        if (!state.settled) {
          state.progress = Math.min(1, state.progress + dt * morphSpeed * 0.6);
          const p = state.progress;
          const ease = p * p * (3 - 2 * p);
          const amp = (1 - ease) * 0.18;

          for (let d = 0; d < countClamp; d++) {
            const k = d * 3;
            const ph = phases[d];
            posArr[k] =
              fromArr[k] +
              (toArr[k] - fromArr[k]) * ease +
              Math.sin(1.7 * tSec + ph) * amp;
            posArr[k + 1] =
              fromArr[k + 1] +
              (toArr[k + 1] - fromArr[k + 1]) * ease +
              Math.cos(1.5 * tSec + 1.3 * ph) * amp;
            posArr[k + 2] =
              fromArr[k + 2] +
              (toArr[k + 2] - fromArr[k + 2]) * ease +
              Math.sin(1.9 * tSec + 0.7 * ph) * amp;
          }

          if (state.progress >= 1) {
            state.settled = true;
            state.hold = 0.8;
          }
        } else {
          for (let d = 0; d < countClamp; d++) {
            const k = d * 3;
            const ph = phases[d];
            posArr[k] = toArr[k] + 0.025 * Math.sin(1.2 * tSec + ph);
            posArr[k + 1] = toArr[k + 1] + 0.025 * Math.cos(1.1 * tSec + 1.3 * ph);
            posArr[k + 2] = toArr[k + 2] + 0.025 * Math.sin(1.3 * tSec + 0.7 * ph);
          }

          if (state.pending) {
            state.pending = false;
            advance();
          } else if (autoMorph) {
            state.hold -= dt;
            if (state.hold <= 0) {
              advance();
            }
          }
        }

        posAttr.needsUpdate = true;
      }

      controls.update();
      composer.render();
    };

    const tick = (now: number) => {
      const animate = configRef.current.animated && !reduceMotion && isVisible;
      renderScene(now, animate);
      if (isVisible) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (rafId === 0 && isVisible) {
        last = performance.now();
        rafId = window.requestAnimationFrame(tick);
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

    const handleVisibility = () => {
      isVisible = document.visibilityState === "visible";
      if (isVisible) {
        startLoop();
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reduceMotion = e.matches;
    };

    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery.addEventListener("change", handleMotionChange);
    startLoop();

    return () => {
      advanceRef.current = () => {};
      updateAppearanceRef.current = () => {};
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery.removeEventListener("change", handleMotionChange);
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointerup", handlePointerUp);
      controls.dispose();
      geometry.dispose();
      material.dispose();
      bloomPass.dispose();
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [countClamp]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden bg-[#faf9f6] dark:bg-[#05060a] transition-colors duration-300"
    />
  );
}
