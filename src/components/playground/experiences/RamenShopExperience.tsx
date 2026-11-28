"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { usePortfolio } from "@/context/PortfolioContext";
import { portfolioData } from "@/data/portfolioData";
import { RotateCcw, Sparkles, X, ExternalLink } from "lucide-react";

type FocusId = "hero" | "projects" | "skills" | "arcade" | "about";

interface CameraFocusPreset {
  id: FocusId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  heading: string;
  description: string;
}

const CAMERA_PRESETS: Record<FocusId, CameraFocusPreset> = {
  hero: {
    id: "hero",
    label: "Hero View",
    position: [-5.6, 5.2, 10.6],
    target: [0.1, 2.35, 0.2],
    heading: "Nitesh's Ramen",
    description:
      "Drag to orbit, scroll to zoom, or click the streetlamp signposts, arcade, and rooftop screens.",
  },
  projects: {
    id: "projects",
    label: "Projects",
    position: [-0.8, 5.1, 6.2],
    target: [0.25, 4.35, 0.15],
    heading: "Featured Projects",
    description: "Inspecting rooftop broadcast monitors displaying featured builds.",
  },
  skills: {
    id: "skills",
    label: "Skills & Stack",
    position: [4.2, 4.5, 5.8],
    target: [1.65, 3.8, -0.1],
    heading: "Engineering Stack",
    description: "Rooftop telemetry screens & live system ticker across the tower.",
  },
  arcade: {
    id: "arcade",
    label: "Arcade",
    position: [5.9, 2.3, 4.3],
    target: [2.75, 1.35, 0.2],
    heading: "Arcade & Vending Alley",
    description: "Interactive retro cabinet & cyber vending machine beside the shop.",
  },
  about: {
    id: "about",
    label: "Counter / About",
    position: [-0.6, 2.15, 5.3],
    target: [0.35, 1.15, 1.2],
    heading: "About Nitesh Sahu",
    description: portfolioData.personal.role,
  },
};

function createMainMarqueeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#110f1d";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle neon horizontal tube bars
    for (let y = 18; y < canvas.height - 16; y += 22) {
      ctx.strokeStyle =
        y < 70 || y > 186 ? "rgba(56, 189, 248, 0.45)" : "rgba(232, 121, 249, 0.22)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(22, y);
      ctx.lineTo(canvas.width - 22, y);
      ctx.stroke();
    }

    // Double neon border
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);
    ctx.strokeStyle = "#f472b6";
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 26, canvas.width - 52, canvas.height - 52);

    // Neon Title with Pink/Violet Glow + Bright White Core
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "#e879f9";
    ctx.shadowBlur = 26;
    ctx.fillStyle = "#f0abfc";
    ctx.font = "900 84px system-ui, -apple-system, sans-serif";
    ctx.fillText("NITESH'S RAMEN", canvas.width / 2, canvas.height / 2 + 2);

    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 10;
    ctx.fillStyle = "#ffffff";
    ctx.fillText("NITESH'S RAMEN", canvas.width / 2, canvas.height / 2 + 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createVerticalRamenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 768;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#120f1e";
    ctx.fillRect(0, 0, 256, 768);

    ctx.strokeStyle = "#f472b6";
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, 228, 740);
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, 200, 712);

    const letters = ["R", "A", "M", "E", "N"];
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 104px system-ui, -apple-system, sans-serif";
    letters.forEach((ch, idx) => {
      const y = 128 + idx * 128;
      ctx.shadowColor = "#22d3ee";
      ctx.shadowBlur = 24;
      ctx.fillStyle = "#67e8f9";
      ctx.fillText(ch, 128, y);
      ctx.shadowBlur = 8;
      ctx.fillStyle = "#ecfeff";
      ctx.fillText(ch, 128, y);
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createAwningTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const stripes = 8;
    const sw = canvas.width / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#8b5cf6" : "#6d28d9";
      ctx.fillRect(i * sw, 0, sw, canvas.height);
    }
    ctx.fillStyle = "rgba(15, 12, 28, 0.18)";
    ctx.fillRect(0, canvas.height - 28, canvas.width, 28);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createFloorProjectionTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(232, 121, 249, 0.55)";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#f8fafc";
    ctx.font = "900 84px system-ui, -apple-system, sans-serif";
    ctx.fillText(portfolioData.personal.name, canvas.width / 2, 108);

    const lines = [
      "Backend Engineer",
      "Python Developer",
      "AI & RAG Engineer",
      "Cloud Architect (AWS)",
      "Open Source Builder",
    ];
    ctx.shadowColor = "rgba(56, 189, 248, 0.45)";
    ctx.shadowBlur = 10;
    ctx.fillStyle = "rgba(241, 245, 249, 0.9)";
    ctx.font = "italic 600 38px system-ui, -apple-system, sans-serif";
    lines.forEach((line, idx) => {
      ctx.fillText(line, canvas.width / 2, 182 + idx * 54);
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createTickerTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#080b10";
    ctx.fillRect(0, 0, 512, 128);
    ctx.font = "800 32px ui-monospace, SFMono-Regular, monospace";
    ctx.fillStyle = "#4ade80";
    ctx.fillText("PY 99.8%  FASTAPI +24%", 18, 48);
    ctx.fillStyle = "#f87171";
    ctx.fillText("RAG 14ms  AWS LIVE", 18, 98);
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("K8S", 425, 48);
    ctx.fillStyle = "#facc15";
    ctx.fillText("AI", 435, 98);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createChalkboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#16171d";
    ctx.fillRect(0, 0, 256, 384);
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 4;
    // Quirky ramen character chalk doodle
    ctx.beginPath();
    ctx.arc(128, 128, 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.arc(108, 118, 6, 0, Math.PI * 2);
    ctx.arc(148, 118, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(128, 138, 18, 0.15, Math.PI - 0.15);
    ctx.stroke();

    ctx.font = "900 30px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CLICK &", 128, 265);
    ctx.fillText("DRAG!", 128, 308);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSignLabelTexture(text: string, bg: string, fg = "#ffffff"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 384, 128);
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 368, 112);
    ctx.fillStyle = fg;
    ctx.font = "900 44px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 192, 66);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function drawMonitorCanvas(canvas: HTMLCanvasElement, timeSec: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = "#090f1c";
  ctx.fillRect(0, 0, w, h);

  // Glowing header bar
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, w, 46);
  ctx.fillStyle = "#22d3ee";
  ctx.font = "800 24px ui-monospace, SFMono-Regular, monospace";
  ctx.fillText("PORTFOLIO // FEATURED SYSTEMS", 20, 31);

  // Project card highlights
  const featured = portfolioData.projects.slice(0, 2);
  featured.forEach((proj, idx) => {
    const y = 70 + idx * 96;
    ctx.fillStyle = "rgba(34, 211, 238, 0.1)";
    ctx.fillRect(20, y, w - 40, 82);
    ctx.strokeStyle = idx === 0 ? "#22d3ee" : "#e879f9";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, y, w - 40, 82);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 22px system-ui, sans-serif";
    ctx.fillText(proj.title.slice(0, 28), 34, y + 34);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 16px ui-monospace, SFMono-Regular, monospace";
    ctx.fillText(proj.tags.slice(0, 3).join(" · "), 34, y + 64);
  });

  // Animated scan waveform footer
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 20; x < w - 20; x += 12) {
    const y = h - 28 + Math.sin(x * 0.04 + timeSec * 4) * 10;
    if (x === 20) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function createArcadeArtTexture(title: string, c1: string, c2: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 256, 512);
    grad.addColorStop(0, c1);
    grad.addColorStop(1, c2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 512);

    ctx.fillStyle = "rgba(10, 12, 22, 0.65)";
    ctx.fillRect(16, 24, 224, 96);

    ctx.strokeStyle = "#67e8f9";
    ctx.lineWidth = 5;
    ctx.strokeRect(12, 12, 232, 488);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 40px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(title, 128, 86);

    // Graphic grid lines
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 2;
    for (let y = 160; y < 480; y += 36) {
      ctx.beginPath();
      ctx.moveTo(22, y);
      ctx.lineTo(234, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function RamenShopExperience() {
  const { theme } = usePortfolio();
  const mountRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef(theme);
  const syncThemeRef = useRef<() => void>(() => {});
  const focusCameraRef = useRef<(id: FocusId) => void>(() => {});

  const [focusedZone, setFocusedZone] = useState<FocusId>("hero");
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [showPanel, setShowPanel] = useState(true);

  useEffect(() => {
    themeRef.current = theme;
    syncThemeRef.current();
  }, [theme]);

  const selectFocus = useCallback((id: FocusId) => {
    setFocusedZone(id);
    setShowPanel(true);
    focusCameraRef.current(id);
  }, []);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;
    let isVisible = document.visibilityState === "visible";

    let width = Math.max(1, mount.clientWidth);
    let height = Math.max(1, mount.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 120);
    const heroPreset = CAMERA_PRESETS.hero;
    camera.position.set(...heroPreset.position);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mount.appendChild(renderer.domElement);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.55,
      0.48,
      0.74
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...heroPreset.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.2;
    controls.maxDistance = 18;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.update();

    // Disposables Tracking
    const geos: THREE.BufferGeometry[] = [];
    const mats: THREE.Material[] = [];
    const texs: THREE.Texture[] = [];
    const clickableMeshes: THREE.Object3D[] = [];

    const registerClickable = (
      obj: THREE.Object3D,
      focusId: FocusId,
      label: string
    ) => {
      obj.userData.focusId = focusId;
      obj.userData.label = label;
      clickableMeshes.push(obj);
    };

    // Studio Lighting (Dark Cyberpunk Stage with Neon Pools)
    const ambient = new THREE.AmbientLight("#27203d", 1.15);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight("#c4b5fd", 1.1);
    keyLight.position.set(6, 12, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 35;
    const se = 9;
    keyLight.shadow.camera.left = -se;
    keyLight.shadow.camera.right = se;
    keyLight.shadow.camera.top = se;
    keyLight.shadow.camera.bottom = -se;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    // Magenta Streetlamp Glow Pool
    const magentaLampLight = new THREE.PointLight("#f43f9b", 18, 12, 1.8);
    magentaLampLight.position.set(-3.3, 2.75, 1.55);
    scene.add(magentaLampLight);

    // Cyan Marquee & Rooftop Glow Pool
    const cyanNeonLight = new THREE.PointLight("#22d3ee", 14, 11, 1.7);
    cyanNeonLight.position.set(0.5, 4.3, 1.8);
    scene.add(cyanNeonLight);

    // Warm Counter Interior Lamp
    const counterWarmLight = new THREE.PointLight("#fb923c", 7.5, 6.5, 1.8);
    counterWarmLight.position.set(0.3, 1.9, 1.25);
    scene.add(counterWarmLight);

    // Arcade Corner Glow
    const arcadeGlowLight = new THREE.PointLight("#38bdf8", 8, 6.5, 1.8);
    arcadeGlowLight.position.set(3.2, 1.6, 0.7);
    scene.add(arcadeGlowLight);

    // Seamless Studio Stage Floor
    const floorGeo = new THREE.PlaneGeometry(80, 80);
    const floorMat = new THREE.MeshStandardMaterial({
      color: "#09080f",
      roughness: 0.88,
      metalness: 0.08,
    });
    geos.push(floorGeo);
    mats.push(floorMat);
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const applyTheme = () => {
      const isDark = themeRef.current === "dark";
      const bgColor = isDark ? "#05040a" : "#12101f";
      scene.background = new THREE.Color(bgColor);
      scene.fog = new THREE.FogExp2(bgColor, 0.032);
      floorMat.color.set(isDark ? "#08070e" : "#161426");
      ambient.intensity = isDark ? 1.1 : 1.55;
    };
    applyTheme();
    syncThemeRef.current = applyTheme;

    // 1. Floor Typography Projection right in front of the Ramen Counter
    const floorProjTex = createFloorProjectionTexture();
    texs.push(floorProjTex);
    const floorProjGeo = new THREE.PlaneGeometry(4.6, 2.3);
    const floorProjMat = new THREE.MeshBasicMaterial({
      map: floorProjTex,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
    });
    geos.push(floorProjGeo);
    mats.push(floorProjMat);
    const floorProj = new THREE.Mesh(floorProjGeo, floorProjMat);
    floorProj.rotation.x = -Math.PI / 2;
    floorProj.rotation.z = -0.18;
    floorProj.position.set(0.15, 0.014, 3.45);
    scene.add(floorProj);

    // 2. Main Ramen Shop Structure
    const shopGroup = new THREE.Group();
    shopGroup.position.set(0.45, 0, -0.15);
    scene.add(shopGroup);

    const wallMat = new THREE.MeshStandardMaterial({
      color: "#1e2235",
      roughness: 0.8,
      metalness: 0.12,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: "#161822",
      roughness: 0.55,
      metalness: 0.45,
    });
    const woodMat = new THREE.MeshStandardMaterial({
      color: "#e6b87d",
      roughness: 0.65,
    });
    const darkWoodMat = new THREE.MeshStandardMaterial({
      color: "#7c5836",
      roughness: 0.72,
    });
    const neonCyanMat = new THREE.MeshStandardMaterial({
      color: "#a5f3fc",
      emissive: "#22d3ee",
      emissiveIntensity: 2.2,
      roughness: 0.2,
    });
    const neonPinkMat = new THREE.MeshStandardMaterial({
      color: "#fbcfe8",
      emissive: "#ec4899",
      emissiveIntensity: 2.2,
      roughness: 0.2,
    });
    const neonYellowMat = new THREE.MeshStandardMaterial({
      color: "#fef08a",
      emissive: "#facc15",
      emissiveIntensity: 1.8,
      roughness: 0.25,
    });
    mats.push(
      wallMat,
      darkMetalMat,
      woodMat,
      darkWoodMat,
      neonCyanMat,
      neonPinkMat,
      neonYellowMat
    );

    // Main Building Shell + Interior Recess
    const mainBodyGeo = new THREE.BoxGeometry(3.8, 3.1, 2.5);
    geos.push(mainBodyGeo);
    const mainBody = new THREE.Mesh(mainBodyGeo, wallMat);
    mainBody.position.set(0, 1.55, -0.25);
    mainBody.castShadow = true;
    mainBody.receiveShadow = true;
    shopGroup.add(mainBody);

    // Counter Window Alcove Interior Warm Backdrop
    const alcoveGeo = new THREE.BoxGeometry(3.1, 1.45, 0.4);
    const alcoveMat = new THREE.MeshStandardMaterial({
      color: "#2b2338",
      emissive: "#7c2d12",
      emissiveIntensity: 0.38,
    });
    geos.push(alcoveGeo);
    mats.push(alcoveMat);
    const alcove = new THREE.Mesh(alcoveGeo, alcoveMat);
    alcove.position.set(0, 1.28, 0.85);
    shopGroup.add(alcove);

    // Sloped Striped Purple Awning
    const awningTex = createAwningTexture();
    texs.push(awningTex);
    const awningGeo = new THREE.BoxGeometry(3.95, 0.14, 1.38);
    const awningMat = new THREE.MeshStandardMaterial({
      map: awningTex,
      roughness: 0.65,
    });
    geos.push(awningGeo);
    mats.push(awningMat);
    const awning = new THREE.Mesh(awningGeo, awningMat);
    awning.position.set(0, 2.15, 1.38);
    awning.rotation.x = 0.42;
    awning.castShadow = true;
    shopGroup.add(awning);

    // Wooden Ramen Counter + Two Stools + 2 Steaming Ramen Bowls
    const counterTopGeo = new THREE.BoxGeometry(3.25, 0.14, 1.05);
    const counterBaseGeo = new THREE.BoxGeometry(2.6, 0.88, 0.72);
    geos.push(counterTopGeo, counterBaseGeo);

    const counterTop = new THREE.Mesh(counterTopGeo, woodMat);
    counterTop.position.set(-0.05, 0.94, 1.28);
    counterTop.castShadow = true;
    counterTop.receiveShadow = true;
    registerClickable(counterTop, "about", "About Nitesh (Counter)");
    shopGroup.add(counterTop);

    const counterBase = new THREE.Mesh(counterBaseGeo, darkWoodMat);
    counterBase.position.set(-0.05, 0.44, 1.18);
    counterBase.castShadow = true;
    shopGroup.add(counterBase);

    const stoolSeatGeo = new THREE.BoxGeometry(0.46, 0.08, 0.46);
    const stoolLegGeo = new THREE.BoxGeometry(0.07, 0.52, 0.07);
    geos.push(stoolSeatGeo, stoolLegGeo);

    [-0.95, 0.15].forEach((sx) => {
      const sg = new THREE.Group();
      sg.position.set(sx, 0, 1.98);
      const seat = new THREE.Mesh(stoolSeatGeo, woodMat);
      seat.position.y = 0.54;
      seat.castShadow = true;
      sg.add(seat);
      [
        [-0.17, -0.17],
        [0.17, -0.17],
        [-0.17, 0.17],
        [0.17, 0.17],
      ].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(stoolLegGeo, darkWoodMat);
        leg.position.set(lx, 0.26, lz);
        leg.castShadow = true;
        sg.add(leg);
      });
      shopGroup.add(sg);
    });

    // Two Red Ceramic Ramen Bowls with Broth & Chopsticks
    const bowlGeo = new THREE.CylinderGeometry(0.24, 0.14, 0.17, 16);
    const brothGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.02, 16);
    const chopstickGeo = new THREE.CylinderGeometry(0.012, 0.008, 0.42, 6);
    const bowlMat = new THREE.MeshStandardMaterial({
      color: "#dc2626",
      roughness: 0.35,
    });
    const brothMat = new THREE.MeshStandardMaterial({
      color: "#f59e0b",
      emissive: "#b45309",
      emissiveIntensity: 0.35,
    });
    geos.push(bowlGeo, brothGeo, chopstickGeo);
    mats.push(bowlMat, brothMat);

    const bowlWorldPositions: Array<[number, number, number]> = [
      [-0.78, 1.08, 1.38],
      [0.35, 1.08, 1.42],
    ];
    bowlWorldPositions.forEach(([bx, by, bz]) => {
      const bowl = new THREE.Mesh(bowlGeo, bowlMat);
      bowl.position.set(bx, by, bz);
      bowl.castShadow = true;
      shopGroup.add(bowl);

      const broth = new THREE.Mesh(brothGeo, brothMat);
      broth.position.set(bx, by + 0.075, bz);
      shopGroup.add(broth);

      const cs = new THREE.Mesh(chopstickGeo, woodMat);
      cs.position.set(bx + 0.09, by + 0.14, bz);
      cs.rotation.z = -0.55;
      shopGroup.add(cs);
    });

    // Rising Procedural Bowl Steam Puffs
    const steamGeo = new THREE.SphereGeometry(0.07, 8, 8);
    const steamMat = new THREE.MeshBasicMaterial({
      color: "#e2e8f0",
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    geos.push(steamGeo);
    mats.push(steamMat);

    interface SteamWisp {
      mesh: THREE.Mesh;
      baseX: number;
      baseZ: number;
      phase: number;
    }
    const steamWisps: SteamWisp[] = [];
    bowlWorldPositions.forEach(([bx, , bz], bIdx) => {
      for (let k = 0; k < 5; k++) {
        const sm = new THREE.Mesh(steamGeo, steamMat);
        shopGroup.add(sm);
        steamWisps.push({
          mesh: sm,
          baseX: bx,
          baseZ: bz,
          phase: k * 0.45 + bIdx * 1.1,
        });
      }
    });

    // Main Glowing Storefront Marquee ("NITESH'S RAMEN")
    const marqueeTex = createMainMarqueeTexture();
    texs.push(marqueeTex);
    const marqueeCaseGeo = new THREE.BoxGeometry(3.95, 1.05, 0.55);
    const marqueeFaceGeo = new THREE.PlaneGeometry(3.8, 0.92);
    const marqueeFaceMat = new THREE.MeshStandardMaterial({
      map: marqueeTex,
      emissiveMap: marqueeTex,
      emissive: "#ffffff",
      emissiveIntensity: 1.08,
      roughness: 0.25,
    });
    geos.push(marqueeCaseGeo, marqueeFaceGeo);
    mats.push(marqueeFaceMat);

    const marqueeCase = new THREE.Mesh(marqueeCaseGeo, darkMetalMat);
    marqueeCase.position.set(0, 2.95, 1.05);
    marqueeCase.castShadow = true;
    shopGroup.add(marqueeCase);

    const marqueeFace = new THREE.Mesh(marqueeFaceGeo, marqueeFaceMat);
    marqueeFace.position.set(0, 2.95, 1.335);
    registerClickable(marqueeFace, "hero", "Reset Hero View");
    shopGroup.add(marqueeFace);

    // Left Hanging Vertical "RAMEN" Neon Sign + Eaves Roof
    const vertTex = createVerticalRamenTexture();
    texs.push(vertTex);
    const vertBoxGeo = new THREE.BoxGeometry(0.68, 2.2, 0.44);
    const vertFaceGeo = new THREE.PlaneGeometry(0.58, 2.08);
    const vertFaceMat = new THREE.MeshStandardMaterial({
      map: vertTex,
      emissiveMap: vertTex,
      emissive: "#ffffff",
      emissiveIntensity: 1.15,
    });
    const vertRoofGeo = new THREE.ConeGeometry(0.68, 0.38, 4);
    vertRoofGeo.rotateY(Math.PI / 4);
    geos.push(vertBoxGeo, vertFaceGeo, vertRoofGeo);
    mats.push(vertFaceMat);

    const vertSignGroup = new THREE.Group();
    vertSignGroup.position.set(-2.35, 3.25, 0.9);
    vertSignGroup.rotation.y = 0.24;
    const vertBox = new THREE.Mesh(vertBoxGeo, darkMetalMat);
    vertBox.castShadow = true;
    vertSignGroup.add(vertBox);

    const vertFace = new THREE.Mesh(vertFaceGeo, vertFaceMat);
    vertFace.position.z = 0.23;
    vertSignGroup.add(vertFace);

    const vertRoof = new THREE.Mesh(vertRoofGeo, neonCyanMat);
    vertRoof.position.y = 1.24;
    vertSignGroup.add(vertRoof);
    shopGroup.add(vertSignGroup);

    // Right LED Ticker Display on Side of Marquee
    const tickerTex = createTickerTexture();
    texs.push(tickerTex);
    const tickerBoxGeo = new THREE.BoxGeometry(0.45, 0.85, 2.15);
    const tickerFaceGeo = new THREE.PlaneGeometry(2.05, 0.74);
    const tickerFaceMat = new THREE.MeshStandardMaterial({
      map: tickerTex,
      emissiveMap: tickerTex,
      emissive: "#ffffff",
      emissiveIntensity: 1.0,
    });
    geos.push(tickerBoxGeo, tickerFaceGeo);
    mats.push(tickerFaceMat);

    const tickerBox = new THREE.Mesh(tickerBoxGeo, darkMetalMat);
    tickerBox.position.set(1.92, 2.95, -0.2);
    shopGroup.add(tickerBox);

    const tickerFace = new THREE.Mesh(tickerFaceGeo, tickerFaceMat);
    tickerFace.rotation.y = Math.PI / 2;
    tickerFace.position.set(2.16, 2.95, -0.2);
    registerClickable(tickerFace, "skills", "Engineering Stack");
    shopGroup.add(tickerFace);

    // 3. Rooftop Neon Ramen Bowl Sculpture, CRT Monitors, Satellite Dish & Tower
    const bowlNeonGroup = new THREE.Group();
    bowlNeonGroup.position.set(0.85, 3.85, 0.85);
    shopGroup.add(bowlNeonGroup);

    // Neon semi-bowl ring & rim
    const bowlRingGeo = new THREE.TorusGeometry(0.55, 0.045, 10, 24, Math.PI);
    const bowlRimGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.15, 10);
    bowlRimGeo.rotateZ(Math.PI / 2);
    const chopstickNeonGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.45, 8);
    chopstickNeonGeo.rotateZ(1.22);
    const noodleGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.72, 8);
    geos.push(bowlRingGeo, bowlRimGeo, chopstickNeonGeo, noodleGeo);

    const nBowlArc = new THREE.Mesh(bowlRingGeo, neonCyanMat);
    nBowlArc.rotation.z = Math.PI;
    nBowlArc.position.y = 0.25;
    bowlNeonGroup.add(nBowlArc);

    const nBowlRim = new THREE.Mesh(bowlRimGeo, neonCyanMat);
    nBowlRim.position.y = 0.25;
    bowlNeonGroup.add(nBowlRim);

    const nChop1 = new THREE.Mesh(chopstickNeonGeo, neonPinkMat);
    nChop1.position.set(0.35, 0.92, 0.05);
    bowlNeonGroup.add(nChop1);

    const nChop2 = new THREE.Mesh(chopstickNeonGeo, neonPinkMat);
    nChop2.position.set(0.35, 1.05, 0.05);
    nChop2.rotation.z = 0.08;
    bowlNeonGroup.add(nChop2);

    [-0.14, 0, 0.14].forEach((nx) => {
      const noodle = new THREE.Mesh(noodleGeo, neonYellowMat);
      noodle.position.set(nx, 0.6, 0);
      bowlNeonGroup.add(noodle);
    });

    // Rooftop Main Broadcast CRT Monitor (Projects Screen)
    const monitorCanvas = document.createElement("canvas");
    monitorCanvas.width = 512;
    monitorCanvas.height = 320;
    drawMonitorCanvas(monitorCanvas, 0);
    const monitorTex = new THREE.CanvasTexture(monitorCanvas);
    monitorTex.colorSpace = THREE.SRGBColorSpace;
    texs.push(monitorTex);

    const tvCaseGeo = new THREE.BoxGeometry(1.75, 1.08, 0.58);
    const tvScreenGeo = new THREE.PlaneGeometry(1.56, 0.9);
    const tvScreenMat = new THREE.MeshStandardMaterial({
      map: monitorTex,
      emissiveMap: monitorTex,
      emissive: "#ffffff",
      emissiveIntensity: 0.95,
    });
    geos.push(tvCaseGeo, tvScreenGeo);
    mats.push(tvScreenMat);

    const tvCase = new THREE.Mesh(tvCaseGeo, darkMetalMat);
    tvCase.position.set(-0.75, 4.35, 0.35);
    tvCase.castShadow = true;
    shopGroup.add(tvCase);

    const tvScreen = new THREE.Mesh(tvScreenGeo, tvScreenMat);
    tvScreen.position.set(-0.75, 4.35, 0.65);
    registerClickable(tvScreen, "projects", "Featured Projects Screen");
    shopGroup.add(tvScreen);

    // Tall Rooftop Stack Tower + Glowing Cyan Holo Roof + Satellite Dish + Spires
    const towerGeo = new THREE.BoxGeometry(1.1, 2.75, 1.15);
    geos.push(towerGeo);
    const tower = new THREE.Mesh(towerGeo, wallMat);
    tower.position.set(1.25, 4.45, -0.35);
    tower.castShadow = true;
    shopGroup.add(tower);

    const holoRoofGeo = new THREE.BoxGeometry(1.9, 0.65, 1.4);
    const holoRoofMat = new THREE.MeshBasicMaterial({
      color: "#22d3ee",
      transparent: true,
      opacity: 0.35,
      wireframe: true,
    });
    geos.push(holoRoofGeo);
    mats.push(holoRoofMat);
    const holoRoof = new THREE.Mesh(holoRoofGeo, holoRoofMat);
    holoRoof.position.set(-0.15, 4.95, -0.75);
    shopGroup.add(holoRoof);

    // Cyan Satellite Dish on Right Rooftop Edge
    const dishGeo = new THREE.SphereGeometry(0.55, 16, 12, 0, Math.PI * 2, 0, 1.05);
    const dishMat = new THREE.MeshStandardMaterial({
      color: "#06b6d4",
      emissive: "#0891b2",
      emissiveIntensity: 0.45,
      side: THREE.DoubleSide,
      roughness: 0.35,
    });
    geos.push(dishGeo);
    mats.push(dishMat);
    const dish = new THREE.Mesh(dishGeo, dishMat);
    dish.position.set(2.25, 4.05, 0.15);
    dish.rotation.set(0.85, 0.25, -0.65);
    shopGroup.add(dish);

    // Antenna Spires + Draped Power Cables
    const spireGeo = new THREE.CylinderGeometry(0.03, 0.05, 2.4, 8);
    geos.push(spireGeo);
    [-1.4, 1.55].forEach((sx) => {
      const spire = new THREE.Mesh(spireGeo, darkMetalMat);
      spire.position.set(sx, 5.75, -0.3);
      shopGroup.add(spire);
    });

    const cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.4, 6.45, -0.3),
      new THREE.Vector3(0.0, 5.45, -0.25),
      new THREE.Vector3(1.55, 6.65, -0.3),
    ]);
    const cableGeo = new THREE.TubeGeometry(cableCurve, 20, 0.025, 6, false);
    geos.push(cableGeo);
    shopGroup.add(new THREE.Mesh(cableGeo, darkMetalMat));

    // 4. Right-Side Arcade Cabinet, Cyber Vending Machine & Chalkboard A-Frame
    const arcadeGroup = new THREE.Group();
    arcadeGroup.position.set(2.38, 0, 0.92);
    arcadeGroup.rotation.y = 0.46;
    shopGroup.add(arcadeGroup);

    const arcadeTex = createArcadeArtTexture("ARCADE", "#0284c7", "#1e1b4b");
    texs.push(arcadeTex);
    const arcadeArtMat = new THREE.MeshStandardMaterial({
      map: arcadeTex,
      emissiveMap: arcadeTex,
      emissive: "#ffffff",
      emissiveIntensity: 0.5,
    });
    mats.push(arcadeArtMat);

    const arcCabGeo = new THREE.BoxGeometry(0.76, 1.75, 0.78);
    const arcScreenGeo = new THREE.PlaneGeometry(0.58, 0.45);
    geos.push(arcCabGeo, arcScreenGeo);

    const arcCab = new THREE.Mesh(arcCabGeo, arcadeArtMat);
    arcCab.position.y = 0.875;
    arcCab.castShadow = true;
    registerClickable(arcCab, "arcade", "Retro Arcade Cabinet");
    arcadeGroup.add(arcCab);

    const arcScreen = new THREE.Mesh(arcScreenGeo, neonCyanMat);
    arcScreen.position.set(0, 1.18, 0.4);
    arcScreen.rotation.x = -0.32;
    arcadeGroup.add(arcScreen);

    // Cyber Vending Machine next to Arcade
    const vendTex = createArcadeArtTexture("BYTES", "#7c3aed", "#0f172a");
    texs.push(vendTex);
    const vendMat = new THREE.MeshStandardMaterial({
      map: vendTex,
      emissiveMap: vendTex,
      emissive: "#ffffff",
      emissiveIntensity: 0.65,
    });
    mats.push(vendMat);

    const vendGeo = new THREE.BoxGeometry(0.84, 1.9, 0.72);
    geos.push(vendGeo);
    const vend = new THREE.Mesh(vendGeo, vendMat);
    vend.position.set(2.75, 0.95, -0.15);
    vend.rotation.y = 0.25;
    vend.castShadow = true;
    registerClickable(vend, "arcade", "Cyber Vending Machine");
    shopGroup.add(vend);

    // Sidewalk A-Frame Chalkboard ("CLICK & DRAG!")
    const chalkTex = createChalkboardTexture();
    texs.push(chalkTex);
    const chalkMat = new THREE.MeshStandardMaterial({
      map: chalkTex,
      roughness: 0.75,
    });
    const chalkBoardGeo = new THREE.BoxGeometry(0.76, 1.05, 0.08);
    geos.push(chalkBoardGeo);
    mats.push(chalkMat);

    const chalkGroup = new THREE.Group();
    chalkGroup.position.set(1.92, 0.5, 2.25);
    chalkGroup.rotation.y = -0.35;
    const chalkFront = new THREE.Mesh(chalkBoardGeo, chalkMat);
    chalkFront.rotation.x = -0.22;
    chalkFront.castShadow = true;
    chalkGroup.add(chalkFront);
    const chalkBack = new THREE.Mesh(chalkBoardGeo, darkWoodMat);
    chalkBack.position.z = -0.22;
    chalkBack.rotation.x = 0.22;
    chalkGroup.add(chalkBack);
    shopGroup.add(chalkGroup);

    // 5. Left Double-Globe Magenta Streetlamp + Interactive Directional Signposts
    const lampGroup = new THREE.Group();
    lampGroup.position.set(-3.35, 0, 1.55);
    scene.add(lampGroup);

    const postGeo = new THREE.CylinderGeometry(0.11, 0.16, 4.15, 10);
    const armGeo = new THREE.BoxGeometry(1.55, 0.12, 0.12);
    const globeGeo = new THREE.SphereGeometry(0.36, 18, 18);
    const globeMat = new THREE.MeshStandardMaterial({
      color: "#fdf4ff",
      emissive: "#f43f9b",
      emissiveIntensity: 2.6,
      roughness: 0.1,
    });
    geos.push(postGeo, armGeo, globeGeo);
    mats.push(globeMat);

    const post = new THREE.Mesh(postGeo, darkMetalMat);
    post.position.y = 2.08;
    post.castShadow = true;
    lampGroup.add(post);

    const crossArm = new THREE.Mesh(armGeo, darkMetalMat);
    crossArm.position.y = 3.25;
    lampGroup.add(crossArm);

    [-0.64, 0.64].forEach((gx) => {
      const globe = new THREE.Mesh(globeGeo, globeMat);
      globe.position.set(gx, 2.86, 0);
      lampGroup.add(globe);
    });

    // Interactive Colored Directional Signposts attached to Streetlamp
    const signs: Array<{
      y: number;
      yaw: number;
      text: string;
      color: string;
      focus: FocusId;
    }> = [
      { y: 2.15, yaw: 0.25, text: "PROJECTS →", color: "#ec4899", focus: "projects" },
      { y: 1.72, yaw: -0.2, text: "SKILLS →", color: "#8b5cf6", focus: "skills" },
      { y: 1.28, yaw: 0.35, text: "ARCADE →", color: "#06b6d4", focus: "arcade" },
      { y: 0.85, yaw: -0.1, text: "ABOUT →", color: "#f59e0b", focus: "about" },
      { y: 0.45, yaw: 0.15, text: "↺ HOME", color: "#f43f5e", focus: "hero" },
    ];

    const signGeo = new THREE.BoxGeometry(1.22, 0.3, 0.08);
    geos.push(signGeo);
    signs.forEach((s) => {
      const tex = createSignLabelTexture(s.text, s.color);
      texs.push(tex);
      const sMat = new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: "#ffffff",
        emissiveIntensity: 0.45,
        roughness: 0.4,
      });
      mats.push(sMat);
      const board = new THREE.Mesh(signGeo, sMat);
      board.position.set(0.15, s.y, 0.15);
      board.rotation.y = s.yaw;
      board.castShadow = true;
      registerClickable(board, s.focus, s.text.replace(" →", ""));
      lampGroup.add(board);
    });

    // Camera Flight Animation State
    let camAnimating = false;
    const desiredCamPos = new THREE.Vector3(...heroPreset.position);
    const desiredCamTarget = new THREE.Vector3(...heroPreset.target);

    focusCameraRef.current = (id: FocusId) => {
      const p = CAMERA_PRESETS[id];
      desiredCamPos.set(...p.position);
      desiredCamTarget.set(...p.target);
      camAnimating = true;
    };

    // Release camera autopilot as soon as user drags/scrolls manually
    const stopFlight = () => {
      camAnimating = false;
    };
    controls.addEventListener("start", stopFlight);

    // Raycasting for Hover Cursor + Click-to-Focus
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const hitLabel = hits[0].object.userData.label as string | undefined;
        renderer.domElement.style.cursor = "pointer";
        setHoveredLabel(hitLabel ?? null);
      } else {
        renderer.domElement.style.cursor = "grab";
        setHoveredLabel(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved > 6) return; // Dragged camera instead of clicking
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const focusId = hits[0].object.userData.focusId as FocusId | undefined;
        if (focusId) {
          selectFocus(focusId);
        }
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    let rafId = 0;
    let elapsed = 0;
    let last = performance.now();
    let monitorTimer = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      if (!reduceMotion && isVisible) {
        elapsed += dt;

        // Subtle animated neon flicker + steam rising from bowls
        cyanNeonLight.intensity = 13.5 + Math.sin(elapsed * 5.2) * 0.65;
        magentaLampLight.intensity = 17.5 + Math.cos(elapsed * 3.7) * 0.55;

        steamWisps.forEach((sw) => {
          const cycle = (elapsed * 0.65 + sw.phase) % 1;
          sw.mesh.position.set(
            sw.baseX + Math.sin(elapsed * 2.2 + sw.phase * 4) * 0.05,
            1.18 + cycle * 0.68,
            sw.baseZ + Math.cos(elapsed * 1.8 + sw.phase * 3) * 0.04
          );
          const s = 0.7 + cycle * 1.25;
          sw.mesh.scale.set(s, s, s);
        });

        // Refresh rooftop monitor waveform periodically
        if ((monitorTimer += dt) > 0.14) {
          monitorTimer = 0;
          drawMonitorCanvas(monitorCanvas, elapsed);
          monitorTex.needsUpdate = true;
        }
      }

      if (camAnimating) {
        const lerpAmt = Math.min(1, dt * 4.2);
        camera.position.lerp(desiredCamPos, lerpAmt);
        controls.target.lerp(desiredCamTarget, lerpAmt);
        if (
          camera.position.distanceTo(desiredCamPos) < 0.06 &&
          controls.target.distanceTo(desiredCamTarget) < 0.04
        ) {
          camAnimating = false;
        }
      }

      controls.update();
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
      controls.removeEventListener("start", stopFlight);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery.removeEventListener("change", handleMotion);
      controls.dispose();
      texs.forEach((t) => t.dispose());
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [selectFocus]);

  const currentPreset = CAMERA_PRESETS[focusedZone];

  return (
    <section className="relative flex-1 w-full min-h-[calc(100vh-4rem)] overflow-hidden bg-[#05040a] select-none">
      {/* 3D Neon Ramen Diorama Canvas */}
      <div ref={mountRef} className="absolute inset-0 z-0" />

      {/* Top-Left Diorama Badge + Hover Tooltip */}
      <div className="pointer-events-none absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#120e1e]/85 px-3.5 py-1.5 text-xs text-zinc-100 backdrop-blur-md shadow-lg">
          <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />
          <span className="font-bold">Nitesh&apos;s Ramen</span>
          <span className="text-zinc-500">·</span>
          <span className="text-zinc-300 hidden sm:inline">
            Procedural 3D Neon Diorama
          </span>
        </div>

        {hoveredLabel && (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-950/80 px-3 py-1.5 text-xs font-medium text-cyan-200 backdrop-blur-md shadow-lg">
            <span>Click to inspect: {hoveredLabel}</span>
          </div>
        )}
      </div>

      {/* Top-Right Camera Angle Quick Focus Pills */}
      <div className="absolute top-4 right-4 z-10 flex flex-wrap items-center justify-end gap-1.5 max-w-[calc(100%-2rem)]">
        {(Object.keys(CAMERA_PRESETS) as FocusId[]).map((id) => {
          const active = focusedZone === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => selectFocus(id)}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-medium backdrop-blur-md shadow-md transition cursor-pointer ${
                active
                  ? "border-fuchsia-400/60 bg-fuchsia-500/25 text-white"
                  : "border-white/15 bg-[#120e1e]/80 text-zinc-200 hover:bg-[#1f1933]"
              }`}
            >
              {id === "hero" && <RotateCcw className="w-3 h-3" />}
              <span>{CAMERA_PRESETS[id].label}</span>
            </button>
          );
        })}
      </div>

      {/* Focused Section Portfolio Overlay Card */}
      {showPanel && focusedZone !== "hero" && (
        <div className="pointer-events-auto absolute bottom-5 left-4 z-20 w-[min(24rem,calc(100%-2rem))] rounded-2xl border border-fuchsia-400/30 bg-[#120e1e]/90 p-4 text-zinc-100 backdrop-blur-lg shadow-2xl">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                {currentPreset.label}
              </p>
              <h3 className="mt-0.5 text-base font-bold text-white">
                {currentPreset.heading}
              </h3>
            </div>
            <button
              type="button"
              aria-label="Close detail panel"
              onClick={() => setShowPanel(false)}
              className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
            {currentPreset.description}
          </p>

          {focusedZone === "projects" && (
            <div className="mt-3 space-y-2">
              {portfolioData.projects.slice(0, 2).map((proj) => (
                <div
                  key={proj.id}
                  className="rounded-xl border border-white/10 bg-white/5 p-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white">
                      {proj.title}
                    </span>
                    {(proj.liveUrl || proj.githubUrl) && (
                      <a
                        href={proj.liveUrl || proj.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] font-medium text-cyan-300 hover:underline"
                      >
                        <span>Open</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-400 line-clamp-2">
                    {proj.description}
                  </p>
                </div>
              ))}
            </div>
          )}

          {focusedZone === "skills" && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {portfolioData.skillCategories
                .flatMap((c) => c.skills)
                .slice(0, 10)
                .map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md border border-cyan-400/25 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-medium text-cyan-200"
                  >
                    {skill}
                  </span>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Minimal Bottom Hint */}
      <div className="pointer-events-none absolute bottom-4 right-4 z-10 hidden sm:flex items-center gap-2 rounded-full border border-white/15 bg-[#120e1e]/80 px-3.5 py-1.5 text-[11px] text-zinc-300 backdrop-blur-md">
        <span>Drag to orbit · Scroll to zoom · Click signposts or screens</span>
      </div>
    </section>
  );
}
