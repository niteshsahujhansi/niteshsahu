"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import * as CANNON from "cannon-es";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { usePortfolio } from "@/context/PortfolioContext";
import { portfolioData } from "@/data/portfolioData";
import {
  RotateCcw,
  Volume2,
  VolumeX,
  Zap,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  FlipHorizontal2,
  Gamepad2,
  Trophy,
  ExternalLink,
} from "lucide-react";

interface DynamicProp {
  body: CANNON.Body;
  mesh: THREE.Object3D;
  initPos: CANNON.Vec3;
  initQuat: CANNON.Quaternion;
}

interface DustParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

interface SkidMark {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
}

interface ControlInput {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  brake: boolean;
  boost: boolean;
}

interface ZoneStation {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  tech?: string[];
  link?: string;
  x: number;
  z: number;
  radius: number;
}

// Paved square coral tile grid texture with subtle color jitter & confetti dots
function createPlazaTileTexture(isDark: boolean): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const baseColor = isDark ? "#ef6340" : "#f77d48";
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, size, size);

    const tiles = 8;
    const tileSize = size / tiles;
    for (let row = 0; row < tiles; row++) {
      for (let col = 0; col < tiles; col++) {
        const seed = Math.sin(row * 12.9898 + col * 78.233) * 43758.5453;
        const frac = seed - Math.floor(seed);
        const shade = (frac - 0.5) * 14;
        const r = Math.min(255, Math.max(0, (isDark ? 242 : 248) + shade));
        const g = Math.min(255, Math.max(0, (isDark ? 98 : 124) + shade * 0.7));
        const b = Math.min(255, Math.max(0, (isDark ? 64 : 74) + shade * 0.5));
        ctx.fillStyle = `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
        ctx.fillRect(
          col * tileSize + 1.5,
          row * tileSize + 1.5,
          tileSize - 3,
          tileSize - 3
        );
      }
    }

    // Scattered festival confetti bits like bruno-simon.com plaza
    const confettiColors = ["#b91c1c", "#4c1d95", "#fde68a", "#fb7185"];
    for (let i = 0; i < 42; i++) {
      const s1 = Math.sin(i * 45.21 + 1.7) * 9123.4;
      const s2 = Math.cos(i * 19.83 + 4.2) * 5321.9;
      const cx = (s1 - Math.floor(s1)) * size;
      const cy = (s2 - Math.floor(s2)) * size;
      ctx.fillStyle = confettiColors[i % confettiColors.length];
      ctx.globalAlpha = 0.45;
      ctx.fillRect(cx, cy, 4, 2.5);
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createCheckeredLineTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const cols = 16;
    const rows = 4;
    const cw = canvas.width / cols;
    const ch = canvas.height / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? "#f8fafc" : "#18181b";
        ctx.fillRect(c * cw, r * ch, cw, ch);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCurbTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const stripes = 16;
    const sw = canvas.width / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#e11d48" : "#f8fafc";
      ctx.fillRect(i * sw, 0, sw, canvas.height);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createFlagBannerTexture(label: string, accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#191522";
    ctx.fillRect(0, 0, 256, 640);

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, 236, 620);

    // Geometric pyramid emblem like Three.js Journey feather flag
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 3.5;
    const cx = 128;
    const topY = 470;
    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx - 56, topY + 95);
    ctx.lineTo(cx + 56, topY + 95);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - 28, topY + 48);
    ctx.lineTo(cx + 28, topY + 48);
    ctx.lineTo(cx, topY + 95);
    ctx.closePath();
    ctx.stroke();

    // Vertical text label
    ctx.save();
    ctx.translate(128, 255);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = "#fce7f3";
    ctx.font = "900 44px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 0, 0);
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function drawLeaderboardCanvas(
  canvas: HTMLCanvasElement,
  bestLapSec: number | null
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = "#2b2434";
  ctx.fillRect(0, 0, w, h);

  // Header gradient glow strip
  const headerGrad = ctx.createLinearGradient(0, 0, w, 0);
  headerGrad.addColorStop(0, "#f97316");
  headerGrad.addColorStop(0.5, "#fbbf24");
  headerGrad.addColorStop(1, "#f97316");
  ctx.fillStyle = "#3a2e46";
  ctx.fillRect(0, 0, w, 92);
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 88, w, 4);

  ctx.fillStyle = "#fde047";
  ctx.font = "900 48px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("LEADERBOARD", w / 2, 46);

  const fmt = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    const whole = Math.floor(rem);
    const ms = Math.round((rem - whole) * 1000);
    return `${String(mins).padStart(2, "0")}:${String(whole).padStart(
      2,
      "0"
    )}:${String(ms).padStart(3, "0")}`;
  };

  const rows: Array<[string, string, boolean]> = [
    ["YOU", bestLapSec !== null ? fmt(bestLapSec) : "--:--:---", bestLapSec !== null],
    ["NIT", "00:18:420", false],
    ["KOR", "00:21:683", false],
    ["AAR", "00:24:190", false],
    ["RUB", "00:27:573", false],
    ["BFR", "00:31:697", false],
    ["ARN", "00:35:805", false],
    ["BEN", "00:40:597", false],
  ];

  ctx.font = "800 32px ui-monospace, SFMono-Regular, monospace";
  rows.forEach(([tag, time, highlight], idx) => {
    const y = 138 + idx * 46;
    if (highlight) {
      ctx.fillStyle = "rgba(251, 191, 36, 0.16)";
      ctx.fillRect(18, y - 20, w - 36, 38);
    }
    ctx.textAlign = "left";
    ctx.fillStyle = highlight ? "#fde047" : "#f5d0fe";
    ctx.fillText(tag, 32, y);
    ctx.textAlign = "right";
    ctx.fillStyle = highlight ? "#ffffff" : "#f8fafc";
    ctx.fillText(time, w - 32, y);
  });
}

function createRoadLabelTexture(text: string, sub?: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 172;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
    ctx.font = "900 54px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, canvas.width / 2, sub ? 66 : canvas.height / 2);

    if (sub) {
      ctx.fillStyle = "rgba(255, 245, 235, 0.84)";
      ctx.font = "700 24px system-ui, -apple-system, sans-serif";
      ctx.fillText(sub, canvas.width / 2, 122);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Upgraded Chunky Off-Road Festival Buggy matching bruno-simon.com aesthetics
function buildFestivalBuggyMesh(): {
  root: THREE.Group;
  bodyVisual: THREE.Group;
  brakeMat: THREE.MeshStandardMaterial;
  flameLeft: THREE.Mesh;
  flameRight: THREE.Mesh;
} {
  const root = new THREE.Group();
  const bodyVisual = new THREE.Group();
  root.add(bodyVisual);

  const paintMat = new THREE.MeshStandardMaterial({
    color: "#e63946",
    roughness: 0.38,
    metalness: 0.1,
  });
  const chassisDarkMat = new THREE.MeshStandardMaterial({
    color: "#1b1d26",
    roughness: 0.65,
    metalness: 0.22,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: "#cbd5e1",
    roughness: 0.32,
    metalness: 0.72,
  });
  const cockpitGlowMat = new THREE.MeshStandardMaterial({
    color: "#c084fc",
    emissive: "#a855f7",
    emissiveIntensity: 1.6,
    roughness: 0.25,
  });
  const screenCyanMat = new THREE.MeshStandardMaterial({
    color: "#7dd3fc",
    emissive: "#38bdf8",
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: "#fff7d6",
    emissive: "#fde68a",
    emissiveIntensity: 1.65,
    roughness: 0.2,
  });
  const brakeMat = new THREE.MeshStandardMaterial({
    color: "#ff2a2a",
    emissive: "#ef4444",
    emissiveIntensity: 0.65,
    roughness: 0.3,
  });

  // Lower skid plate + armored tub
  const lowerTub = new THREE.Mesh(
    new THREE.BoxGeometry(1.62, 0.34, 3.04),
    chassisDarkMat
  );
  lowerTub.position.set(0, -0.02, 0);
  lowerTub.castShadow = true;
  lowerTub.receiveShadow = true;
  bodyVisual.add(lowerTub);

  // Sculpted side fenders
  [-0.82, 0.82].forEach((fx) => {
    [-0.95, 0.98].forEach((fz) => {
      const fender = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.16, 0.74),
        chassisDarkMat
      );
      fender.position.set(fx, 0.24, fz);
      fender.castShadow = true;
      bodyVisual.add(fender);
    });
  });

  // Main painted hood & lower doors
  const hood = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.4, 1.3),
    paintMat
  );
  hood.position.set(0, 0.24, -0.78);
  hood.castShadow = true;
  bodyVisual.add(hood);

  const rearBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 0.48, 1.38),
    paintMat
  );
  rearBody.position.set(0, 0.28, 0.64);
  rearBody.castShadow = true;
  bodyVisual.add(rearBody);

  // Open Rollcage Pillars & Roof Rack
  const roofCap = new THREE.Mesh(
    new THREE.BoxGeometry(1.36, 0.11, 1.38),
    paintMat
  );
  roofCap.position.set(0, 0.98, 0.22);
  roofCap.castShadow = true;
  bodyVisual.add(roofCap);

  const roofRack = new THREE.Mesh(
    new THREE.BoxGeometry(1.14, 0.08, 1.06),
    chassisDarkMat
  );
  roofRack.position.set(0, 1.06, 0.26);
  roofRack.castShadow = true;
  bodyVisual.add(roofRack);

  [
    [-0.6, 0.68, -0.36, 0.2],
    [0.6, 0.68, -0.36, 0.2],
    [-0.6, 0.68, 0.82, -0.08],
    [0.6, 0.68, 0.82, -0.08],
  ].forEach(([px, py, pz, tiltX]) => {
    const pillar = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.58, 0.12),
      paintMat
    );
    pillar.position.set(px, py, pz);
    pillar.rotation.x = tiltX;
    pillar.castShadow = true;
    bodyVisual.add(pillar);
  });

  // Illuminated Dual Cockpit Screens inside open windshield (like Bruno's buggy)
  const screenLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.2, 0.05),
    cockpitGlowMat
  );
  screenLeft.position.set(-0.24, 0.64, -0.18);
  screenLeft.rotation.x = -0.25;
  bodyVisual.add(screenLeft);

  const screenRight = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.2, 0.05),
    screenCyanMat
  );
  screenRight.position.set(0.24, 0.64, -0.18);
  screenRight.rotation.x = -0.25;
  bodyVisual.add(screenRight);

  // Iconic 6-slot Jeep Grille & Bull Bumper (-Z)
  const frontGrillePanel = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 0.34, 0.1),
    paintMat
  );
  frontGrillePanel.position.set(0, 0.26, -1.42);
  bodyVisual.add(frontGrillePanel);

  for (let i = -2; i <= 2; i++) {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.22, 0.06),
      chassisDarkMat
    );
    slat.position.set(i * 0.13, 0.26, -1.46);
    bodyVisual.add(slat);
  }

  const frontBumper = new THREE.Mesh(
    new THREE.BoxGeometry(1.76, 0.18, 0.24),
    chassisDarkMat
  );
  frontBumper.position.set(0, 0.03, -1.52);
  frontBumper.castShadow = true;
  bodyVisual.add(frontBumper);

  const bullBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.22, 0.09),
    metalMat
  );
  bullBar.position.set(0, 0.22, -1.56);
  bodyVisual.add(bullBar);

  [-0.5, 0.5].forEach((hx) => {
    const lamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12),
      headlightMat
    );
    lamp.rotation.x = Math.PI / 2;
    lamp.position.set(hx, 0.28, -1.46);
    bodyVisual.add(lamp);
  });

  // Roof LED Light Bar
  const roofLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 0.08, 0.09),
    headlightMat
  );
  roofLight.position.set(0, 1.07, -0.34);
  bodyVisual.add(roofLight);

  // Rear Bumper, Taillights & Wide Mounted Spare Tire (+Z)
  const rearBumper = new THREE.Mesh(
    new THREE.BoxGeometry(1.74, 0.18, 0.22),
    chassisDarkMat
  );
  rearBumper.position.set(0, 0.03, 1.52);
  rearBumper.castShadow = true;
  bodyVisual.add(rearBumper);

  [-0.56, 0.56].forEach((tx) => {
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), brakeMat);
    tail.position.set(tx, 0.3, 1.38);
    bodyVisual.add(tail);
  });

  const spareTire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 0.28, 16),
    chassisDarkMat
  );
  spareTire.rotation.x = Math.PI / 2;
  spareTire.position.set(0, 0.42, 1.48);
  spareTire.castShadow = true;
  bodyVisual.add(spareTire);

  const spareHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.17, 0.3, 10),
    metalMat
  );
  spareHub.rotation.x = Math.PI / 2;
  spareHub.position.set(0, 0.42, 1.48);
  bodyVisual.add(spareHub);

  // Radio Antenna
  const antennaPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.025, 1.15, 8),
    chassisDarkMat
  );
  antennaPole.position.set(-0.64, 1.38, 0.92);
  antennaPole.rotation.z = 0.08;
  antennaPole.rotation.x = 0.12;
  bodyVisual.add(antennaPole);

  const antennaTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 10, 10),
    cockpitGlowMat
  );
  antennaTip.position.set(-0.69, 1.94, 0.99);
  bodyVisual.add(antennaTip);

  // Twin Boost Exhaust Flames (+Z)
  const flameGeo = new THREE.ConeGeometry(0.12, 0.62, 10);
  flameGeo.rotateX(Math.PI / 2);
  const flameMat = new THREE.MeshBasicMaterial({
    color: "#38bdf8",
    transparent: true,
    opacity: 0.92,
  });
  const flameLeft = new THREE.Mesh(flameGeo, flameMat);
  flameLeft.position.set(-0.42, 0.02, 1.76);
  flameLeft.visible = false;
  bodyVisual.add(flameLeft);

  const flameRight = new THREE.Mesh(flameGeo, flameMat);
  flameRight.position.set(0.42, 0.02, 1.76);
  flameRight.visible = false;
  bodyVisual.add(flameRight);

  return { root, bodyVisual, brakeMat, flameLeft, flameRight };
}

function buildWheelMesh(radius: number, width: number): THREE.Group {
  const wheelGroup = new THREE.Group();

  const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 18);
  tireGeo.rotateZ(Math.PI / 2);
  const tireMat = new THREE.MeshStandardMaterial({
    color: "#15161b",
    roughness: 0.88,
    metalness: 0.06,
  });
  const tire = new THREE.Mesh(tireGeo, tireMat);
  tire.castShadow = true;
  wheelGroup.add(tire);

  const rimGeo = new THREE.CylinderGeometry(
    radius * 0.56,
    radius * 0.56,
    width + 0.02,
    12
  );
  rimGeo.rotateZ(Math.PI / 2);
  const rimMat = new THREE.MeshStandardMaterial({
    color: "#cbd5e1",
    roughness: 0.35,
    metalness: 0.5,
  });
  const rim = new THREE.Mesh(rimGeo, rimMat);
  wheelGroup.add(rim);

  const lugGeo = new THREE.BoxGeometry(width + 0.05, radius * 0.88, 0.11);
  const lugMat = new THREE.MeshStandardMaterial({
    color: "#f97316",
    roughness: 0.4,
  });
  wheelGroup.add(new THREE.Mesh(lugGeo, lugMat));

  return wheelGroup;
}

export function CarGameExperience() {
  const { theme } = usePortfolio();
  const mountRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef(theme);
  const syncThemeRef = useRef<() => void>(() => {});
  const resetWorldRef = useRef<() => void>(() => {});
  const flipCarRef = useRef<() => void>(() => {});
  const audioEnabledRef = useRef(false);

  const inputRef = useRef<ControlInput>({
    forward: false,
    backward: false,
    left: false,
    right: false,
    brake: false,
    boost: false,
  });

  const [speedKmh, setSpeedKmh] = useState(0);
  const [isBoosting, setIsBoosting] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [showTouchPad, setShowTouchPad] = useState(false);
  const [bestLapSec, setBestLapSec] = useState<number | null>(null);
  const [activeZone, setActiveZone] = useState<ZoneStation | null>(null);

  useEffect(() => {
    const coarseQuery = window.matchMedia("(pointer: coarse)");
    const syncCoarse = () => setShowTouchPad(coarseQuery.matches);
    const frameId = window.requestAnimationFrame(syncCoarse);
    coarseQuery.addEventListener("change", syncCoarse);
    return () => {
      window.cancelAnimationFrame(frameId);
      coarseQuery.removeEventListener("change", syncCoarse);
    };
  }, []);

  useEffect(() => {
    themeRef.current = theme;
    syncThemeRef.current();
  }, [theme]);

  useEffect(() => {
    audioEnabledRef.current = audioOn;
  }, [audioOn]);

  const setControl = useCallback((key: keyof ControlInput, pressed: boolean) => {
    inputRef.current[key] = pressed;
  }, []);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;
    let isVisible = document.visibilityState === "visible";

    let width = Math.max(1, mount.clientWidth);
    let height = Math.max(1, mount.clientHeight);

    let audioCtx: AudioContext | null = null;
    let engineOsc: OscillatorNode | null = null;
    let engineGain: GainNode | null = null;
    let lastThudTime = 0;

    const ensureAudio = () => {
      if (!audioEnabledRef.current) return;
      if (!audioCtx) {
        const AudioCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtor) return;
        audioCtx = new AudioCtor();
        engineOsc = audioCtx.createOscillator();
        const filter = audioCtx.createBiquadFilter();
        engineGain = audioCtx.createGain();
        engineOsc.type = "sawtooth";
        engineOsc.frequency.value = 54;
        filter.type = "lowpass";
        filter.frequency.value = 210;
        engineGain.gain.value = 0.0;
        engineOsc.connect(filter);
        filter.connect(engineGain);
        engineGain.connect(audioCtx.destination);
        engineOsc.start();
      } else if (audioCtx.state === "suspended") {
        void audioCtx.resume();
      }
    };

    const playCollisionThud = (impactSpeed: number) => {
      if (!audioEnabledRef.current || !audioCtx || impactSpeed < 2.2) return;
      const now = performance.now();
      if (now - lastThudTime < 75) return;
      lastThudTime = now;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(
        Math.min(260, 95 + impactSpeed * 18),
        audioCtx.currentTime
      );
      osc.frequency.exponentialRampToValueAtTime(42, audioCtx.currentTime + 0.09);
      gain.gain.setValueAtTime(
        Math.min(0.14, impactSpeed * 0.015),
        audioCtx.currentTime
      );
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.11);
    };

    // THREE.JS Scene + ACESFilmic Sunset Bloom Pipeline
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 220);
    camera.position.set(12, 13.5, 16);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mount.appendChild(renderer.domElement);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.26,
      0.42,
      0.86
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    // Low-angle Sunset Golden Lighting + Violet Fill
    const hemiLight = new THREE.HemisphereLight("#ffa47e", "#361e4b", 1.15);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight("#ffc89b", 2.35);
    sunLight.position.set(26, 15, -16);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 95;
    const shadowExtent = 36;
    sunLight.shadow.camera.left = -shadowExtent;
    sunLight.shadow.camera.right = shadowExtent;
    sunLight.shadow.camera.top = shadowExtent;
    sunLight.shadow.camera.bottom = -shadowExtent;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);
    scene.add(sunLight.target);

    // Outer Indigo/Twilight Meadow Base + Central Paved Coral Tile Plaza
    const darkPlazaTex = createPlazaTileTexture(true);
    const lightPlazaTex = createPlazaTileTexture(false);

    const meadowGeo = new THREE.PlaneGeometry(240, 240);
    const meadowMat = new THREE.MeshStandardMaterial({
      color: "#24193a",
      roughness: 0.96,
    });
    const meadowMesh = new THREE.Mesh(meadowGeo, meadowMat);
    meadowMesh.rotation.x = -Math.PI / 2;
    meadowMesh.receiveShadow = true;
    scene.add(meadowMesh);

    const plazaGeo = new THREE.PlaneGeometry(82, 82);
    const plazaMat = new THREE.MeshStandardMaterial({
      map: darkPlazaTex,
      roughness: 0.82,
      metalness: 0.04,
    });
    const plazaMesh = new THREE.Mesh(plazaGeo, plazaMat);
    plazaMesh.rotation.x = -Math.PI / 2;
    plazaMesh.position.set(-4, 0.008, -10);
    plazaMesh.receiveShadow = true;
    scene.add(plazaMesh);

    const applyTheme = () => {
      const isDark = themeRef.current === "dark";
      const skyHex = isDark ? "#231635" : "#d96a3a";
      scene.background = new THREE.Color(skyHex);
      scene.fog = new THREE.Fog(skyHex, 46, 118);
      meadowMat.color.set(isDark ? "#24193a" : "#c7592d");
      plazaMat.map = isDark ? darkPlazaTex : lightPlazaTex;
      plazaMat.needsUpdate = true;
      hemiLight.color.set(isDark ? "#ffa47e" : "#ffe6cc");
      hemiLight.groundColor.set(isDark ? "#361e4b" : "#9a3b20");
      sunLight.intensity = isDark ? 2.35 : 2.1;
    };
    applyTheme();
    syncThemeRef.current = applyTheme;

    // Disposables Tracking Arrays
    const extraGeos: THREE.BufferGeometry[] = [];
    const extraMats: THREE.Material[] = [];
    const extraTextures: THREE.Texture[] = [];

    // 1. Dark Asphalt Race Track Oval + Red/White Curbs + Checkered Start Line + Gantry
    const trackMat = new THREE.MeshStandardMaterial({
      color: "#1b1c24",
      roughness: 0.9,
      metalness: 0.05,
    });
    const curbTex = createCurbTexture();
    const curbMat = new THREE.MeshStandardMaterial({
      map: curbTex,
      roughness: 0.65,
    });
    const checkTex = createCheckeredLineTexture();
    const checkMat = new THREE.MeshStandardMaterial({
      map: checkTex,
      roughness: 0.55,
    });
    extraTextures.push(curbTex, checkTex);
    extraMats.push(trackMat, curbMat, checkMat);

    // Sweeping track road loop on the right half (x = 12..44, z = -34..12)
    const addTrackSegment = (x: number, z: number, w: number, l: number, rotY = 0) => {
      const geo = new THREE.PlaneGeometry(w, l);
      extraGeos.push(geo);
      const m = new THREE.Mesh(geo, trackMat);
      m.rotation.x = -Math.PI / 2;
      m.rotation.z = rotY;
      m.position.set(x, 0.016, z);
      m.receiveShadow = true;
      scene.add(m);
    };

    addTrackSegment(18, -10, 9.5, 42);
    addTrackSegment(36, -10, 9.5, 42);
    addTrackSegment(27, -31, 27.5, 9.5);
    addTrackSegment(27, 11, 27.5, 9.5);

    // Red-white curbing along main straight
    const leftCurbGeo = new THREE.BoxGeometry(0.65, 0.08, 42);
    extraGeos.push(leftCurbGeo);
    const leftCurb = new THREE.Mesh(leftCurbGeo, curbMat);
    leftCurb.position.set(13.25, 0.04, -10);
    leftCurb.receiveShadow = true;
    scene.add(leftCurb);

    const rightCurb = new THREE.Mesh(leftCurbGeo, curbMat);
    rightCurb.position.set(22.75, 0.04, -10);
    rightCurb.receiveShadow = true;
    scene.add(rightCurb);

    // Checkered Finish Line across main straight (x=18, z=2)
    const checkGeo = new THREE.PlaneGeometry(9.4, 2.5);
    extraGeos.push(checkGeo);
    const checkMesh = new THREE.Mesh(checkGeo, checkMat);
    checkMesh.rotation.x = -Math.PI / 2;
    checkMesh.position.set(18, 0.022, 2);
    checkMesh.receiveShadow = true;
    scene.add(checkMesh);

    // Overhead Metal Truss Starting Gantry straddling the checkered line
    const gantrySteelMat = new THREE.MeshStandardMaterial({
      color: "#4b4a5e",
      roughness: 0.45,
      metalness: 0.55,
    });
    const gantryLightMat = new THREE.MeshStandardMaterial({
      color: "#ff5a36",
      emissive: "#ff4d2e",
      emissiveIntensity: 1.5,
      roughness: 0.25,
    });
    extraMats.push(gantrySteelMat, gantryLightMat);

    const gantryGroup = new THREE.Group();
    gantryGroup.position.set(18, 0, 2);
    scene.add(gantryGroup);

    [-4.9, 4.9].forEach((gx) => {
      const postGeo = new THREE.BoxGeometry(0.45, 4.6, 0.45);
      extraGeos.push(postGeo);
      const post = new THREE.Mesh(postGeo, gantrySteelMat);
      post.position.set(gx, 2.3, 0);
      post.castShadow = true;
      gantryGroup.add(post);
    });

    const beamGeo = new THREE.BoxGeometry(10.5, 0.72, 0.65);
    extraGeos.push(beamGeo);
    const beam = new THREE.Mesh(beamGeo, gantrySteelMat);
    beam.position.set(0, 4.55, 0);
    beam.castShadow = true;
    gantryGroup.add(beam);

    [-1.4, 0, 1.4].forEach((lx) => {
      const podGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.22, 12);
      podGeo.rotateX(Math.PI / 2);
      extraGeos.push(podGeo);
      const pod = new THREE.Mesh(podGeo, gantryLightMat);
      pod.position.set(lx, 4.45, 0.36);
      gantryGroup.add(pod);
    });

    // 2. Festival Landmarks: Feather Flags, Canopy Tents, Lounge Chairs, Trees & Glowing Leaderboard
    const flagPoleMat = new THREE.MeshStandardMaterial({
      color: "#94a3b8",
      metalness: 0.65,
      roughness: 0.35,
    });
    const baseStoneMat = new THREE.MeshStandardMaterial({
      color: "#52465c",
      roughness: 0.75,
    });
    extraMats.push(flagPoleMat, baseStoneMat);

    const addFeatherFlag = (
      x: number,
      z: number,
      label: string,
      accent: string,
      yaw = -0.35
    ) => {
      const fg = new THREE.Group();
      fg.position.set(x, 0, z);
      fg.rotation.y = yaw;

      const baseGeo = new THREE.BoxGeometry(0.9, 0.16, 0.9);
      const poleGeo = new THREE.CylinderGeometry(0.045, 0.055, 4.6, 8);
      const bannerGeo = new THREE.PlaneGeometry(1.15, 3.15);
      extraGeos.push(baseGeo, poleGeo, bannerGeo);

      const base = new THREE.Mesh(baseGeo, baseStoneMat);
      base.position.y = 0.08;
      base.castShadow = true;
      fg.add(base);

      const pole = new THREE.Mesh(poleGeo, flagPoleMat);
      pole.position.set(-0.56, 2.3, 0);
      pole.castShadow = true;
      fg.add(pole);

      const bannerTex = createFlagBannerTexture(label, accent);
      extraTextures.push(bannerTex);
      const bannerMat = new THREE.MeshStandardMaterial({
        map: bannerTex,
        emissiveMap: bannerTex,
        emissive: "#ffffff",
        emissiveIntensity: 0.45,
        side: THREE.DoubleSide,
        roughness: 0.6,
      });
      extraMats.push(bannerMat);

      const banner = new THREE.Mesh(bannerGeo, bannerMat);
      banner.position.set(0.05, 2.75, 0);
      banner.castShadow = true;
      fg.add(banner);

      scene.add(fg);
    };

    addFeatherFlag(10.6, 5.2, "THREE.JS", "#f9a8d4", -0.35);
    addFeatherFlag(10.6, -2.5, "NEXT.JS", "#7dd3fc", -0.35);
    addFeatherFlag(-6.8, -1.5, "PORTFOLIO", "#fde047", 0.35);

    // Glowing LED Leaderboard Stand
    const leaderboardCanvas = document.createElement("canvas");
    leaderboardCanvas.width = 512;
    leaderboardCanvas.height = 540;
    drawLeaderboardCanvas(leaderboardCanvas, null);
    const leaderboardTex = new THREE.CanvasTexture(leaderboardCanvas);
    leaderboardTex.colorSpace = THREE.SRGBColorSpace;
    extraTextures.push(leaderboardTex);

    const boardFrameGeo = new THREE.BoxGeometry(4.4, 4.6, 0.55);
    const boardScreenGeo = new THREE.PlaneGeometry(4.0, 4.2);
    const boardFrameMat = new THREE.MeshStandardMaterial({
      color: "#2e2638",
      roughness: 0.65,
    });
    const boardScreenMat = new THREE.MeshStandardMaterial({
      map: leaderboardTex,
      emissiveMap: leaderboardTex,
      emissive: "#ffffff",
      emissiveIntensity: 0.72,
      roughness: 0.4,
    });
    extraGeos.push(boardFrameGeo, boardScreenGeo);
    extraMats.push(boardFrameMat, boardScreenMat);

    const leaderboardGroup = new THREE.Group();
    leaderboardGroup.position.set(-7.5, 2.3, 6.2);
    leaderboardGroup.rotation.y = 0.58;
    const boardFrame = new THREE.Mesh(boardFrameGeo, boardFrameMat);
    boardFrame.castShadow = true;
    boardFrame.receiveShadow = true;
    leaderboardGroup.add(boardFrame);
    const boardScreen = new THREE.Mesh(boardScreenGeo, boardScreenMat);
    boardScreen.position.z = 0.29;
    leaderboardGroup.add(boardScreen);
    scene.add(leaderboardGroup);

    // Dark Canopy Pavilion Tents & Purple Bistro Seating
    const tentMat = new THREE.MeshStandardMaterial({
      color: "#221b2c",
      roughness: 0.8,
    });
    const cushionMat = new THREE.MeshStandardMaterial({
      color: "#f5e9f7",
      roughness: 0.6,
    });
    const stoolMat = new THREE.MeshStandardMaterial({
      color: "#a855f7",
      roughness: 0.45,
    });
    extraMats.push(tentMat, cushionMat, stoolMat);

    const addPavilionTent = (tx: number, tz: number, yaw = 0.2) => {
      const tg = new THREE.Group();
      tg.position.set(tx, 0, tz);
      tg.rotation.y = yaw;

      const roofGeo = new THREE.ConeGeometry(3.2, 1.35, 4);
      roofGeo.rotateY(Math.PI / 4);
      const legGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8);
      extraGeos.push(roofGeo, legGeo);

      const roof = new THREE.Mesh(roofGeo, tentMat);
      roof.position.y = 3.2;
      roof.castShadow = true;
      tg.add(roof);

      [
        [-2.05, -2.05],
        [2.05, -2.05],
        [-2.05, 2.05],
        [2.05, 2.05],
      ].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(legGeo, flagPoleMat);
        leg.position.set(lx, 1.3, lz);
        leg.castShadow = true;
        tg.add(leg);
      });

      scene.add(tg);
    };

    addPavilionTent(1.8, -6.5, 0.15);
    addPavilionTent(7.4, -7.8, -0.2);

    // Lounge Armchairs & Purple Bistro Stools beside Tents
    const addLoungeChair = (cx: number, cz: number, yaw: number) => {
      const ch = new THREE.Group();
      ch.position.set(cx, 0, cz);
      ch.rotation.y = yaw;
      const seatGeo = new THREE.BoxGeometry(1.1, 0.42, 1.0);
      const backGeo = new THREE.BoxGeometry(1.1, 0.68, 0.26);
      extraGeos.push(seatGeo, backGeo);
      const seat = new THREE.Mesh(seatGeo, cushionMat);
      seat.position.y = 0.22;
      seat.castShadow = true;
      ch.add(seat);
      const back = new THREE.Mesh(backGeo, cushionMat);
      back.position.set(0, 0.56, -0.37);
      back.castShadow = true;
      ch.add(back);
      scene.add(ch);
    };

    addLoungeChair(4.5, -5.8, 0.6);
    addLoungeChair(6.2, -5.2, -0.9);

    [
      [1.2, -3.6],
      [2.6, -3.2],
    ].forEach(([sx, sz]) => {
      const topGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.14, 14);
      const stemGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.72, 8);
      extraGeos.push(topGeo, stemGeo);
      const sg = new THREE.Group();
      sg.position.set(sx, 0, sz);
      const top = new THREE.Mesh(topGeo, stoolMat);
      top.position.y = 0.74;
      top.castShadow = true;
      sg.add(top);
      const stem = new THREE.Mesh(stemGeo, baseStoneMat);
      stem.position.y = 0.36;
      sg.add(stem);
      scene.add(sg);
    });

    // Stylized Sunset Trees (Curved Trunk + Warm Violet/Coral Foliage)
    const trunkMat = new THREE.MeshStandardMaterial({
      color: "#5c2d5c",
      roughness: 0.82,
    });
    const foliageMat = new THREE.MeshStandardMaterial({
      color: "#c0566b",
      roughness: 0.72,
    });
    extraMats.push(trunkMat, foliageMat);

    const addStylizedTree = (x: number, z: number, scale = 1) => {
      const tree = new THREE.Group();
      tree.position.set(x, 0, z);
      tree.scale.setScalar(scale);

      const trunkGeo = new THREE.CylinderGeometry(0.18, 0.32, 3.2, 10);
      const crown1Geo = new THREE.DodecahedronGeometry(1.35, 1);
      const crown2Geo = new THREE.DodecahedronGeometry(1.0, 1);
      extraGeos.push(trunkGeo, crown1Geo, crown2Geo);

      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 1.6;
      trunk.rotation.z = 0.08;
      trunk.castShadow = true;
      tree.add(trunk);

      const c1 = new THREE.Mesh(crown1Geo, foliageMat);
      c1.position.set(0.25, 3.5, 0);
      c1.castShadow = true;
      tree.add(c1);

      const c2 = new THREE.Mesh(crown2Geo, foliageMat);
      c2.position.set(-0.65, 2.9, 0.35);
      c2.castShadow = true;
      tree.add(c2);

      scene.add(tree);
    };

    [
      [-1.5, -10.5, 1.05],
      [9.5, -13.5, 1.15],
      [34, -22, 1.2],
      [34, 4, 1.1],
      [-23, -15, 1.15],
    ].forEach(([tx, tz, ts]) => addStylizedTree(tx, tz, ts));

    // CANNON-ES Physics World
    const world = new CANNON.World({
      gravity: new CANNON.Vec3(0, -18, 0),
    });
    world.broadphase = new CANNON.SAPBroadphase(world);
    world.defaultContactMaterial.friction = 0.35;
    world.defaultContactMaterial.restitution = 0.18;

    const groundMatPhys = new CANNON.Material("ground");
    const wheelMatPhys = new CANNON.Material("wheel");
    const propMatPhys = new CANNON.Material("prop");

    world.addContactMaterial(
      new CANNON.ContactMaterial(groundMatPhys, wheelMatPhys, {
        friction: 0.32,
        restitution: 0.0,
        contactEquationStiffness: 1e7,
      })
    );
    world.addContactMaterial(
      new CANNON.ContactMaterial(groundMatPhys, propMatPhys, {
        friction: 0.45,
        restitution: 0.2,
      })
    );

    const groundBody = new CANNON.Body({
      type: CANNON.Body.STATIC,
      material: groundMatPhys,
    });
    groundBody.addShape(new CANNON.Plane());
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    world.addBody(groundBody);

    // Static Physics Colliders for Leaderboard & Arena Bounds
    const boardBody = new CANNON.Body({
      type: CANNON.Body.STATIC,
      position: new CANNON.Vec3(-7.5, 2.3, 6.2),
    });
    boardBody.addShape(new CANNON.Box(new CANNON.Vec3(2.2, 2.3, 0.35)));
    boardBody.quaternion.setFromEuler(0, 0.58, 0);
    world.addBody(boardBody);

    const arenaHalf = 68;
    [
      { x: 0, z: -arenaHalf, sx: arenaHalf * 2, sz: 2 },
      { x: 0, z: arenaHalf, sx: arenaHalf * 2, sz: 2 },
      { x: -arenaHalf, z: 0, sx: 2, sz: arenaHalf * 2 },
      { x: arenaHalf, z: 0, sx: 2, sz: arenaHalf * 2 },
    ].forEach((wall) => {
      const wb = new CANNON.Body({
        type: CANNON.Body.STATIC,
        position: new CANNON.Vec3(wall.x, 2, wall.z),
      });
      wb.addShape(new CANNON.Box(new CANNON.Vec3(wall.sx / 2, 3, wall.sz / 2)));
      world.addBody(wb);
    });

    // Interactive Portfolio Zones (Drive onto pads to pop up project info)
    const projects = portfolioData.projects.slice(0, 2);
    const zones: ZoneStation[] = [
      {
        id: "proj-0",
        label: "PROJECT 01",
        title: projects[0]?.title || "Featured Build",
        subtitle: projects[0]?.description || "Interactive web application.",
        tech: projects[0]?.tags?.slice(0, 4),
        link: projects[0]?.liveUrl || projects[0]?.githubUrl,
        x: -11,
        z: 14,
        radius: 3.1,
      },
      {
        id: "proj-1",
        label: "PROJECT 02",
        title: projects[1]?.title || "Creative System",
        subtitle: projects[1]?.description || "Full-stack architecture.",
        tech: projects[1]?.tags?.slice(0, 4),
        link: projects[1]?.liveUrl || projects[1]?.githubUrl,
        x: 6,
        z: 14,
        radius: 3.1,
      },
    ];

    zones.forEach((zone) => {
      const padGeo = new THREE.RingGeometry(2.1, 2.55, 32);
      extraGeos.push(padGeo);
      const padMat = new THREE.MeshBasicMaterial({
        color: "#fde047",
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
      });
      extraMats.push(padMat);
      const pad = new THREE.Mesh(padGeo, padMat);
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(zone.x, 0.024, zone.z);
      scene.add(pad);

      const labelTex = createRoadLabelTexture(zone.label, zone.title);
      extraTextures.push(labelTex);
      const labelGeo = new THREE.PlaneGeometry(5.6, 2.0);
      const labelMat = new THREE.MeshBasicMaterial({
        map: labelTex,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      extraGeos.push(labelGeo);
      extraMats.push(labelMat);
      const labelMesh = new THREE.Mesh(labelGeo, labelMat);
      labelMesh.rotation.x = -Math.PI / 2;
      labelMesh.position.set(zone.x, 0.026, zone.z);
      scene.add(labelMesh);
    });

    // Checkered Finish Line Ground Label
    const trackDecalTex = createRoadLabelTexture("FINISH LINE", "CROSS TO TIME LAP");
    extraTextures.push(trackDecalTex);
    const trackDecalGeo = new THREE.PlaneGeometry(6.8, 2.2);
    const trackDecalMat = new THREE.MeshBasicMaterial({
      map: trackDecalTex,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    });
    extraGeos.push(trackDecalGeo);
    extraMats.push(trackDecalMat);
    const trackDecal = new THREE.Mesh(trackDecalGeo, trackDecalMat);
    trackDecal.rotation.x = -Math.PI / 2;
    trackDecal.position.set(18, 0.024, 6.2);
    scene.add(trackDecal);

    // Vehicle Setup (RaycastVehicle)
    const chassisBody = new CANNON.Body({
      mass: 185,
      position: new CANNON.Vec3(0, 1.35, 8),
      angularDamping: 0.34,
      linearDamping: 0.08,
    });
    chassisBody.addShape(
      new CANNON.Box(new CANNON.Vec3(0.84, 0.34, 1.46)),
      new CANNON.Vec3(0, 0.08, 0)
    );

    const vehicle = new CANNON.RaycastVehicle({
      chassisBody,
      indexRightAxis: 0,
      indexUpAxis: 1,
      indexForwardAxis: 2,
    });

    const wheelRadius = 0.46;
    const wheelWidth = 0.38;
    const wheelOptions = {
      radius: wheelRadius,
      directionLocal: new CANNON.Vec3(0, -1, 0),
      suspensionStiffness: 38,
      suspensionRestLength: 0.34,
      frictionSlip: 4.9,
      dampingRelaxation: 2.8,
      dampingCompression: 4.4,
      maxSuspensionForce: 100000,
      rollInfluence: 0.06,
      axleLocal: new CANNON.Vec3(1, 0, 0),
      chassisConnectionPointLocal: new CANNON.Vec3(),
      maxSuspensionTravel: 0.28,
      customSlidingRotationalSpeed: -30,
      useCustomSlidingRotationalSpeed: true,
    };

    const wheelCoords: Array<[number, number, number, boolean]> = [
      [-0.88, 0.02, -0.98, true],
      [0.88, 0.02, -0.98, true],
      [-0.88, 0.02, 1.02, false],
      [0.88, 0.02, 1.02, false],
    ];

    const wheelMeshes: THREE.Group[] = [];
    wheelCoords.forEach(([wx, wy, wz, isFront]) => {
      vehicle.addWheel({
        ...wheelOptions,
        chassisConnectionPointLocal: new CANNON.Vec3(wx, wy, wz),
        isFrontWheel: isFront,
      });
      const wMesh = buildWheelMesh(wheelRadius, wheelWidth);
      scene.add(wMesh);
      wheelMeshes.push(wMesh);
    });
    vehicle.addToWorld(world);

    const carRig = buildFestivalBuggyMesh();
    scene.add(carRig.root);

    const handleChassisCollide = (event: { contact: CANNON.ContactEquation }) => {
      const impact = Math.abs(event.contact.getImpactVelocityAlongNormal());
      playCollisionThud(impact);
    };
    chassisBody.addEventListener("collide", handleChassisCollide);

    // Static Ramps & Stunt Launchers
    const rampMat = new THREE.MeshStandardMaterial({
      color: "#fdf6ec",
      roughness: 0.6,
    });
    const rampStripeMat = new THREE.MeshStandardMaterial({
      color: "#e11d48",
      roughness: 0.55,
    });
    extraMats.push(rampMat, rampStripeMat);

    const addRamp = (
      x: number,
      z: number,
      w: number,
      length: number,
      angleRad: number,
      yawRad = 0
    ) => {
      const thickness = 0.55;
      const centerY = Math.sin(angleRad) * (length * 0.48) - thickness * 0.42;

      const qYaw = new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 1, 0),
        yawRad
      );
      const qPitch = new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(1, 0, 0),
        angleRad
      );
      const qCombined = qYaw.multiply(qPitch);

      const rampGeo = new THREE.BoxGeometry(w, thickness, length);
      extraGeos.push(rampGeo);
      const mesh = new THREE.Mesh(rampGeo, rampMat);
      mesh.position.set(x, centerY, z);
      mesh.quaternion.copy(qCombined);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);

      const stripeGeo = new THREE.BoxGeometry(w * 0.84, 0.04, 0.7);
      extraGeos.push(stripeGeo);
      const stripe = new THREE.Mesh(stripeGeo, rampStripeMat);
      stripe.position.set(0, thickness / 2 + 0.015, -length * 0.34);
      mesh.add(stripe);

      const rb = new CANNON.Body({
        type: CANNON.Body.STATIC,
        material: groundMatPhys,
        position: new CANNON.Vec3(x, centerY, z),
      });
      rb.addShape(
        new CANNON.Box(new CANNON.Vec3(w / 2, thickness / 2, length / 2))
      );
      rb.quaternion.set(qCombined.x, qCombined.y, qCombined.z, qCombined.w);
      world.addBody(rb);
    };

    addRamp(-18, -8, 5.6, 7.6, 0.27, 0);
    addRamp(-18, -22, 5.6, 7.2, -0.25, 0);

    // Dynamic Physics Props (Smashable Bricks, Bowling Pins & Cones)
    const dynamicProps: DynamicProp[] = [];

    const addDynamicBox = (
      x: number,
      y: number,
      z: number,
      sx: number,
      sy: number,
      sz: number,
      color: string,
      mass: number
    ) => {
      const geo = new THREE.BoxGeometry(sx, sy, sz);
      const mat = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.52,
        metalness: 0.05,
      });
      extraGeos.push(geo);
      extraMats.push(mat);

      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.position.set(x, y, z);
      scene.add(mesh);

      const body = new CANNON.Body({
        mass,
        material: propMatPhys,
        position: new CANNON.Vec3(x, y, z),
        allowSleep: true,
        sleepSpeedLimit: 0.12,
        sleepTimeLimit: 0.8,
      });
      body.addShape(new CANNON.Box(new CANNON.Vec3(sx / 2, sy / 2, sz / 2)));
      world.addBody(body);

      dynamicProps.push({
        body,
        mesh,
        initPos: new CANNON.Vec3(x, y, z),
        initQuat: new CANNON.Quaternion(0, 0, 0, 1),
      });
    };

    const brickColors = ["#fff8f0", "#f5d0b5", "#f97316", "#fed7aa"];
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5; col++) {
        const stagger = row % 2 === 1 ? 0.65 : 0;
        addDynamicBox(
          -12 + col * 1.42 + stagger,
          0.42 + row * 0.82,
          -16,
          1.35,
          0.8,
          0.85,
          brickColors[(row + col) % brickColors.length],
          1.5
        );
      }
    }

    // 10 Bowling Pins tucked beside plaza edge
    const pinBodyGeo = new THREE.CylinderGeometry(0.2, 0.34, 1.45, 14);
    const pinStripeGeo = new THREE.CylinderGeometry(0.24, 0.26, 0.22, 14);
    const pinWhiteMat = new THREE.MeshStandardMaterial({
      color: "#ffffff",
      roughness: 0.35,
    });
    const pinRedMat = new THREE.MeshStandardMaterial({
      color: "#dc2626",
      roughness: 0.35,
    });
    extraGeos.push(pinBodyGeo, pinStripeGeo);
    extraMats.push(pinWhiteMat, pinRedMat);

    for (let r = 0; r < 4; r++) {
      const pz = -18 - r * 1.15;
      for (let c = 0; c <= r; c++) {
        const px = 4 + (c - r / 2) * 1.1;
        const py = 0.75;
        const pinGroup = new THREE.Group();
        const pinMesh = new THREE.Mesh(pinBodyGeo, pinWhiteMat);
        pinMesh.castShadow = true;
        pinGroup.add(pinMesh);
        const stripeMesh = new THREE.Mesh(pinStripeGeo, pinRedMat);
        stripeMesh.position.y = 0.24;
        pinGroup.add(stripeMesh);
        pinGroup.position.set(px, py, pz);
        scene.add(pinGroup);

        const pinBody = new CANNON.Body({
          mass: 1.2,
          material: propMatPhys,
          position: new CANNON.Vec3(px, py, pz),
          allowSleep: true,
        });
        pinBody.addShape(new CANNON.Cylinder(0.22, 0.34, 1.45, 10));
        world.addBody(pinBody);

        dynamicProps.push({
          body: pinBody,
          mesh: pinGroup,
          initPos: new CANNON.Vec3(px, py, pz),
          initQuat: new CANNON.Quaternion(0, 0, 0, 1),
        });
      }
    }

    // Knockable Traffic Cones along tent & track borders
    const coneGeo = new THREE.ConeGeometry(0.36, 0.95, 12);
    const coneBaseGeo = new THREE.BoxGeometry(0.76, 0.1, 0.76);
    const coneMat = new THREE.MeshStandardMaterial({
      color: "#ff5a1f",
      roughness: 0.45,
    });
    const coneBandMat = new THREE.MeshStandardMaterial({
      color: "#ffffff",
      roughness: 0.4,
    });
    extraGeos.push(coneGeo, coneBaseGeo);
    extraMats.push(coneMat, coneBandMat);

    [
      [12.2, 7.5],
      [12.2, 3.8],
      [-2.5, -9.2],
      [0.2, -9.2],
      [-15, -1.5],
      [-21, -1.5],
    ].forEach(([cx, cz]) => {
      const cy = 0.5;
      const coneGroup = new THREE.Group();
      const coneTop = new THREE.Mesh(coneGeo, coneMat);
      coneTop.castShadow = true;
      coneGroup.add(coneTop);
      const coneBase = new THREE.Mesh(coneBaseGeo, coneBandMat);
      coneBase.position.y = -0.44;
      coneBase.castShadow = true;
      coneGroup.add(coneBase);
      coneGroup.position.set(cx, cy, cz);
      scene.add(coneGroup);

      const coneBody = new CANNON.Body({
        mass: 0.8,
        material: propMatPhys,
        position: new CANNON.Vec3(cx, cy, cz),
        allowSleep: true,
      });
      coneBody.addShape(new CANNON.Cylinder(0.14, 0.38, 0.95, 10));
      world.addBody(coneBody);

      dynamicProps.push({
        body: coneBody,
        mesh: coneGroup,
        initPos: new CANNON.Vec3(cx, cy, cz),
        initQuat: new CANNON.Quaternion(0, 0, 0, 1),
      });
    });

    // Dust & Skid Trails
    const dustParticles: DustParticle[] = [];
    const dustGeo = new THREE.SphereGeometry(0.18, 7, 7);
    const skidMarks: SkidMark[] = [];
    const skidGeo = new THREE.PlaneGeometry(0.32, 0.62);
    skidGeo.rotateX(-Math.PI / 2);

    const spawnDust = (x: number, y: number, z: number, boostActive: boolean) => {
      const mat = new THREE.MeshBasicMaterial({
        color: boostActive ? "#38bdf8" : "#fed7aa",
        transparent: true,
        opacity: boostActive ? 0.72 : 0.42,
      });
      const mesh = new THREE.Mesh(dustGeo, mat);
      mesh.position.set(
        x + (Math.random() - 0.5) * 0.25,
        y + 0.14,
        z + (Math.random() - 0.5) * 0.25
      );
      scene.add(mesh);
      dustParticles.push({
        mesh,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 0.8 + Math.random() * 1.1,
        vz: (Math.random() - 0.5) * 1.4,
        life: 0,
        maxLife: boostActive ? 0.42 : 0.55,
      });
      if (dustParticles.length > 70) {
        const oldest = dustParticles.shift();
        if (oldest) {
          scene.remove(oldest.mesh);
          (oldest.mesh.material as THREE.Material).dispose();
        }
      }
    };

    const spawnSkid = (x: number, z: number, headingY: number) => {
      const mat = new THREE.MeshBasicMaterial({
        color: "#1e1214",
        transparent: true,
        opacity: 0.25,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(skidGeo, mat);
      mesh.position.set(x, 0.028, z);
      mesh.rotation.y = headingY;
      scene.add(mesh);
      skidMarks.push({ mesh, life: 0, maxLife: 4.5 });
      if (skidMarks.length > 90) {
        const oldest = skidMarks.shift();
        if (oldest) {
          scene.remove(oldest.mesh);
          (oldest.mesh.material as THREE.Material).dispose();
        }
      }
    };

    const resetCarPose = (keepPosition = false) => {
      if (!keepPosition) {
        chassisBody.position.set(0, 1.35, 8);
      } else {
        chassisBody.position.set(
          chassisBody.position.x,
          Math.max(chassisBody.position.y + 1.1, 1.4),
          chassisBody.position.z
        );
      }
      chassisBody.velocity.set(0, 0, 0);
      chassisBody.angularVelocity.set(0, 0, 0);
      chassisBody.quaternion.set(0, 0, 0, 1);
    };

    const resetWorld = () => {
      resetCarPose(false);
      dynamicProps.forEach((p) => {
        p.body.wakeUp();
        p.body.position.copy(p.initPos);
        p.body.quaternion.copy(p.initQuat);
        p.body.velocity.set(0, 0, 0);
        p.body.angularVelocity.set(0, 0, 0);
      });
    };

    resetWorldRef.current = resetWorld;
    flipCarRef.current = () => resetCarPose(true);

    const handleKey = (e: KeyboardEvent, pressed: boolean) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      const code = e.code;
      if (
        code === "ArrowUp" ||
        code === "ArrowDown" ||
        code === "ArrowLeft" ||
        code === "ArrowRight" ||
        code === "Space"
      ) {
        e.preventDefault();
      }
      if (code === "KeyW" || code === "ArrowUp") inputRef.current.forward = pressed;
      if (code === "KeyS" || code === "ArrowDown")
        inputRef.current.backward = pressed;
      if (code === "KeyA" || code === "ArrowLeft") inputRef.current.left = pressed;
      if (code === "KeyD" || code === "ArrowRight")
        inputRef.current.right = pressed;
      if (code === "Space") inputRef.current.brake = pressed;
      if (code === "ShiftLeft" || code === "ShiftRight")
        inputRef.current.boost = pressed;
      if (pressed && code === "KeyR") resetWorld();
      if (pressed) ensureAudio();
    };

    const onKeyDown = (e: KeyboardEvent) => handleKey(e, true);
    const onKeyUp = (e: KeyboardEvent) => handleKey(e, false);
    window.addEventListener("keydown", onKeyDown, { passive: false });
    window.addEventListener("keyup", onKeyUp);

    let rafId = 0;
    let last = performance.now();
    let currentSteer = 0;
    let dustTimer = 0;
    let skidTimer = 0;
    let hudTimer = 0;
    let boostUiState = false;
    let activeZoneId: string | null = null;
    let lapStartMs: number | null = null;
    let localBestLap: number | null = null;
    let wasInGate = false;

    const camTarget = new THREE.Vector3(0, 0.8, 8);
    const camPos = new THREE.Vector3(10.5, 11.8, 21.5);
    const upVec = new THREE.Vector3();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const inp = inputRef.current;
      const boosting = inp.boost && (inp.forward || inp.backward);
      if (boosting !== boostUiState) {
        boostUiState = boosting;
        setIsBoosting(boosting);
      }

      const targetSteer = inp.left ? 0.52 : inp.right ? -0.52 : 0;
      currentSteer += (targetSteer - currentSteer) * Math.min(1, dt * 12);
      vehicle.setSteeringValue(currentSteer, 0);
      vehicle.setSteeringValue(currentSteer, 1);

      const speedMs = chassisBody.velocity.length();
      const maxSpeed = boosting ? 28 : 17.5;
      const baseForce = boosting ? 2950 : 1850;
      let engineForce = 0;
      if (inp.forward && speedMs < maxSpeed) engineForce = baseForce;
      else if (inp.backward && speedMs < 13) engineForce = -1350;

      for (let i = 0; i < 4; i++) {
        vehicle.applyEngineForce(engineForce, i);
        vehicle.setBrake(inp.brake ? 38 : 0, i);
      }

      if (boosting && vehicle.numWheelsOnGround > 0 && speedMs < maxSpeed) {
        const fwd = new CANNON.Vec3(0, 0, -1);
        chassisBody.quaternion.vmult(fwd, fwd);
        chassisBody.applyForce(fwd.scale(1500), chassisBody.position);
      }

      carRig.brakeMat.emissiveIntensity = inp.brake || inp.backward ? 2.2 : 0.6;
      carRig.flameLeft.visible = boosting;
      carRig.flameRight.visible = boosting;
      if (boosting) {
        const flick = 0.85 + Math.random() * 0.45;
        carRig.flameLeft.scale.set(1, 1, flick);
        carRig.flameRight.scale.set(1, 1, flick);
      }

      carRig.bodyVisual.rotation.z +=
        (-currentSteer * 0.14 - carRig.bodyVisual.rotation.z) * Math.min(1, dt * 8);

      if (isVisible) {
        world.step(1 / 60, dt, 3);
      }

      carRig.root.position.set(
        chassisBody.position.x,
        chassisBody.position.y,
        chassisBody.position.z
      );
      carRig.root.quaternion.set(
        chassisBody.quaternion.x,
        chassisBody.quaternion.y,
        chassisBody.quaternion.z,
        chassisBody.quaternion.w
      );

      for (let i = 0; i < vehicle.wheelInfos.length; i++) {
        vehicle.updateWheelTransform(i);
        const t = vehicle.wheelInfos[i].worldTransform;
        wheelMeshes[i].position.set(t.position.x, t.position.y, t.position.z);
        wheelMeshes[i].quaternion.set(
          t.quaternion.x,
          t.quaternion.y,
          t.quaternion.z,
          t.quaternion.w
        );
      }

      for (let i = 0; i < dynamicProps.length; i++) {
        const p = dynamicProps[i];
        p.mesh.position.set(
          p.body.position.x,
          p.body.position.y,
          p.body.position.z
        );
        p.mesh.quaternion.set(
          p.body.quaternion.x,
          p.body.quaternion.y,
          p.body.quaternion.z,
          p.body.quaternion.w
        );
      }

      // Check Finish Line Gantry Lap Timing (x in 13..23, z crossing 2)
      const inGate =
        carRig.root.position.x > 13.5 &&
        carRig.root.position.x < 22.5 &&
        Math.abs(carRig.root.position.z - 2) < 1.3;
      if (inGate && !wasInGate) {
        if (lapStartMs !== null) {
          const lapSec = (now - lapStartMs) / 1000;
          if (lapSec > 3.5 && (localBestLap === null || lapSec < localBestLap)) {
            localBestLap = lapSec;
            setBestLapSec(lapSec);
            drawLeaderboardCanvas(leaderboardCanvas, lapSec);
            leaderboardTex.needsUpdate = true;
          }
        }
        lapStartMs = now;
      }
      wasInGate = inGate;

      // Check Interactive Project Zone Proximity
      let matchedZone: ZoneStation | null = null;
      for (const zItem of zones) {
        const d = Math.hypot(
          carRig.root.position.x - zItem.x,
          carRig.root.position.z - zItem.z
        );
        if (d < zItem.radius) {
          matchedZone = zItem;
          break;
        }
      }
      const nextZoneId = matchedZone ? matchedZone.id : null;
      if (nextZoneId !== activeZoneId) {
        activeZoneId = nextZoneId;
        setActiveZone(matchedZone);
      }

      if (!reduceMotion && vehicle.numWheelsOnGround >= 2) {
        if ((speedMs > 4.5 || boosting) && (dustTimer += dt) > (boosting ? 0.045 : 0.11)) {
          dustTimer = 0;
          const rearBack = new THREE.Vector3(0, -0.1, 1.55).applyQuaternion(
            carRig.root.quaternion
          );
          spawnDust(
            carRig.root.position.x + rearBack.x,
            carRig.root.position.y + rearBack.y,
            carRig.root.position.z + rearBack.z,
            boosting
          );
        }

        if (
          (inp.brake || Math.abs(currentSteer) > 0.25) &&
          speedMs > 5.5 &&
          (skidTimer += dt) > 0.055
        ) {
          skidTimer = 0;
          const eulerY = new THREE.Euler().setFromQuaternion(
            carRig.root.quaternion,
            "YXZ"
          ).y;
          [-0.84, 0.84].forEach((offsetX) => {
            const wp = new THREE.Vector3(offsetX, 0, 1.02).applyQuaternion(
              carRig.root.quaternion
            );
            spawnSkid(
              carRig.root.position.x + wp.x,
              carRig.root.position.z + wp.z,
              eulerY
            );
          });
        }
      }

      for (let i = dustParticles.length - 1; i >= 0; i--) {
        const d = dustParticles[i];
        d.life += dt;
        const t = d.life / d.maxLife;
        if (t >= 1) {
          scene.remove(d.mesh);
          (d.mesh.material as THREE.Material).dispose();
          dustParticles.splice(i, 1);
        } else {
          d.mesh.position.x += d.vx * dt;
          d.mesh.position.y += d.vy * dt;
          d.mesh.position.z += d.vz * dt;
          const s = 1 + t * 1.4;
          d.mesh.scale.set(s, s, s);
          (d.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.42;
        }
      }

      for (let i = skidMarks.length - 1; i >= 0; i--) {
        const s = skidMarks[i];
        s.life += dt;
        const t = s.life / s.maxLife;
        if (t >= 1) {
          scene.remove(s.mesh);
          (s.mesh.material as THREE.Material).dispose();
          skidMarks.splice(i, 1);
        } else {
          (s.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.25;
        }
      }

      // Bruno-style tight angled chase camera + long shadow follow
      const desiredTargetX = carRig.root.position.x;
      const desiredTargetY = Math.max(0.4, carRig.root.position.y * 0.55);
      const desiredTargetZ = carRig.root.position.z;
      const camLerp = Math.min(1, dt * 6.5);
      camTarget.x += (desiredTargetX - camTarget.x) * camLerp;
      camTarget.y += (desiredTargetY - camTarget.y) * camLerp;
      camTarget.z += (desiredTargetZ - camTarget.z) * camLerp;

      const desiredCamX = camTarget.x + 10.5;
      const desiredCamY = camTarget.y + 11.2;
      const desiredCamZ = camTarget.z + 13.5;
      camPos.x += (desiredCamX - camPos.x) * camLerp;
      camPos.y += (desiredCamY - camPos.y) * camLerp;
      camPos.z += (desiredCamZ - camPos.z) * camLerp;

      camera.position.copy(camPos);
      camera.lookAt(camTarget);

      sunLight.position.set(camTarget.x + 26, 15, camTarget.z - 16);
      sunLight.target.position.copy(camTarget);

      upVec.set(0, 1, 0).applyQuaternion(carRig.root.quaternion);
      if (upVec.y < 0.1 && inp.brake) {
        resetCarPose(true);
      }

      if (engineOsc && engineGain && audioCtx) {
        if (audioEnabledRef.current) {
          engineOsc.frequency.setTargetAtTime(
            52 + speedMs * 4.5 + (boosting ? 26 : 0),
            audioCtx.currentTime,
            0.06
          );
          engineGain.gain.setTargetAtTime(
            0.03 + Math.min(0.05, speedMs * 0.0025),
            audioCtx.currentTime,
            0.08
          );
        } else {
          engineGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.05);
        }
      }

      if ((hudTimer += dt) > 0.09) {
        hudTimer = 0;
        setSpeedKmh(Math.round(speedMs * 3.6));
      }

      composer.render();

      if (isVisible) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const handleResize = () => {
      width = Math.max(1, mount.clientWidth);
      height = Math.max(1, mount.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      composer.setSize(width, height);
      bloomPass.resolution.set(width, height);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mount);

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
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery.removeEventListener("change", handleMotion);
      chassisBody.removeEventListener("collide", handleChassisCollide);

      if (engineOsc) {
        try {
          engineOsc.stop();
        } catch {
          // ignore
        }
      }
      if (audioCtx) {
        void audioCtx.close();
      }

      darkPlazaTex.dispose();
      lightPlazaTex.dispose();
      meadowGeo.dispose();
      meadowMat.dispose();
      plazaGeo.dispose();
      plazaMat.dispose();
      dustGeo.dispose();
      skidGeo.dispose();
      extraTextures.forEach((t) => t.dispose());
      extraGeos.forEach((g) => g.dispose());
      extraMats.forEach((m) => m.dispose());
      dustParticles.forEach((d) => (d.mesh.material as THREE.Material).dispose());
      skidMarks.forEach((s) => (s.mesh.material as THREE.Material).dispose());
      carRig.root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (obj.material instanceof THREE.Material) obj.material.dispose();
        }
      });
      wheelMeshes.forEach((w) =>
        w.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            if (obj.material instanceof THREE.Material) obj.material.dispose();
          }
        })
      );
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section className="relative flex-1 w-full min-h-[calc(100vh-4rem)] overflow-hidden bg-[#231635] select-none">
      {/* 3D Sunset Track & Festival Canvas */}
      <div ref={mountRef} className="absolute inset-0 z-0" />

      {/* Top-Left Badge + Best Lap Pill */}
      <div className="pointer-events-none absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#1b1526]/80 px-3.5 py-1.5 text-xs text-zinc-100 backdrop-blur-md shadow-md">
          <span className="h-2 w-2 rounded-full bg-orange-400 animate-pulse" />
          <span className="font-bold">Sunset Festival Track</span>
          <span className="text-zinc-500">·</span>
          <span className="text-zinc-300 hidden sm:inline">
            Cannon-es Physics + Bloom
          </span>
        </div>

        {bestLapSec !== null && (
          <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-[#1b1526]/85 px-3 py-1.5 text-xs font-mono font-bold text-amber-300 backdrop-blur-md shadow-md">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>Best Lap {bestLapSec.toFixed(2)}s</span>
          </div>
        )}
      </div>

      {/* Top-Right Compact Telemetry & Actions */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
        <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#1b1526]/85 px-3 py-1.5 text-xs font-mono font-bold text-white backdrop-blur-md shadow-md">
          <Zap
            className={`w-3.5 h-3.5 ${
              isBoosting ? "text-sky-400 animate-pulse" : "text-orange-400"
            }`}
          />
          <span>{speedKmh} km/h</span>
        </div>

        <button
          type="button"
          onClick={() => flipCarRef.current()}
          title="Flip / Right Car"
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#1b1526]/85 px-2.5 py-1.5 text-xs font-medium text-zinc-100 hover:bg-[#2a203b] backdrop-blur-md shadow-md transition cursor-pointer"
        >
          <FlipHorizontal2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Flip</span>
        </button>

        <button
          type="button"
          onClick={() => resetWorldRef.current()}
          title="Reset Bricks, Pins & Car (R)"
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#1b1526]/85 px-2.5 py-1.5 text-xs font-medium text-zinc-100 hover:bg-[#2a203b] backdrop-blur-md shadow-md transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        <button
          type="button"
          onClick={() => setShowTouchPad((prev) => !prev)}
          title={showTouchPad ? "Hide on-screen pad" : "Show on-screen touch pad"}
          className={`inline-flex items-center justify-center h-8 w-8 rounded-xl border backdrop-blur-md shadow-md transition cursor-pointer ${
            showTouchPad
              ? "border-orange-400/50 bg-orange-500/25 text-orange-200"
              : "border-white/15 bg-[#1b1526]/85 text-zinc-200 hover:bg-[#2a203b]"
          }`}
        >
          <Gamepad2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setAudioOn((prev) => !prev)}
          title={audioOn ? "Mute engine & impact SFX" : "Enable engine & impact SFX"}
          className="inline-flex items-center justify-center h-8 w-8 rounded-xl border border-white/15 bg-[#1b1526]/85 text-zinc-200 hover:bg-[#2a203b] backdrop-blur-md shadow-md transition cursor-pointer"
        >
          {audioOn ? (
            <Volume2 className="w-4 h-4 text-orange-400" />
          ) : (
            <VolumeX className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Active Interactive Portfolio Project Card when Parked on a Glowing Pad */}
      {activeZone && (
        <div className="pointer-events-auto absolute bottom-16 left-4 z-20 w-[min(22rem,calc(100%-2rem))] rounded-2xl border border-amber-300/35 bg-[#1b1526]/92 p-4 text-white backdrop-blur-lg shadow-2xl">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
              {activeZone.label}
            </span>
            {activeZone.link && (
              <a
                href={activeZone.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-medium text-amber-200 hover:bg-white/20 transition"
              >
                <span>Open</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
          <h3 className="mt-1 text-base font-bold">{activeZone.title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-zinc-300 line-clamp-2">
            {activeZone.subtitle}
          </p>
          {activeZone.tech && activeZone.tech.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {activeZone.tech.map((t) => (
                <span
                  key={t}
                  className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-zinc-200"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bottom-Left Compact Keyboard Legend */}
      <div className="pointer-events-none absolute bottom-4 left-4 z-10 hidden sm:flex items-center gap-2 rounded-xl border border-white/15 bg-[#1b1526]/80 px-3.5 py-2 text-[11px] text-zinc-200 backdrop-blur-md shadow-md">
        <span className="font-semibold text-white">Drive:</span>
        <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-white">
          WASD / Arrows
        </kbd>
        <span className="text-zinc-500">·</span>
        <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-white">
          Shift
        </kbd>
        <span>Boost</span>
        <span className="text-zinc-500">·</span>
        <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-white">
          Space
        </kbd>
        <span>Brake</span>
        <span className="text-zinc-500">·</span>
        <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-white">
          R
        </kbd>
        <span>Reset</span>
      </div>

      {/* Optional On-Screen Touch Driving Pad (Hidden on Desktop unless toggled) */}
      {showTouchPad && (
        <div className="absolute bottom-4 right-4 z-10 flex items-center gap-3 rounded-2xl border border-white/15 bg-[#1b1526]/75 p-2.5 backdrop-blur-md shadow-xl">
          <button
            type="button"
            onPointerDown={() => {
              setControl("boost", true);
              setControl("forward", true);
            }}
            onPointerUp={() => {
              setControl("boost", false);
              setControl("forward", false);
            }}
            onPointerLeave={() => {
              setControl("boost", false);
              setControl("forward", false);
            }}
            className="flex h-12 items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 text-xs font-bold text-white shadow-md active:scale-95 transition cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>BOOST</span>
          </button>

          <div className="grid grid-cols-3 gap-1 w-[124px]">
            <div />
            <button
              type="button"
              aria-label="Drive Forward"
              onPointerDown={() => setControl("forward", true)}
              onPointerUp={() => setControl("forward", false)}
              onPointerLeave={() => setControl("forward", false)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white active:scale-95 cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <div />

            <button
              type="button"
              aria-label="Steer Left"
              onPointerDown={() => setControl("left", true)}
              onPointerUp={() => setControl("left", false)}
              onPointerLeave={() => setControl("left", false)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white active:scale-95 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Reverse"
              onPointerDown={() => setControl("backward", true)}
              onPointerUp={() => setControl("backward", false)}
              onPointerLeave={() => setControl("backward", false)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white active:scale-95 cursor-pointer"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Steer Right"
              onPointerDown={() => setControl("right", true)}
              onPointerUp={() => setControl("right", false)}
              onPointerLeave={() => setControl("right", false)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white active:scale-95 cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
