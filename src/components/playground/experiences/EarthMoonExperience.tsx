"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { usePortfolio } from "@/context/PortfolioContext";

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
    grad.addColorStop(0.35, "rgba(255,255,255,0.75)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const SHARED_NOISE_GLSL = `
  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  vec3 hash33(vec3 p) {
    p = vec3(
      dot(p, vec3(127.1, 311.7, 74.7)),
      dot(p, vec3(269.5, 183.3, 246.1)),
      dot(p, vec3(113.5, 271.9, 124.6))
    );
    return fract(sin(p) * 43758.5453123);
  }

  float noise3D(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash31(i + vec3(0.0, 0.0, 0.0)), hash31(i + vec3(1.0, 0.0, 0.0)), f.x),
        mix(hash31(i + vec3(0.0, 1.0, 0.0)), hash31(i + vec3(1.0, 1.0, 0.0)), f.x),
        f.y
      ),
      mix(
        mix(hash31(i + vec3(0.0, 0.0, 1.0)), hash31(i + vec3(1.0, 0.0, 1.0)), f.x),
        mix(hash31(i + vec3(0.0, 1.0, 1.0)), hash31(i + vec3(1.0, 1.0, 1.0)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm5(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise3D(p);
      p = p * 2.07 + vec3(1.7, 9.2, 4.3);
      a *= 0.5;
    }
    return v;
  }

  float fbm4(vec3 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      v += a * noise3D(p);
      p = p * 2.05 + vec3(3.1, 5.7, 2.4);
      a *= 0.5;
    }
    return v;
  }
`;

// Milky Way Nebula + Galactic Dust Lane + Dense Starfield Sky Dome
const SKY_VERTEX_SHADER = `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SKY_FRAGMENT_SHADER = `
  varying vec3 vDir;
  uniform float uTime;
  uniform float uIsDark;

  ${SHARED_NOISE_GLSL}

  float starLayer(vec3 dir, float scale, float threshold, float twinkleSpeed) {
    vec3 g = dir * scale;
    vec3 id = floor(g);
    vec3 f = fract(g) - 0.5;
    vec3 rnd = hash33(id);
    if (rnd.x < threshold) return 0.0;
    vec3 offset = (rnd - 0.5) * 0.45;
    float d = length(f - offset);
    float radius = mix(0.03, 0.09, rnd.y);
    float core = smoothstep(radius, 0.0, d);
    float twinkle = 0.72 + 0.28 * sin(uTime * twinkleSpeed + rnd.z * 62.83);
    return core * core * twinkle;
  }

  void main() {
    vec3 d = normalize(vDir);

    // Tilt sky coordinates so the Milky Way sweeps diagonally below the Earth
    vec3 tilt = normalize(vec3(
      d.x * 0.88 - d.y * 0.47,
      d.y * 0.88 + d.x * 0.47 + 0.24,
      d.z
    ));

    float planeDist = abs(tilt.y);
    float band = exp(-planeDist * planeDist * 14.0);
    float coreBulge = exp(-dot(tilt - vec3(0.05, 0.0, -0.92), tilt - vec3(0.05, 0.0, -0.92)) * 2.8);

    // Warped cosmic dust & nebula filaments
    vec3 q = vec3(
      fbm4(tilt * 3.2 + vec3(1.2, 0.4, -0.8)),
      fbm4(tilt * 3.2 + vec3(5.2, 1.3, 2.1)),
      fbm4(tilt * 3.2 - vec3(2.4, 3.1, 0.7))
    );
    float nebula = fbm5(tilt * 4.2 + q * 1.45);
    float dustRift = fbm5(tilt * 6.5 - q * 1.15);

    vec3 deepSpace = mix(vec3(0.055, 0.075, 0.14), vec3(0.006, 0.01, 0.025), uIsDark);
    vec3 coolHaze = vec3(0.11, 0.19, 0.34);
    vec3 warmDust = vec3(0.58, 0.39, 0.24);
    vec3 coreGold = vec3(0.92, 0.76, 0.54);

    float hazeMask = band * smoothstep(0.28, 0.78, nebula);
    float warmMask = (band * 0.8 + coreBulge * 0.55) * smoothstep(0.42, 0.84, nebula);
    float riftMask = smoothstep(0.46, 0.74, dustRift) * band;

    vec3 col = deepSpace;
    col += coolHaze * hazeMask * (0.35 + 0.35 * uIsDark);
    col = mix(col, col + warmDust * 0.62, clamp(warmMask, 0.0, 1.0));
    col += coreGold * pow(warmMask, 2.1) * (0.28 + 0.42 * coreBulge);

    // Dark interstellar dust lanes carving across the luminous core
    col *= 1.0 - riftMask * 0.58;

    // Dense multi-scale crisp background stars
    float s1 = starLayer(d, 130.0, 0.965, 1.4);
    float s2 = starLayer(d + 0.37, 230.0, 0.978, 2.1);
    float s3 = starLayer(d - 0.19, 340.0, 0.985, 0.9) * (0.4 + 1.4 * band);

    vec3 starTint1 = mix(vec3(0.75, 0.86, 1.0), vec3(1.0, 0.88, 0.7), hash31(floor(d * 130.0)));
    col += starTint1 * s1 * (0.65 + 0.45 * uIsDark);
    col += vec3(0.88, 0.93, 1.0) * s2 * 0.65;
    col += vec3(1.0, 0.92, 0.82) * s3 * 0.55;

    gl_FragColor = vec4(col, 1.0);
  }
`;

// Realistic Procedural Earth Surface Shader (Continents, Oceans, Specular Glint, Terminator, City Lights)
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

  ${SHARED_NOISE_GLSL}

  void main() {
    vec3 p = normalize(vPosLocal);
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);
    vec3 L = normalize(uSunDir);

    // Domain-warped 3D FBM for organic continent shapes & coastal detail
    vec3 warp = vec3(
      fbm4(p * 2.1 + vec3(0.4, 1.9, -0.7)),
      fbm4(p * 2.1 + vec3(-1.3, 0.2, 2.4)),
      fbm4(p * 2.1 + vec3(2.1, -1.7, 0.5))
    );
    float macro = fbm5(p * 2.25 + warp * 0.68);
    float ridges = fbm5(p * 6.8 + warp * 0.35);
    float micro = noise3D(p * 24.0);
    float elev = macro * 0.76 + ridges * 0.2 + micro * 0.04;

    float oceanDepth = smoothstep(0.32, 0.515, elev);
    float isLand = smoothstep(0.51, 0.526, elev);

    // Realistic ocean bathymetry palette
    vec3 abyssOcean = vec3(0.014, 0.075, 0.25);
    vec3 midOcean = vec3(0.03, 0.22, 0.52);
    vec3 shelfCyan = vec3(0.07, 0.44, 0.68);
    vec3 oceanCol = mix(abyssOcean, midOcean, smoothstep(0.25, 0.78, oceanDepth));
    oceanCol = mix(oceanCol, shelfCyan, smoothstep(0.76, 1.0, oceanDepth));

    // Biome variation across continents (forest, arid plains, highlands)
    float aridity = fbm4(p * 3.4 + vec3(4.2, -2.1, 1.6));
    float lat = abs(p.y);
    float desertMask = smoothstep(0.46, 0.66, aridity) * (1.0 - smoothstep(0.32, 0.62, lat));

    vec3 lushGreen = vec3(0.09, 0.27, 0.11);
    vec3 oliveSteppe = vec3(0.24, 0.33, 0.16);
    vec3 desertSand = vec3(0.56, 0.46, 0.31);
    vec3 mountainRock = vec3(0.36, 0.34, 0.31);

    vec3 landCol = mix(lushGreen, oliveSteppe, smoothstep(0.35, 0.68, ridges));
    landCol = mix(landCol, desertSand, desertMask * 0.85);
    landCol = mix(landCol, mountainRock, smoothstep(0.62, 0.78, elev));

    // Polar ice caps
    float iceMask = smoothstep(0.76, 0.89, lat + ridges * 0.14);
    vec3 surfaceAlbedo = mix(oceanCol, landCol, isLand);
    surfaceAlbedo = mix(surfaceAlbedo, vec3(0.86, 0.92, 0.97), iceMask);

    // Sunlit day hemisphere + soft terminator twilight scattering
    float ndl = dot(N, L);
    float diffuse = max(0.0, ndl);
    float twilight = exp(-ndl * ndl * 48.0) * smoothstep(-0.35, 0.15, ndl);

    // Crisp sunlit ocean specular glare like the video's bottom-center ocean gleam
    vec3 H = normalize(L + V);
    float specPow = pow(max(0.0, dot(N, H)), 32.0);
    float oceanSpec = specPow * (1.0 - isLand) * (1.0 - iceMask) * smoothstep(-0.05, 0.35, ndl);

    vec3 dayLit = surfaceAlbedo * (0.04 + 1.08 * diffuse)
                + vec3(0.85, 0.94, 1.0) * oceanSpec * 0.62
                + vec3(0.85, 0.42, 0.18) * twilight * 0.14;

    // Shimmering golden-amber city lights clustered along night coastlines & plains
    float nightMask = 1.0 - smoothstep(-0.22, 0.08, ndl);
    float coastBand = isLand * (1.0 - smoothstep(0.52, 0.66, elev));
    float metroCluster = fbm4(p * 12.0 + vec3(2.7, -1.8, 4.1));
    float fineSparks = noise3D(p * 68.0);
    float megaSparks = noise3D(p * 34.0 + vec3(1.5, 2.2, -0.9));
    float cityGlow = (
      smoothstep(0.66, 0.86, fineSparks) * 0.9 +
      smoothstep(0.72, 0.88, megaSparks) * 0.65
    ) * smoothstep(0.45, 0.65, metroCluster) * (coastBand * 1.25 + isLand * 0.55) * (1.0 - iceMask);

    vec3 cityColor = mix(vec3(1.0, 0.56, 0.16), vec3(1.0, 0.88, 0.58), fineSparks);
    vec3 nightLit = surfaceAlbedo * 0.018 + cityColor * cityGlow * nightMask * 1.85;

    vec3 col = dayLit + nightLit;

    // Atmospheric Rayleigh horizon scattering (vivid royal-to-cyan blue limb)
    float fresnel = pow(1.0 - max(0.0, dot(N, V)), 3.6);
    float dayAtmosphere = smoothstep(-0.35, 0.45, ndl);
    vec3 atmoColor = mix(vec3(0.14, 0.36, 0.85), vec3(0.44, 0.78, 1.0), dayAtmosphere);
    col += atmoColor * fresnel * (0.2 + 0.78 * dayAtmosphere);

    gl_FragColor = vec4(col, 1.0);
  }
`;

// Translucent Swirling Cyclone & Trade-Wind Cloud Layer
const CLOUD_VERTEX_SHADER = `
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

const CLOUD_FRAGMENT_SHADER = `
  varying vec3 vNormalWorld;
  varying vec3 vPosLocal;
  varying vec3 vViewDir;

  uniform vec3 uSunDir;

  ${SHARED_NOISE_GLSL}

  void main() {
    vec3 p = normalize(vPosLocal);
    vec3 N = normalize(vNormalWorld);
    vec3 L = normalize(uSunDir);

    // Swirl distortion so cloud bands look like realistic cyclones & weather fronts
    float latStretch = 1.0 + 0.35 * (1.0 - abs(p.y));
    vec3 swirl = vec3(
      fbm4(p * 3.1 + vec3(0.0, 2.3, -1.1)),
      fbm4(p * 3.1 + vec3(3.7, -0.9, 1.8)),
      fbm4(p * 3.1 - vec3(1.6, 2.1, 3.2))
    );
    vec3 cloudPos = vec3(p.x * latStretch, p.y * 1.45, p.z * latStretch) + swirl * 0.55;
    float baseCloud = fbm5(cloudPos * 3.6);
    float wispDetail = fbm4(cloudPos * 9.5 - swirl * 0.35);
    float density = smoothstep(0.45, 0.78, baseCloud * 0.72 + wispDetail * 0.28);

    float ndl = dot(N, L);
    float sunLit = smoothstep(-0.18, 0.55, ndl);
    float terminator = exp(-ndl * ndl * 36.0) * smoothstep(-0.3, 0.2, ndl);

    vec3 dayCloud = vec3(0.95, 0.97, 1.0);
    vec3 twilightCloud = vec3(0.92, 0.54, 0.32);
    vec3 nightCloud = vec3(0.03, 0.045, 0.08);

    vec3 col = mix(nightCloud, dayCloud, sunLit);
    col = mix(col, twilightCloud, terminator * 0.35);

    // Subtle bluish edge tint near grazing angle
    float limb = 1.0 - max(0.0, dot(N, normalize(vViewDir)));
    col += vec3(0.28, 0.58, 0.98) * pow(limb, 2.8) * sunLit * 0.3;

    float alpha = density * (0.16 + 0.74 * sunLit);
    gl_FragColor = vec4(col, alpha);
  }
`;

// Outer Atmospheric Halo Shader (BackSide Additive Rim Glow)
const ATMO_VERTEX_SHADER = `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const ATMO_FRAGMENT_SHADER = `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  uniform vec3 uSunDir;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);
    vec3 L = normalize(uSunDir);

    // For a BackSide sphere around Earth, N points outward while V points toward camera
    float viewDot = dot(-N, V);
    float rim = pow(clamp(0.74 - viewDot, 0.0, 1.0), 3.4);
    float sunFactor = smoothstep(-0.35, 0.55, dot(N, L));

    vec3 haloCol = mix(vec3(0.12, 0.34, 0.78), vec3(0.36, 0.74, 1.0), sunFactor);
    float alpha = rim * (0.14 + 0.76 * sunFactor);
    gl_FragColor = vec4(haloCol, alpha);
  }
`;

// Procedural Cratered 3D Moon Shader
const MOON_VERTEX_SHADER = `
  varying vec3 vNormalWorld;
  varying vec3 vPosLocal;

  void main() {
    vPosLocal = normalize(position);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const MOON_FRAGMENT_SHADER = `
  varying vec3 vNormalWorld;
  varying vec3 vPosLocal;

  uniform vec3 uSunDir;

  ${SHARED_NOISE_GLSL}

  float craterLayer(vec3 p, float scale) {
    vec3 gp = p * scale;
    vec3 id = floor(gp);
    vec3 f = fract(gp);
    float crater = 0.0;

    for (int z = -1; z <= 1; z++) {
      for (int y = -1; y <= 1; y++) {
        for (int x = -1; x <= 1; x++) {
          vec3 cell = id + vec3(float(x), float(y), float(z));
          vec3 rnd = hash33(cell);
          if (rnd.x > 0.42) {
            vec3 center = vec3(float(x), float(y), float(z)) + 0.2 + 0.6 * rnd;
            float dist = length(f - center);
            float rad = mix(0.16, 0.42, rnd.y);
            float rim = exp(-pow((dist - rad) * 9.0, 2.0)) * 0.45;
            float bowl = -smoothstep(rad, 0.0, dist) * 0.55;
            crater += rim + bowl;
          }
        }
      }
    }
    return crater;
  }

  void main() {
    vec3 p = normalize(vPosLocal);
    vec3 N = normalize(vNormalWorld);
    vec3 L = normalize(uSunDir);

    // Lunar dark basaltic maria vs brighter highlands
    float mariaMask = smoothstep(0.38, 0.66, fbm4(p * 2.1 + vec3(1.4, -0.8, 2.3)));
    float regolith = fbm5(p * 9.5);
    float craters = craterLayer(p, 5.5) * 0.6 + craterLayer(p, 12.0) * 0.4;

    vec3 highland = vec3(0.68, 0.67, 0.65);
    vec3 darkMaria = vec3(0.30, 0.31, 0.33);
    vec3 albedo = mix(highland, darkMaria, mariaMask * 0.82);
    albedo *= 0.84 + 0.32 * regolith + craters * 0.34;

    float ndl = max(0.0, dot(N, L));
    float light = 0.03 + 1.18 * pow(ndl, 0.88);

    gl_FragColor = vec4(albedo * light, 1.0);
  }
`;

export function EarthMoonExperience() {
  const { theme } = usePortfolio();
  const mountRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef(theme);
  const syncThemeRef = useRef<() => void>(() => {});

  useEffect(() => {
    themeRef.current = theme;
    syncThemeRef.current();
  }, [theme]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;
    let isVisible = document.visibilityState === "visible";

    let width = Math.max(1, mount.clientWidth);
    let height = Math.max(1, mount.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 200);
    camera.position.set(0.2, -0.35, 6.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, -0.15, 0);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.maxPolarAngle = Math.PI * 0.78;
    controls.update();

    // Sun coming from upper-right / bottom-front angle similar to the video terminator
    const sunDir = new THREE.Vector3(0.42, -0.62, 0.66).normalize();

    // 1. Milky Way Sky Dome
    const skyGeo = new THREE.SphereGeometry(75, 48, 48);
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uIsDark: { value: themeRef.current === "dark" ? 1 : 0 },
      },
    });
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyMesh);

    // 2. 3D Parallax Foreground/Midground Star Particles
    const starCount = 3200;
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color("#ffffff"),
      new THREE.Color("#cfe4ff"),
      new THREE.Color("#ffe5c4"),
      new THREE.Color("#b4d0ff"),
    ];
    for (let i = 0; i < starCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const r = 16 + Math.random() * 44;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const tint = palette[Math.floor(Math.random() * palette.length)];
      starColors[i * 3] = tint.r;
      starColors[i * 3 + 1] = tint.g;
      starColors[i * 3 + 2] = tint.b;
    }
    const starsGeo = new THREE.BufferGeometry();
    starsGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starsGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));

    const starSprite = createCircleSpriteTexture();
    const starsMat = new THREE.PointsMaterial({
      size: 0.14,
      map: starSprite,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const starsPoints = new THREE.Points(starsGeo, starsMat);
    scene.add(starsPoints);

    // 3. Earth Group positioned slightly in the upper portion like the video
    const earthGroup = new THREE.Group();
    earthGroup.position.set(0, 0.32, 0);
    earthGroup.rotation.z = 0.21;
    scene.add(earthGroup);

    const earthGeo = new THREE.SphereGeometry(1.52, 84, 84);
    const earthMat = new THREE.ShaderMaterial({
      vertexShader: EARTH_VERTEX_SHADER,
      fragmentShader: EARTH_FRAGMENT_SHADER,
      uniforms: {
        uSunDir: { value: sunDir },
      },
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthMesh.rotation.y = 1.9;
    earthGroup.add(earthMesh);

    const cloudGeo = new THREE.SphereGeometry(1.544, 84, 84);
    const cloudMat = new THREE.ShaderMaterial({
      vertexShader: CLOUD_VERTEX_SHADER,
      fragmentShader: CLOUD_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uSunDir: { value: sunDir },
      },
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    cloudMesh.rotation.y = 1.4;
    earthGroup.add(cloudMesh);

    const atmoGeo = new THREE.SphereGeometry(1.7, 64, 64);
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: ATMO_VERTEX_SHADER,
      fragmentShader: ATMO_FRAGMENT_SHADER,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uSunDir: { value: sunDir },
      },
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    earthGroup.add(atmoMesh);

    // 4. Orbiting Cratered 3D Moon
    const moonGeo = new THREE.SphereGeometry(0.26, 48, 48);
    const moonMat = new THREE.ShaderMaterial({
      vertexShader: MOON_VERTEX_SHADER,
      fragmentShader: MOON_FRAGMENT_SHADER,
      uniforms: {
        uSunDir: { value: sunDir },
      },
    });
    const moonMesh = new THREE.Mesh(moonGeo, moonMat);
    scene.add(moonMesh);

    // Set Moon starting position so it emerges behind upper-right limb cleanly
    let moonPhase = 0.55;
    const updateMoonPosition = (phase: number) => {
      const orbitA = 2.75;
      const orbitB = 2.55;
      const x = Math.cos(phase) * orbitA * 0.85 + 0.35;
      const y = 0.72 + Math.sin(phase) * 0.95;
      const z = Math.sin(phase) * orbitB - 1.15;
      moonMesh.position.set(x, y, z);
    };
    updateMoonPosition(moonPhase);

    const applyTheme = () => {
      const isDark = themeRef.current === "dark";
      skyMat.uniforms.uIsDark.value = isDark ? 1 : 0;
      renderer.setClearColor(new THREE.Color(isDark ? "#02040a" : "#0e1526"), 1);
    };
    applyTheme();
    syncThemeRef.current = applyTheme;

    let rafId = 0;
    let elapsed = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      if (!reduceMotion && isVisible) {
        elapsed += dt;
        skyMat.uniforms.uTime.value = elapsed;
        earthMesh.rotation.y += dt * 0.065;
        cloudMesh.rotation.y += dt * 0.095;
        moonMesh.rotation.y += dt * 0.12;
        starsPoints.rotation.y -= dt * 0.006;

        moonPhase += dt * 0.24;
        updateMoonPosition(moonPhase);
      }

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
      skyGeo.dispose();
      skyMat.dispose();
      starsGeo.dispose();
      starsMat.dispose();
      starSprite.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      moonGeo.dispose();
      moonMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section className="relative flex-1 w-full min-h-[calc(100vh-4rem)] overflow-hidden bg-[#0e1526] dark:bg-[#02040a] transition-colors">
      <div ref={mountRef} className="absolute inset-0 z-0 cursor-grab active:cursor-grabbing" />

      {/* Minimal Cosmic Showcase Hint */}
      <div className="pointer-events-none relative z-10 flex min-h-[calc(100vh-4rem)] flex-col justify-end p-5 sm:p-8">
        <div className="inline-flex w-fit items-center gap-2.5 rounded-full border border-white/15 bg-black/45 px-4 py-2 text-xs text-zinc-200 backdrop-blur-md shadow-lg">
          <span className="h-2 w-2 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.85)]" />
          <span className="font-semibold text-white">Earth &amp; Moon</span>
          <span className="text-zinc-400">·</span>
          <span className="text-zinc-300">
            Procedural 3D globe, swirling clouds, city lights &amp; Milky Way · Drag to orbit
          </span>
        </div>
      </div>
    </section>
  );
}
