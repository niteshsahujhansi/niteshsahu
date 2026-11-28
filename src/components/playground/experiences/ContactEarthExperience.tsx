"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { usePortfolio } from "@/context/PortfolioContext";
import { Check, Send } from "lucide-react";

function createCircleSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.45, "rgba(255,255,255,0.85)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// Deterministic 3D value noise for stylized continents & city lights in GLSL
const EARTH_VERTEX_SHADER = `
  varying vec3 vNormalWorld;
  varying vec3 vPosLocal;
  varying vec3 vViewDir;

  void main() {
    vPosLocal = normalize(position);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const EARTH_FRAGMENT_SHADER = `
  varying vec3 vNormalWorld;
  varying vec3 vPosLocal;
  varying vec3 vViewDir;

  uniform vec3 uSunDir;
  uniform float uIsDark;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = p * 2.06 + vec3(1.7, 9.2, 4.3);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 p = normalize(vPosLocal);
    float n = fbm(p * 2.7 + vec3(0.4, -0.3, 0.8));
    float detail = fbm(p * 6.5 - vec3(1.1, 0.7, -0.5));
    float elev = n * 0.82 + detail * 0.18;

    // Stylized banded elevation colors matching cmzw's Stylized Planet
    vec3 deepOcean = vec3(0.035, 0.21, 0.56);
    vec3 shallowOcean = vec3(0.06, 0.48, 0.78);
    vec3 coastSand = vec3(0.94, 0.85, 0.64);
    vec3 grassLow = vec3(0.05, 0.52, 0.24);
    vec3 grassHigh = vec3(0.03, 0.34, 0.14);
    vec3 polarIce = vec3(0.88, 0.94, 0.99);

    vec3 albedo = deepOcean;
    if (elev > 0.455) albedo = shallowOcean;
    if (elev > 0.495) albedo = coastSand;
    if (elev > 0.522) albedo = grassLow;
    if (elev > 0.605) albedo = grassHigh;

    // Subtle polar caps
    float polar = abs(p.y) + detail * 0.12;
    if (polar > 0.86) albedo = mix(albedo, polarIce, smoothstep(0.86, 0.94, polar));

    float ndl = dot(normalize(vNormalWorld), normalize(uSunDir));
    float dayMask = smoothstep(-0.18, 0.26, ndl);
    float nightMask = 1.0 - smoothstep(-0.22, 0.08, ndl);

    // Day lighting
    vec3 dayLit = albedo * (0.28 + 0.88 * max(0.0, ndl));

    // Stylized city light clusters on the night hemisphere over land & coastlines
    float isLand = smoothstep(0.50, 0.54, elev);
    float coastZone = smoothstep(0.49, 0.515, elev) * (1.0 - smoothstep(0.55, 0.64, elev));
    float clusterNoise = fbm(p * 11.0 + vec3(3.1, 1.4, -2.2));
    float sparkGrid = noise(p * 52.0);
    float citySparks = smoothstep(0.66, 0.86, sparkGrid) * smoothstep(0.46, 0.64, clusterNoise);
    float cities = (coastZone * 1.15 + isLand * 0.75) * citySparks;
    vec3 cityColor = mix(vec3(1.0, 0.68, 0.22), vec3(1.0, 0.93, 0.68), sparkGrid);

    vec3 nightLit = albedo * mix(0.14, 0.04, uIsDark) + cityColor * cities * (1.1 + 0.8 * uIsDark);
    vec3 col = mix(nightLit, dayLit, dayMask);

    // Soft atmospheric rim glow
    float fresnel = pow(1.0 - max(0.0, dot(normalize(vNormalWorld), normalize(vViewDir))), 3.2);
    vec3 rimCol = mix(vec3(0.28, 0.56, 0.98), vec3(0.62, 0.48, 0.96), 0.35);
    col += rimCol * fresnel * (0.25 + 0.35 * dayMask);

    gl_FragColor = vec4(col, 1.0);
  }
`;

// Build stylized tapered 3D cloud ribbon segments orbiting the planet
function buildCloudRibbons(): THREE.Group {
  const cloudGroup = new THREE.Group();

  const ribbonSpecs = [
    { lat: 0.58, start: 0.1, span: 1.55, tiltX: 0.22, tiltZ: -0.18, r: 1.98, thickness: 0.095 },
    { lat: 0.32, start: 2.1, span: 1.85, tiltX: -0.15, tiltZ: 0.24, r: 2.04, thickness: 0.115 },
    { lat: 0.06, start: 4.1, span: 1.95, tiltX: 0.18, tiltZ: 0.14, r: 2.08, thickness: 0.125 },
    { lat: -0.22, start: 0.9, span: 1.65, tiltX: -0.24, tiltZ: -0.16, r: 2.02, thickness: 0.105 },
    { lat: -0.48, start: 3.3, span: 1.75, tiltX: 0.26, tiltZ: -0.22, r: 1.97, thickness: 0.09 },
    { lat: 0.76, start: 3.7, span: 1.3, tiltX: -0.12, tiltZ: 0.2, r: 1.94, thickness: 0.075 },
    { lat: -0.68, start: 5.2, span: 1.25, tiltX: 0.14, tiltZ: 0.28, r: 1.95, thickness: 0.08 },
    { lat: 0.16, start: 1.35, span: 1.2, tiltX: 0.32, tiltZ: -0.28, r: 2.12, thickness: 0.088 },
  ];

  const cloudMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#d9b8d8"),
    emissive: new THREE.Color("#2b264e"),
    emissiveIntensity: 0.45,
    roughness: 0.72,
    metalness: 0.0,
  });

  for (const spec of ribbonSpecs) {
    const pts: THREE.Vector3[] = [];
    const steps = 28;
    const cosLat = Math.cos(spec.lat * 1.15);
    const yBase = Math.sin(spec.lat * 1.15) * spec.r;
    const xzR = cosLat * spec.r;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = spec.start + t * spec.span;
      const waveY = Math.sin(t * Math.PI * 1.5) * 0.11;
      pts.push(
        new THREE.Vector3(
          Math.cos(angle) * xzR,
          yBase + waveY,
          Math.sin(angle) * xzR
        )
      );
    }

    const curve = new THREE.CatmullRomCurve3(pts);
    const tubeGeo = new THREE.TubeGeometry(curve, 36, spec.thickness, 10, false);

    // Taper ends smoothly into sleek stylized crescents
    const pos = tubeGeo.attributes.position as THREE.BufferAttribute;
    const center = new THREE.Vector3();
    const v = new THREE.Vector3();
    for (let s = 0; s <= 36; s++) {
      const u = s / 36;
      const taper = Math.pow(Math.sin(u * Math.PI), 0.65);
      curve.getPointAt(u, center);
      for (let r = 0; r <= 10; r++) {
        const idx = s * 11 + r;
        if (idx >= pos.count) continue;
        v.fromBufferAttribute(pos, idx);
        v.sub(center).multiplyScalar(taper).add(center);
        pos.setXYZ(idx, v.x, v.y, v.z);
      }
    }
    pos.needsUpdate = true;
    tubeGeo.computeVertexNormals();

    const mesh = new THREE.Mesh(tubeGeo, cloudMaterial);
    mesh.rotation.set(spec.tiltX, 0, spec.tiltZ);
    cloudGroup.add(mesh);
  }

  return cloudGroup;
}

export function ContactEarthExperience() {
  const { theme } = usePortfolio();
  const starsMountRef = useRef<HTMLDivElement>(null);
  const earthMountRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef(theme);
  const syncThemeRef = useRef<() => void>(() => {});

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sent">("idle");

  useEffect(() => {
    themeRef.current = theme;
    syncThemeRef.current();
  }, [theme]);

  // 1. Background Three.js Starfield Canvas (#050816 in Dark, #faf9f6 in Light)
  useEffect(() => {
    const mount = starsMountRef.current;
    if (!mount) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;
    let isVisible = document.visibilityState === "visible";

    let width = Math.max(1, mount.clientWidth);
    let height = Math.max(1, mount.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.set(0, 0, 1);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mount.appendChild(renderer.domElement);

    // 5000 points distributed uniformly inside a sphere of radius 1.2 (classic StarsCanvas)
    const count = 5000;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 1.2 * Math.cbrt(Math.random());
      const sinPhi = Math.sin(phi);
      positions[i * 3] = r * sinPhi * Math.cos(theta);
      positions[i * 3 + 1] = r * sinPhi * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const spriteTex = createCircleSpriteTexture();
    const material = new THREE.PointsMaterial({
      size: 0.0045,
      map: spriteTex,
      color: new THREE.Color("#f272c8"),
      transparent: true,
      opacity: 0.9,
      sizeAttenuation: true,
      depthWrite: false,
    });

    const points = new THREE.Points(geometry, material);
    points.rotation.set(0, 0, Math.PI / 4);
    scene.add(points);

    const applyStarTheme = () => {
      const isDark = themeRef.current === "dark";
      renderer.setClearColor(new THREE.Color(isDark ? "#050816" : "#faf9f6"), 1);
      material.color.set(isDark ? "#f2c6e8" : "#4f46e5");
      material.opacity = isDark ? 0.92 : 0.55;
      material.needsUpdate = true;
    };
    applyStarTheme();

    const prevSync = syncThemeRef.current;
    syncThemeRef.current = () => {
      prevSync();
      applyStarTheme();
    };

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      if (!reduceMotion && isVisible) {
        points.rotation.x -= dt / 10;
        points.rotation.y -= dt / 15;
      }

      renderer.render(scene, camera);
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
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery.removeEventListener("change", handleMotion);
      spriteTex.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  // 2. Right Column Interactive Rotating 3D Earth Canvas
  useEffect(() => {
    const mount = earthMountRef.current;
    if (!mount) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;
    let isVisible = document.visibilityState === "visible";

    let width = Math.max(1, mount.clientWidth);
    let height = Math.max(1, mount.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 200);
    camera.position.set(-4, 2.5, 6.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.autoRotate = !reduceMotion;
    controls.autoRotateSpeed = 1.6;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2;
    controls.minPolarAngle = Math.PI / 2;

    // Stylized lighting for the orbital cloud ribbons
    const ambient = new THREE.AmbientLight("#b9b3e6", 1.15);
    const pinkLight = new THREE.DirectionalLight("#f5b8dc", 2.1);
    pinkLight.position.set(6, 4, 5);
    const blueLight = new THREE.DirectionalLight("#5c85eb", 1.75);
    blueLight.position.set(-6, -2, -4);
    scene.add(ambient, pinkLight, blueLight);

    // Planet core sphere with custom stylized day/night/city-lights shader
    const planetGroup = new THREE.Group();
    const planetGeo = new THREE.SphereGeometry(1.52, 64, 64);
    const planetMat = new THREE.ShaderMaterial({
      vertexShader: EARTH_VERTEX_SHADER,
      fragmentShader: EARTH_FRAGMENT_SHADER,
      uniforms: {
        uSunDir: { value: new THREE.Vector3(0.85, 0.35, 0.65).normalize() },
        uIsDark: { value: themeRef.current === "dark" ? 1 : 0 },
      },
    });
    const planetMesh = new THREE.Mesh(planetGeo, planetMat);
    planetGroup.add(planetMesh);

    const cloudRibbons = buildCloudRibbons();
    planetGroup.add(cloudRibbons);

    // Slight axial tilt like Earth
    planetGroup.rotation.z = 0.22;
    scene.add(planetGroup);

    const applyEarthTheme = () => {
      const isDark = themeRef.current === "dark";
      planetMat.uniforms.uIsDark.value = isDark ? 1 : 0;
    };
    const prevSync = syncThemeRef.current;
    syncThemeRef.current = () => {
      prevSync();
      applyEarthTheme();
    };

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      if (!reduceMotion && isVisible) {
        planetMesh.rotation.y += dt * 0.18;
        cloudRibbons.rotation.y += dt * 0.28;
      }

      controls.autoRotate = !reduceMotion;
      controls.update();
      renderer.render(scene, camera);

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
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery.removeEventListener("change", handleMotion);
      controls.dispose();
      planetGeo.dispose();
      planetMat.dispose();
      cloudRibbons.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (obj.material instanceof THREE.Material) {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setStatus("sent");
    window.setTimeout(() => setStatus("idle"), 3000);
  };

  return (
    <section className="relative flex-1 w-full min-h-[calc(100vh-4rem)] overflow-hidden bg-[#faf9f6] dark:bg-[#050816] transition-colors">
      {/* Shared Starfield Background Canvas */}
      <div
        ref={starsMountRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      />

      {/* Two-Column Contact + Earth Layout */}
      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl flex-col-reverse lg:flex-row items-center gap-8 lg:gap-10 px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {/* Left Column: Contact Form Card */}
        <div className="w-full lg:w-[46%] rounded-2xl border border-zinc-300/80 bg-white/88 p-6 sm:p-8 backdrop-blur-md shadow-lg dark:border-white/[0.06] dark:bg-[#100d25]/92 transition-colors">
          <div className="space-y-1.5">
            <p className="text-xs sm:text-sm font-medium uppercase tracking-wider text-zinc-500 dark:text-[#aaa6c3]">
              Get in touch
            </p>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-zinc-950 dark:text-white">
              Contact.
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-5">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-zinc-900 dark:text-white">
                Your Name
              </span>
              <input
                type="text"
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="What's your name?"
                required
                className="rounded-lg border border-zinc-300/80 bg-zinc-100/80 px-4 py-3 text-sm text-zinc-950 placeholder:text-zinc-500 outline-none focus:border-zinc-900 dark:border-transparent dark:bg-[#151030] dark:text-white dark:placeholder:text-[#aaa6c3]/70 dark:focus:border-[#915eff]/60 transition"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-zinc-900 dark:text-white">
                Your Email
              </span>
              <input
                type="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="What's your email?"
                required
                className="rounded-lg border border-zinc-300/80 bg-zinc-100/80 px-4 py-3 text-sm text-zinc-950 placeholder:text-zinc-500 outline-none focus:border-zinc-900 dark:border-transparent dark:bg-[#151030] dark:text-white dark:placeholder:text-[#aaa6c3]/70 dark:focus:border-[#915eff]/60 transition"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-zinc-900 dark:text-white">
                Your Message
              </span>
              <textarea
                rows={5}
                name="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="What do you want to say?"
                required
                className="rounded-lg border border-zinc-300/80 bg-zinc-100/80 px-4 py-3 text-sm text-zinc-950 placeholder:text-zinc-500 outline-none focus:border-zinc-900 dark:border-transparent dark:bg-[#151030] dark:text-white dark:placeholder:text-[#aaa6c3]/70 dark:focus:border-[#915eff]/60 transition resize-y"
              />
            </label>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-7 py-2.5 text-sm font-bold text-white shadow-md hover:bg-zinc-800 dark:bg-[#151030] dark:hover:bg-[#1f1844] dark:shadow-[#050816] transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white"
              >
                {status === "sent" ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Message Ready</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </>
                )}
              </button>
              <span className="text-xs text-zinc-500 dark:text-[#aaa6c3]">
                Drag Earth to inspect
              </span>
            </div>
          </form>
        </div>

        {/* Right Column: Rotating 3D Stylized Earth */}
        <div className="w-full lg:w-[54%] h-[360px] sm:h-[460px] lg:h-[580px]">
          <div
            ref={earthMountRef}
            aria-label="Interactive rotating 3D Earth"
            className="h-full w-full cursor-grab active:cursor-grabbing"
          />
        </div>
      </div>
    </section>
  );
}
