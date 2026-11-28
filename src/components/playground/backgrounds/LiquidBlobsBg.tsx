"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { LIQUID_PALETTES, LiquidBlobsConfig } from "./types";

interface LiquidBlobsBgProps {
  config: LiquidBlobsConfig;
}

interface BlobBody {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  orbitAmpX: number;
  orbitAmpY: number;
  freqX: number;
  freqY: number;
  phase: number;
  wobblePhase: number;
}

const MAX_BLOBS = 18;

// Normalized composition inspired by patrickheng.com:
// Huge primary hero anchor + far-right overflow + kissing top-right cluster + scattered ink drops
const BLOB_SEEDS: Array<{
  hx: number;
  hy: number;
  r: number;
  ax: number;
  ay: number;
  fx: number;
  fy: number;
}> = [
  // Primary massive central-right dark mass
  { hx: 0.57, hy: 0.55, r: 0.41, ax: 0.045, ay: 0.04, fx: 0.34, fy: 0.27 },
  // Huge right-edge mass bleeding off canvas
  { hx: 0.99, hy: 0.5, r: 0.34, ax: 0.035, ay: 0.055, fx: 0.28, fy: 0.33 },
  // Bottom-right emerging blob
  { hx: 0.79, hy: 0.08, r: 0.13, ax: 0.04, ay: 0.035, fx: 0.48, fy: 0.39 },
  // Top-right kissing cluster (3 merging ink drops)
  { hx: 0.83, hy: 0.82, r: 0.058, ax: 0.045, ay: 0.04, fx: 0.62, fy: 0.51 },
  { hx: 0.875, hy: 0.825, r: 0.062, ax: 0.05, ay: 0.045, fx: 0.55, fy: 0.67 },
  { hx: 0.915, hy: 0.87, r: 0.042, ax: 0.04, ay: 0.04, fx: 0.72, fy: 0.58 },
  // Floating left & bottom droplets
  { hx: 0.11, hy: 0.37, r: 0.036, ax: 0.05, ay: 0.045, fx: 0.52, fy: 0.44 },
  { hx: 0.245, hy: 0.34, r: 0.044, ax: 0.055, ay: 0.05, fx: 0.45, fy: 0.58 },
  { hx: 0.525, hy: 0.11, r: 0.039, ax: 0.055, ay: 0.04, fx: 0.61, fy: 0.49 },
  // Mid-right satellite drops
  { hx: 0.785, hy: 0.77, r: 0.022, ax: 0.06, ay: 0.055, fx: 0.85, fy: 0.74 },
  { hx: 0.825, hy: 0.55, r: 0.03, ax: 0.05, ay: 0.065, fx: 0.78, fy: 0.61 },
  { hx: 0.425, hy: 0.96, r: 0.036, ax: 0.05, ay: 0.035, fx: 0.54, fy: 0.47 },
  // Extra dynamic droplets (visible as count increases up to 18)
  { hx: 0.36, hy: 0.72, r: 0.032, ax: 0.075, ay: 0.06, fx: 0.68, fy: 0.59 },
  { hx: 0.67, hy: 0.89, r: 0.035, ax: 0.06, ay: 0.045, fx: 0.73, fy: 0.64 },
  { hx: 0.17, hy: 0.17, r: 0.028, ax: 0.06, ay: 0.055, fx: 0.81, fy: 0.69 },
  { hx: 0.33, hy: 0.14, r: 0.024, ax: 0.07, ay: 0.05, fx: 0.92, fy: 0.77 },
  { hx: 0.66, hy: 0.21, r: 0.046, ax: 0.065, ay: 0.055, fx: 0.64, fy: 0.53 },
  { hx: 0.46, hy: 0.45, r: 0.038, ax: 0.07, ay: 0.065, fx: 0.58, fy: 0.71 },
];

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uCount;
  uniform float uGoo;
  uniform float uWobble;
  uniform vec3 uBgColor;
  uniform vec3 uBlobColor;
  uniform vec4 uBlobs[${MAX_BLOBS}]; // xy = normalized aspect coords, z = radius, w = wobble phase
  uniform vec3 uRipple; // xy = center, z = wave intensity

  float smin(float a, float b, float k) {
    if (k <= 0.0001) return min(a, b);
    float h = max(k - abs(a - b), 0.0) / k;
    return min(a, b) - h * h * k * 0.25;
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = vec2(vUv.x * aspect, vUv.y);

    float d = 10.0;

    for (int i = 0; i < ${MAX_BLOBS}; i++) {
      if (float(i) >= uCount) break;
      vec4 blob = uBlobs[i];
      vec2 center = vec2(blob.x * aspect, blob.y);
      vec2 diff = p - center;
      float dist = length(diff);
      float angle = atan(diff.y, diff.x);

      // Multi-harmonic organic ink wobble along the blob boundary
      float ph = blob.w;
      float w1 = sin(angle * 3.0 + uTime * 1.15 + ph);
      float w2 = cos(angle * 5.0 - uTime * 0.85 + ph * 1.7);
      float w3 = sin(angle * 2.0 + uTime * 0.65 - ph * 0.9);
      float organicOffset = (w1 * 0.45 + w2 * 0.3 + w3 * 0.25) * uWobble * 0.032 * clamp(blob.z * 2.8, 0.35, 1.25);

      // Subtle membrane vibration during click shockwaves
      float rippleWave = sin(length(p - vec2(uRipple.x * aspect, uRipple.y)) * 22.0 - uTime * 14.0) * uRipple.z * 0.014;

      float sdf = dist - (blob.z + organicOffset + rippleWave);
      d = smin(d, sdf, uGoo);
    }

    // Smooth anti-aliased edge
    float aa = 1.65 / max(uResolution.y, 1.0);
    float mask = 1.0 - smoothstep(-aa, aa, d);

    vec3 col = mix(uBgColor, uBlobColor, mask);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function LiquidBlobsBg({ config }: LiquidBlobsBgProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const configRef = useRef(config);
  const syncUniformsRef = useRef<() => void>(() => {});

  useEffect(() => {
    configRef.current = config;
    syncUniformsRef.current();
  }, [config]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;
    let isVisible = document.visibilityState === "visible";

    let width = Math.max(1, container.clientWidth);
    let height = Math.max(1, container.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const blobs: BlobBody[] = BLOB_SEEDS.map((seed, idx) => ({
      homeX: seed.hx,
      homeY: seed.hy,
      x: seed.hx,
      y: seed.hy,
      vx: 0,
      vy: 0,
      radius: seed.r,
      orbitAmpX: seed.ax,
      orbitAmpY: seed.ay,
      freqX: seed.fx,
      freqY: seed.fy,
      phase: idx * 1.17,
      wobblePhase: idx * 2.09,
    }));

    const blobUniformArray = Array.from(
      { length: MAX_BLOBS },
      () => new THREE.Vector4(0, 0, 0, 0)
    );

    const paletteSpec = LIQUID_PALETTES[configRef.current.palette];
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uResolution: { value: new THREE.Vector2(width, height) },
        uTime: { value: 0 },
        uCount: { value: configRef.current.count },
        uGoo: { value: configRef.current.goo },
        uWobble: { value: configRef.current.wobble },
        uBgColor: { value: new THREE.Color(paletteSpec.bgHex) },
        uBlobColor: { value: new THREE.Color(paletteSpec.blobHex) },
        uBlobs: { value: blobUniformArray },
        uRipple: { value: new THREE.Vector3(0.5, 0.5, 0) },
      },
    });

    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const quad = new THREE.Mesh(quadGeo, material);
    scene.add(quad);

    const syncUniforms = () => {
      const cfg = configRef.current;
      const pal = LIQUID_PALETTES[cfg.palette];
      material.uniforms.uCount.value = cfg.count;
      material.uniforms.uGoo.value = cfg.goo;
      material.uniforms.uWobble.value = cfg.wobble;
      (material.uniforms.uBgColor.value as THREE.Color).set(pal.bgHex);
      (material.uniforms.uBlobColor.value as THREE.Color).set(pal.blobHex);
    };
    syncUniformsRef.current = syncUniforms;

    const pointer = {
      active: false,
      x: 0.5,
      y: 0.5,
      vx: 0,
      vy: 0,
    };

    let rippleIntensity = 0;
    let rippleX = 0.5;
    let rippleY = 0.5;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = 1.0 - (e.clientY - rect.top) / rect.height;
      pointer.vx = nx - pointer.x;
      pointer.vy = ny - pointer.y;
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        target.closest("button, a, input, select, aside, header, label")
      ) {
        return;
      }
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const cx = (e.clientX - rect.left) / rect.width;
      const cy = 1.0 - (e.clientY - rect.top) / rect.height;
      const aspect = width / Math.max(height, 1);

      rippleX = cx;
      rippleY = cy;
      rippleIntensity = 1.0;

      // Radial impulse on nearby blobs when clicking open canvas
      for (let i = 0; i < blobs.length; i++) {
        const b = blobs[i];
        const dx = (b.x - cx) * aspect;
        const dy = b.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.72 && dist > 0.001) {
          const force = (1 - dist / 0.72) * (0.35 / Math.max(b.radius * 4.5, 0.25));
          b.vx += (dx / dist) * force;
          b.vy += (dy / dist) * force;
        }
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("click", handleClick);

    let rafId = 0;
    let simTime = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const cfg = configRef.current;
      const aspect = width / Math.max(height, 1);

      if (cfg.animated && !reduceMotion && isVisible) {
        simTime += dt * cfg.speed;
      }

      if (rippleIntensity > 0.001) {
        rippleIntensity *= Math.pow(0.06, dt);
      } else {
        rippleIntensity = 0;
      }

      const activeCount = Math.min(MAX_BLOBS, cfg.count);
      for (let i = 0; i < activeCount; i++) {
        const b = blobs[i];
        const targetX =
          b.homeX + Math.sin(simTime * b.freqX + b.phase) * b.orbitAmpX;
        const targetY =
          b.homeY + Math.cos(simTime * b.freqY + b.phase * 1.3) * b.orbitAmpY;

        if (!reduceMotion) {
          // Spring back toward wandering home coordinate
          const kSpring = 4.2;
          b.vx += (targetX - b.x) * kSpring * dt;
          b.vy += (targetY - b.y) * kSpring * dt;

          // Interactive cursor liquid repulsion
          if (pointer.active) {
            const dx = (b.x - pointer.x) * aspect;
            const dy = b.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            const influenceRadius = b.radius + 0.26;
            if (dist < influenceRadius && dist > 0.0005) {
              const norm = 1 - dist / influenceRadius;
              const massFactor = 0.24 / Math.max(b.radius * 2.2, 0.14);
              const push = norm * norm * 1.35 * massFactor;
              b.vx += ((dx / dist) / aspect) * push * dt * 8.0 + pointer.vx * norm * 0.45;
              b.vy += (dy / dist) * push * dt * 8.0 + pointer.vy * norm * 0.45;
            }
          }

          // Smooth viscous fluid damping
          const damping = Math.exp(-3.4 * dt);
          b.vx *= damping;
          b.vy *= damping;

          b.x += b.vx * dt;
          b.y += b.vy * dt;
        } else {
          b.x = b.homeX;
          b.y = b.homeY;
        }

        blobUniformArray[i].set(b.x, b.y, b.radius, b.wobblePhase);
      }

      pointer.vx *= 0.85;
      pointer.vy *= 0.85;

      material.uniforms.uTime.value = simTime;
      (material.uniforms.uRipple.value as THREE.Vector3).set(
        rippleX,
        rippleY,
        rippleIntensity
      );

      renderer.render(scene, camera);

      if (isVisible) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const handleResize = () => {
      width = Math.max(1, container.clientWidth);
      height = Math.max(1, container.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      (material.uniforms.uResolution.value as THREE.Vector2).set(width, height);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    const handleVisibility = () => {
      isVisible = document.visibilityState === "visible";
      if (isVisible && rafId === 0) {
        last = performance.now();
        rafId = window.requestAnimationFrame(tick);
      } else if (!isVisible && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleMotion = (e: MediaQueryListEvent) => {
      reduceMotion = e.matches;
    };

    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery.addEventListener("change", handleMotion);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("click", handleClick);
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery.removeEventListener("change", handleMotion);
      quadGeo.dispose();
      material.dispose();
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
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden"
    />
  );
}
