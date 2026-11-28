"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePortfolio } from "@/context/PortfolioContext";
import { SettingsModal } from "@/components/common/SettingsModal";
import { portfolioData } from "@/data/portfolioData";
import { StarfieldBg } from "@/components/playground/backgrounds/StarfieldBg";
import { ParallaxDepthBg } from "@/components/playground/backgrounds/ParallaxDepthBg";
import { DungeonWeatherBg } from "@/components/playground/backgrounds/DungeonWeatherBg";
import { WarpFieldBg } from "@/components/playground/backgrounds/WarpFieldBg";
import { ParticleMorphBg } from "@/components/playground/backgrounds/ParticleMorphBg";
import { HyperdriveBg } from "@/components/playground/backgrounds/HyperdriveBg";
import { LiquidBlobsBg } from "@/components/playground/backgrounds/LiquidBlobsBg";
import { SimonSaysExperience } from "@/components/playground/experiences/SimonSaysExperience";
import { TestimonialGlobeExperience } from "@/components/playground/experiences/TestimonialGlobeExperience";
import { ContactEarthExperience } from "@/components/playground/experiences/ContactEarthExperience";
import { EarthMoonExperience } from "@/components/playground/experiences/EarthMoonExperience";
import { CarGameExperience } from "@/components/playground/experiences/CarGameExperience";
import { RamenShopExperience } from "@/components/playground/experiences/RamenShopExperience";
import { HarnessCubesExperience } from "@/components/playground/experiences/HarnessCubesExperience";
import "@/components/playground/backgrounds/backgrounds.css";
import {
  BACKGROUND_EXPERIMENTS,
  BackgroundExperimentId,
  StarfieldConfig,
  StarDensity,
  StarCursorMode,
  StarAtmosphere,
  ParallaxDepthConfig,
  ParallaxColorMode,
  PARALLAX_URL_DEFAULT,
  PARALLAX_PRESETS,
  DungeonWeatherConfig,
  WeatherColorMode,
  DUNGEON_WEATHER_URL_DEFAULT,
  DUNGEON_WEATHER_PRESETS,
  WEATHER_OPTIONS,
  WeatherType,
  WarpFieldConfig,
  WarpColorMode,
  WARP_FIELD_URL_DEFAULT,
  WARP_FIELD_PRESETS,
  ParticleMorphConfig,
  MorphColorMode,
  PARTICLE_MORPH_DEFAULT,
  PARTICLE_MORPH_PRESETS,
  HyperdriveConfig,
  HyperdriveColorMode,
  HYPERDRIVE_DEFAULT,
  HYPERDRIVE_PRESETS,
  LiquidBlobsConfig,
  LiquidPaletteId,
  LIQUID_BLOBS_DEFAULT,
  LIQUID_BLOBS_PRESETS,
  LIQUID_PALETTES,
} from "@/components/playground/backgrounds/types";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  FlaskConical,
  Layers,
  Maximize2,
  Minimize2,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Shuffle,
  Sparkles,
  Sun,
} from "lucide-react";

type PlaygroundSection =
  | "backgrounds"
  | "simon"
  | "globe"
  | "contact-earth"
  | "earth-moon"
  | "car-game"
  | "ramen-shop"
  | "harness-cubes";
type CardSurfaceMode = "solid" | "frosted" | "ultra-clear" | "transparent";

const CARD_SURFACE_CLASSES: Record<CardSurfaceMode, string> = {
  solid:
    "border-zinc-300/90 bg-white dark:border-zinc-700/80 dark:bg-[#14161b] shadow-sm",
  frosted:
    "border-zinc-300/75 bg-white/65 backdrop-blur-md dark:border-zinc-700/75 dark:bg-zinc-900/55 shadow-sm",
  "ultra-clear":
    "border-zinc-400/60 bg-white/32 backdrop-blur-[3px] dark:border-zinc-600/60 dark:bg-zinc-950/32 shadow-xs",
  transparent:
    "border-zinc-300/80 bg-transparent dark:border-zinc-700/80 shadow-none",
};

const CARD_SURFACE_LABELS: Record<CardSurfaceMode, string> = {
  solid: "Solid Surface",
  frosted: "Frosted Glass",
  "ultra-clear": "Ultra-Clear Glass",
  transparent: "100% Transparent",
};

export function PlaygroundView() {
  const { theme, setTheme, setIsSettingsOpen } = usePortfolio();
  const [labSection, setLabSection] = useState<PlaygroundSection>("harness-cubes");
  const [activeExp, setActiveExp] =
    useState<BackgroundExperimentId>("liquid-blobs");
  const [showOverlay, setShowOverlay] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [cardSurface, setCardSurface] = useState<CardSurfaceMode>("frosted");
  const [cardTextShield, setCardTextShield] = useState(true);
  const [morphTrigger, setMorphTrigger] = useState(0);

  const [starConfig, setStarConfig] = useState<StarfieldConfig>({
    density: "balanced",
    cursorMode: "constellations",
    atmosphere: "editorial",
    animated: true,
  });

  const [parallaxConfig, setParallaxConfig] = useState<ParallaxDepthConfig>(
    PARALLAX_URL_DEFAULT
  );

  const [weatherConfig, setWeatherConfig] = useState<DungeonWeatherConfig>(
    DUNGEON_WEATHER_URL_DEFAULT
  );

  const [warpConfig, setWarpConfig] = useState<WarpFieldConfig>(
    WARP_FIELD_URL_DEFAULT
  );

  const [morphConfig, setMorphConfig] = useState<ParticleMorphConfig>(
    PARTICLE_MORPH_DEFAULT
  );

  const [hyperdriveConfig, setHyperdriveConfig] = useState<HyperdriveConfig>(
    HYPERDRIVE_DEFAULT
  );

  const [liquidBlobsConfig, setLiquidBlobsConfig] = useState<LiquidBlobsConfig>(
    LIQUID_BLOBS_DEFAULT
  );

  const { personal, projects, skillCategories } = portfolioData;
  const featuredProject = projects.find((p) => p.featured) || projects[0];
  const currentMeta =
    BACKGROUND_EXPERIMENTS.find((e) => e.id === activeExp) ||
    BACKGROUND_EXPERIMENTS[0];

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  const randomizeParallax = useCallback(() => {
    const modes: ParallaxColorMode[] = ["single", "dual", "rainbow"];
    setParallaxConfig((prev) => ({
      ...prev,
      count: Math.round(40 + Math.random() * 180),
      separation: Number((0.4 + Math.random() * 1.6).toFixed(2)),
      drift: Number((0.3 + Math.random() * 1.7).toFixed(2)),
      colorMode: modes[Math.floor(Math.random() * modes.length)],
      hue: Math.floor(Math.random() * 360),
      hue2: Math.floor(Math.random() * 360),
    }));
  }, []);

  const randomizeWeather = useCallback(() => {
    const modes: WeatherColorMode[] = ["signature", "single", "dual", "rainbow"];
    const pickedWeather =
      WEATHER_OPTIONS[Math.floor(Math.random() * WEATHER_OPTIONS.length)].id;
    setWeatherConfig((prev) => ({
      ...prev,
      weather: pickedWeather,
      density: Number((0.3 + Math.random() * 1.7).toFixed(1)),
      speed: Number((0.3 + Math.random() * 2.2).toFixed(1)),
      wind: Number((-1 + Math.random() * 2).toFixed(2)),
      colorMode: modes[Math.floor(Math.random() * modes.length)],
      hue: Math.floor(Math.random() * 360),
      hue2: Math.floor(Math.random() * 360),
    }));
  }, []);

  const randomizeWarp = useCallback(() => {
    const modes: WarpColorMode[] = ["single", "dual", "rainbow"];
    setWarpConfig((prev) => ({
      ...prev,
      count: Math.round((200 + Math.random() * 1800) / 50) * 50,
      speed: Number((0.3 + Math.random() * 2.7).toFixed(1)),
      colorMode: modes[Math.floor(Math.random() * modes.length)],
      hue: Math.floor(Math.random() * 360),
      hue2: Math.floor(Math.random() * 360),
      streaks: Math.random() > 0.25,
    }));
  }, []);

  const randomizeMorph = useCallback(() => {
    const modes: MorphColorMode[] = ["single", "dual", "rainbow"];
    setMorphConfig((prev) => ({
      ...prev,
      count: Math.round((1000 + Math.random() * 11000) / 500) * 500,
      morphSpeed: Number((0.2 + Math.random() * 2.8).toFixed(1)),
      pointSize: Number((0.02 + Math.random() * 0.14).toFixed(2)),
      colorMode: modes[Math.floor(Math.random() * modes.length)],
      hue: Math.floor(Math.random() * 360),
      hue2: Math.floor(Math.random() * 360),
    }));
  }, []);

  const randomizeHyperdrive = useCallback(() => {
    const modes: HyperdriveColorMode[] = ["single", "dual", "rainbow"];
    setHyperdriveConfig((prev) => ({
      ...prev,
      count: Math.round((500 + Math.random() * 5500) / 100) * 100,
      cruise: Number((0.3 + Math.random() * 2.5).toFixed(1)),
      warpBoost: Number((1 + Math.floor(Math.random() * 11) * 0.5).toFixed(1)),
      streak: Number((0.15 + Math.random() * 0.85).toFixed(2)),
      colorMode: modes[Math.floor(Math.random() * modes.length)],
      hue: Math.floor(Math.random() * 360),
      hue2: Math.floor(Math.random() * 360),
    }));
  }, []);

  const randomizeLiquidBlobs = useCallback(() => {
    const palettes: LiquidPaletteId[] = [
      "vermilion-ink",
      "editorial-light",
      "obsidian-dark",
      "cobalt-pop",
    ];
    setLiquidBlobsConfig((prev) => ({
      ...prev,
      palette: palettes[Math.floor(Math.random() * palettes.length)],
      count: Math.floor(8 + Math.random() * 11),
      goo: Number((0.03 + Math.random() * 0.13).toFixed(3)),
      speed: Number((0.4 + Math.random() * 1.6).toFixed(2)),
      wobble: Number((0.15 + Math.random() * 0.85).toFixed(2)),
    }));
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen errors if blocked by browser policy
    }
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  // Hotkey `R` to randomize active background experiment
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (labSection !== "backgrounds") return;
      if (
        activeExp !== "parallax-depth" &&
        activeExp !== "dungeon-weather" &&
        activeExp !== "warp-field" &&
        activeExp !== "particle-morph" &&
        activeExp !== "hyperdrive" &&
        activeExp !== "liquid-blobs"
      ) {
        return;
      }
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
        if (activeExp === "parallax-depth") randomizeParallax();
        if (activeExp === "dungeon-weather") randomizeWeather();
        if (activeExp === "warp-field") randomizeWarp();
        if (activeExp === "particle-morph") randomizeMorph();
        if (activeExp === "hyperdrive") randomizeHyperdrive();
        if (activeExp === "liquid-blobs") randomizeLiquidBlobs();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    labSection,
    activeExp,
    randomizeParallax,
    randomizeWeather,
    randomizeWarp,
    randomizeMorph,
    randomizeHyperdrive,
    randomizeLiquidBlobs,
  ]);

  return (
    <div className="relative min-h-screen flex flex-col text-zinc-900 dark:text-zinc-100">
      <SettingsModal />

      {/* Active Full-Viewport Background Experiment */}
      {labSection === "backgrounds" && activeExp === "starfield" && (
        <StarfieldBg config={starConfig} />
      )}
      {labSection === "backgrounds" && activeExp === "parallax-depth" && (
        <ParallaxDepthBg config={parallaxConfig} />
      )}
      {labSection === "backgrounds" && activeExp === "dungeon-weather" && (
        <DungeonWeatherBg config={weatherConfig} />
      )}
      {labSection === "backgrounds" && activeExp === "warp-field" && (
        <WarpFieldBg config={warpConfig} />
      )}
      {labSection === "backgrounds" && activeExp === "particle-morph" && (
        <ParticleMorphBg config={morphConfig} morphTrigger={morphTrigger} />
      )}
      {labSection === "backgrounds" && activeExp === "hyperdrive" && (
        <HyperdriveBg config={hyperdriveConfig} />
      )}
      {labSection === "backgrounds" && activeExp === "liquid-blobs" && (
        <LiquidBlobsBg config={liquidBlobsConfig} />
      )}

      {/* Playground Top Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-zinc-200/80 bg-white/75 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/75 transition-colors">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6 lg:px-8 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300/80 bg-white/80 px-2.5 py-1.5 text-xs font-medium text-zinc-800 hover:border-zinc-400 hover:bg-zinc-50 hover:text-zinc-950 dark:border-zinc-700/80 dark:bg-zinc-900/80 dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-white transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Portfolio</span>
            </Link>

            <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800 hidden sm:block" />

            <div className="flex items-center gap-2 min-w-0">
              <FlaskConical className="w-4 h-4 text-zinc-700 dark:text-zinc-300 shrink-0 hidden sm:block" />
              <div
                role="group"
                aria-label="Playground mode"
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-300/80 bg-zinc-100/80 p-0.5 dark:border-zinc-700/80 dark:bg-zinc-900/80 overflow-x-auto whitespace-nowrap max-w-full"
              >
                <button
                  type="button"
                  onClick={() => setLabSection("backgrounds")}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                    labSection === "backgrounds"
                      ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-white"
                      : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                  }`}
                >
                  Backgrounds
                </button>
                <button
                  type="button"
                  onClick={() => setLabSection("simon")}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                    labSection === "simon"
                      ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-white"
                      : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                  }`}
                >
                  Simon Says
                </button>
                <button
                  type="button"
                  onClick={() => setLabSection("globe")}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                    labSection === "globe"
                      ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-white"
                      : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                  }`}
                >
                  Testimonial Globe
                </button>
                <button
                  type="button"
                  onClick={() => setLabSection("contact-earth")}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                    labSection === "contact-earth"
                      ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-white"
                      : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                  }`}
                >
                  Contact Earth
                </button>
                <button
                  type="button"
                  onClick={() => setLabSection("earth-moon")}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                    labSection === "earth-moon"
                      ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-white"
                      : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                  }`}
                >
                  Earth &amp; Moon
                </button>
                <button
                  type="button"
                  onClick={() => setLabSection("car-game")}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                    labSection === "car-game"
                      ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-white"
                      : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                  }`}
                >
                  3D Car Game
                </button>
                <button
                  type="button"
                  onClick={() => setLabSection("ramen-shop")}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                    labSection === "ramen-shop"
                      ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-white"
                      : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                  }`}
                >
                  Ramen Shop
                </button>
                <button
                  type="button"
                  onClick={() => setLabSection("harness-cubes")}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                    labSection === "harness-cubes"
                      ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-white"
                      : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                  }`}
                >
                  Harness Cubes
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {labSection === "backgrounds" && (
              <>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-zinc-300/80 bg-white/80 text-xs font-medium text-zinc-700 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-700/80 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                  title={isFullscreen ? "Exit fullscreen (Esc)" : "Expand fullscreen"}
                >
                  {isFullscreen ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Exit</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Expand</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowOverlay(!showOverlay)}
                  className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-zinc-300/80 bg-white/80 text-xs font-medium text-zinc-700 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-700/80 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                  title={
                    showOverlay
                      ? "Hide sample content to inspect raw background"
                      : "Show sample hero and card overlay"
                  }
                >
                  {showOverlay ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Hide Overlay</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Show Overlay</span>
                    </>
                  )}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              className="flex items-center justify-center h-8 w-8 rounded-lg border border-zinc-300/80 bg-white/80 text-zinc-700 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-700/80 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
            >
              {theme === "light" ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4 text-zinc-200" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              aria-label="Open settings"
              title="Design & Preferences"
              className="flex items-center justify-center h-8 w-8 rounded-lg border border-zinc-300/80 bg-white/80 text-zinc-700 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-700/80 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Interactive Experiences or Background Lab */}
      {labSection === "simon" ? (
        <SimonSaysExperience
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
        />
      ) : labSection === "globe" ? (
        <TestimonialGlobeExperience
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
        />
      ) : labSection === "contact-earth" ? (
        <ContactEarthExperience />
      ) : labSection === "earth-moon" ? (
        <EarthMoonExperience />
      ) : labSection === "car-game" ? (
        <CarGameExperience />
      ) : labSection === "ramen-shop" ? (
        <RamenShopExperience />
      ) : labSection === "harness-cubes" ? (
        <HarnessCubesExperience />
      ) : (
        <>
          {/* Main Readability Test Area (pointer-events-none lets 3D OrbitControls / canvas clicks pass through open areas) */}
          <main className="pointer-events-none relative z-10 flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 pt-6 pb-64 sm:pt-8">
            {showOverlay ? (
              <div className="space-y-7">
                {/* Active Experiment Tagline Banner */}
                <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-zinc-300/80 bg-white/90 px-3.5 py-1.5 text-xs text-zinc-800 backdrop-blur-sm dark:border-zinc-700/80 dark:bg-zinc-900/85 dark:text-zinc-200 shadow-xs">
                  <span className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                  <span className="font-semibold text-zinc-950 dark:text-white">
                    {currentMeta.number} · {currentMeta.name}
                  </span>
                  <span className="hidden sm:inline text-zinc-400 dark:text-zinc-600">
                    |
                  </span>
                  <span className="hidden sm:inline text-zinc-600 dark:text-zinc-400">
                    {activeExp === "warp-field"
                      ? "Move cursor to steer · Hold click on background for 6x warp"
                      : activeExp === "particle-morph"
                      ? "Drag to orbit · Scroll to zoom · Click open space to morph"
                      : activeExp === "hyperdrive"
                      ? "Click and hold open space to punch into hyperdrive"
                      : activeExp === "liquid-blobs"
                      ? "Move pointer to push ink droplets · Click open space to pulse"
                      : "Readability & Surface Contrast Test"}
                  </span>
                </div>

                {/* Sample Hero Overlay with Feathered Scrim Shield */}
                <section className="relative isolate">
                  <div
                    aria-hidden="true"
                    className="playground-hero-scrim absolute -inset-x-6 -inset-y-5 sm:-inset-x-10 sm:-inset-y-6 -z-10"
                  />
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight text-zinc-950 dark:text-white leading-[1.08]">
                        {personal.name}
                      </h1>
                      <p className="text-lg sm:text-2xl font-medium text-zinc-800 dark:text-zinc-200">
                        {personal.role}
                      </p>
                    </div>

                    <p className="max-w-2xl text-[15px] sm:text-base leading-relaxed text-zinc-900 dark:text-zinc-200">
                      {personal.summary}
                    </p>

                    <div className="pointer-events-auto inline-flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-xs sm:text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200 transition shadow-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                      >
                        <span>Primary Action</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        className="inline-flex items-center gap-2 rounded-xl border border-zinc-300/90 bg-white/90 px-5 py-2.5 text-xs sm:text-sm font-medium text-zinc-900 backdrop-blur-sm hover:bg-white dark:border-zinc-700 dark:bg-zinc-900/85 dark:text-zinc-100 dark:hover:bg-zinc-900 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                      >
                        <span>Secondary Action</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </section>

                {/* Sample Cards Row with Live Surface Mode Switcher */}
                <section className="space-y-3 pt-1">
                  <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                      Card Surface Mode
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <div
                        role="group"
                        aria-label="Card surface mode"
                        className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-zinc-300/80 bg-white/80 p-1 backdrop-blur-sm dark:border-zinc-700/80 dark:bg-zinc-900/80"
                      >
                        {(
                          [
                            { id: "solid", label: "Solid" },
                            { id: "frosted", label: "Frosted Glass" },
                            { id: "ultra-clear", label: "Ultra-Clear" },
                            { id: "transparent", label: "100% Transparent" },
                          ] as { id: CardSurfaceMode; label: string }[]
                        ).map((mode) => (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => setCardSurface(mode.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                              cardSurface === mode.id
                                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                                : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            }`}
                          >
                            {mode.label}
                          </button>
                        ))}
                      </div>

                      {cardSurface !== "solid" && (
                        <button
                          type="button"
                          onClick={() => setCardTextShield(!cardTextShield)}
                          className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                            cardTextShield
                              ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                              : "border-zinc-300/80 bg-white/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700/80 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          }`}
                          title="Feathered scrim behind card text (same as Hero)"
                        >
                          Text Shield: {cardTextShield ? "On" : "Off"}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Card 1 */}
                    <div
                      className={`pointer-events-auto relative overflow-hidden rounded-2xl border p-6 sm:p-7 flex flex-col justify-between space-y-5 transition-all duration-300 ${CARD_SURFACE_CLASSES[cardSurface]}`}
                    >
                      <div className="relative isolate space-y-3">
                        {cardSurface !== "solid" && cardTextShield && (
                          <div
                            aria-hidden="true"
                            className="playground-card-text-scrim absolute -inset-x-5 -inset-y-4 -z-10"
                          />
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950">
                            <Sparkles className="w-3 h-3" />
                            {CARD_SURFACE_LABELS[cardSurface]}
                          </span>
                          <span className="text-[11px] font-mono text-zinc-700 dark:text-zinc-300">
                            {cardSurface === "solid"
                              ? "100% opaque"
                              : cardSurface === "frosted"
                              ? "blur-md · 65%/55%"
                              : cardSurface === "ultra-clear"
                              ? "blur-xs · 32%"
                              : "0% fill · raw"}
                          </span>
                        </div>

                        <h2 className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-white">
                          {featuredProject.title}
                        </h2>
                        <p className="text-sm text-zinc-900 dark:text-zinc-100 leading-relaxed">
                          {featuredProject.description}
                        </p>
                      </div>

                      <div className="relative isolate flex flex-wrap gap-1.5 pt-3 border-t border-zinc-200/80 dark:border-zinc-700/70">
                        {featuredProject.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/85 text-zinc-900 border border-zinc-300/80 dark:bg-zinc-900/80 dark:text-zinc-100 dark:border-zinc-700"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Card 2 */}
                    <div
                      className={`pointer-events-auto relative overflow-hidden rounded-2xl border p-6 sm:p-7 flex flex-col justify-between space-y-5 transition-all duration-300 ${CARD_SURFACE_CLASSES[cardSurface]}`}
                    >
                      <div className="relative isolate space-y-3">
                        {cardSurface !== "solid" && cardTextShield && (
                          <div
                            aria-hidden="true"
                            className="playground-card-text-scrim absolute -inset-x-5 -inset-y-4 -z-10"
                          />
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider border border-zinc-400/70 bg-white/70 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-900/60 dark:text-zinc-100">
                            <Layers className="w-3 h-3" />
                            {CARD_SURFACE_LABELS[cardSurface]}
                          </span>
                          <span className="text-[11px] font-mono text-zinc-700 dark:text-zinc-300">
                            Contrast Check
                          </span>
                        </div>

                        <h2 className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-white">
                          {skillCategories[0].category} & Stack
                        </h2>
                        <p className="text-sm text-zinc-900 dark:text-zinc-100 leading-relaxed">
                          {currentMeta.description}
                        </p>
                      </div>

                      <div className="relative isolate flex flex-wrap gap-1.5 pt-3 border-t border-zinc-200/80 dark:border-zinc-700/70">
                        {skillCategories[0].skills.slice(0, 8).map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/85 text-zinc-900 border border-zinc-300/80 dark:bg-zinc-900/80 dark:text-zinc-100 dark:border-zinc-700"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            ) : (
              <div className="flex min-h-[55vh] items-center justify-center pointer-events-none">
                <div className="rounded-full border border-zinc-300/80 bg-white/80 px-4 py-2 text-xs font-medium text-zinc-700 backdrop-blur-md dark:border-zinc-700/80 dark:bg-zinc-900/80 dark:text-zinc-300 shadow-xs">
                  {activeExp === "warp-field"
                    ? "Move mouse to steer warp axis & hold click for 6x lightspeed — click Show Overlay to test readability"
                    : activeExp === "particle-morph"
                    ? "Drag to orbit · Scroll to zoom · Middle/right-drag to pan · Click to morph"
                    : activeExp === "hyperdrive"
                    ? "Click and hold anywhere to punch into hyperdrive — click Show Overlay to test readability"
                    : activeExp === "liquid-blobs"
                    ? "Move cursor near ink droplets to push them away · Click anywhere for a liquid ripple"
                    : "Inspecting pure background — click Show Overlay to test readability"}
                </div>
              </div>
            )}
          </main>

          {/* Floating Bottom Experiment Control Dock */}
          <aside
            aria-label="Background Experiment Controls"
            className={
              dockCollapsed
                ? "fixed bottom-4 right-4 z-40 max-w-[calc(100%-2rem)]"
                : "fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-4xl"
            }
          >
            <div
              className={`border border-zinc-300/90 bg-white/94 backdrop-blur-xl shadow-lg dark:border-zinc-700/90 dark:bg-zinc-900/94 ${
                dockCollapsed
                  ? "rounded-full px-2.5 py-1.5"
                  : "rounded-2xl p-3 sm:px-4 sm:py-3 space-y-2.5"
              }`}
            >
              {/* Header Row: Experiment Tabs + Presets/Actions + Collapse */}
              <div
                className={`flex flex-wrap items-center justify-between gap-2 ${
                  dockCollapsed
                    ? ""
                    : "pb-2 border-b border-zinc-200/80 dark:border-zinc-800"
                }`}
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  {BACKGROUND_EXPERIMENTS.map((exp) => {
                    const isActive = activeExp === exp.id;
                    return (
                      <button
                        key={exp.id}
                        type="button"
                        onClick={() => setActiveExp(exp.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                          isActive
                            ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                            : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                        }`}
                      >
                        <span className="font-mono text-[10px] opacity-75">
                          {exp.number}
                        </span>
                        <span>{exp.shortName}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {!dockCollapsed && activeExp === "starfield" && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mr-0.5">
                        Atmosphere:
                      </span>
                      {(
                        [
                          { id: "editorial", label: "Editorial" },
                          { id: "cosmic", label: "Cosmic Glow" },
                        ] as { id: StarAtmosphere; label: string }[]
                      ).map((atm) => (
                        <button
                          key={atm.id}
                          type="button"
                          onClick={() =>
                            setStarConfig((prev) => ({
                              ...prev,
                              atmosphere: atm.id,
                            }))
                          }
                          className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                            starConfig.atmosphere === atm.id
                              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                              : "border border-zinc-300/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          }`}
                        >
                          {atm.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {!dockCollapsed && activeExp === "parallax-depth" && (
                    <>
                      {PARALLAX_PRESETS.map((preset) => {
                        const isPresetActive =
                          parallaxConfig.count === preset.values.count &&
                          parallaxConfig.separation === preset.values.separation &&
                          parallaxConfig.drift === preset.values.drift &&
                          parallaxConfig.colorMode === preset.values.colorMode &&
                          parallaxConfig.hue === preset.values.hue;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() =>
                              setParallaxConfig((prev) => ({
                                ...preset.values,
                                animated: prev.animated,
                              }))
                            }
                            className={`px-2 py-1 rounded-md text-[11px] font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                              isPresetActive
                                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                                : "border border-zinc-300/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={randomizeParallax}
                        title="Randomize parameters (Hotkey: R)"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                      >
                        <Shuffle className="w-3 h-3" />
                        <span className="hidden sm:inline">Randomize</span>
                        <kbd className="hidden md:inline-block px-1 py-0 text-[9px] font-mono rounded bg-zinc-100 text-zinc-500 border border-zinc-300/80 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700">
                          R
                        </kbd>
                      </button>

                      <button
                        type="button"
                        onClick={() => setParallaxConfig(PARALLAX_URL_DEFAULT)}
                        title="Reset to Spectrum Max (220 / 2 / 2 / rainbow / 106)"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span className="hidden sm:inline">Reset</span>
                      </button>
                    </>
                  )}

                  {!dockCollapsed && activeExp === "dungeon-weather" && (
                    <>
                      {DUNGEON_WEATHER_PRESETS.map((preset) => {
                        const isPresetActive =
                          weatherConfig.weather === preset.values.weather &&
                          weatherConfig.density === preset.values.density &&
                          weatherConfig.speed === preset.values.speed &&
                          weatherConfig.wind === preset.values.wind &&
                          weatherConfig.colorMode === preset.values.colorMode;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() =>
                              setWeatherConfig((prev) => ({
                                ...preset.values,
                                animated: prev.animated,
                              }))
                            }
                            className={`px-2 py-1 rounded-md text-[11px] font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                              isPresetActive
                                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                                : "border border-zinc-300/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={randomizeWeather}
                        title="Randomize weather (Hotkey: R)"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                      >
                        <Shuffle className="w-3 h-3" />
                        <span className="hidden sm:inline">Randomize</span>
                        <kbd className="hidden md:inline-block px-1 py-0 text-[9px] font-mono rounded bg-zinc-100 text-zinc-500 border border-zinc-300/80 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700">
                          R
                        </kbd>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setWeatherConfig(DUNGEON_WEATHER_URL_DEFAULT)
                        }
                        title="Reset to Heavy Rain (density 2 / speed 0.7 / wind -0.45)"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span className="hidden sm:inline">Reset</span>
                      </button>
                    </>
                  )}

                  {!dockCollapsed && activeExp === "warp-field" && (
                    <>
                      {WARP_FIELD_PRESETS.map((preset) => {
                        const isPresetActive =
                          warpConfig.count === preset.values.count &&
                          warpConfig.speed === preset.values.speed &&
                          warpConfig.colorMode === preset.values.colorMode &&
                          warpConfig.hue === preset.values.hue &&
                          warpConfig.streaks === preset.values.streaks;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() =>
                              setWarpConfig((prev) => ({
                                ...preset.values,
                                animated: prev.animated,
                              }))
                            }
                            className={`px-2 py-1 rounded-md text-[11px] font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                              isPresetActive
                                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                                : "border border-zinc-300/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={randomizeWarp}
                        title="Randomize warp field (Hotkey: R)"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                      >
                        <Shuffle className="w-3 h-3" />
                        <span className="hidden sm:inline">Randomize</span>
                        <kbd className="hidden md:inline-block px-1 py-0 text-[9px] font-mono rounded bg-zinc-100 text-zinc-500 border border-zinc-300/80 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700">
                          R
                        </kbd>
                      </button>

                      <button
                        type="button"
                        onClick={() => setWarpConfig(WARP_FIELD_URL_DEFAULT)}
                        title="Reset to Cruise Rainbow (2000 / 0.3 / rainbow / 338)"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span className="hidden sm:inline">Reset</span>
                      </button>
                    </>
                  )}

                  {!dockCollapsed && activeExp === "particle-morph" && (
                    <>
                      {PARTICLE_MORPH_PRESETS.map((preset) => {
                        const isPresetActive =
                          morphConfig.count === preset.values.count &&
                          morphConfig.morphSpeed === preset.values.morphSpeed &&
                          morphConfig.autoMorph === preset.values.autoMorph &&
                          morphConfig.pointSize === preset.values.pointSize &&
                          morphConfig.colorMode === preset.values.colorMode &&
                          morphConfig.hue === preset.values.hue;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() =>
                              setMorphConfig((prev) => ({
                                ...preset.values,
                                animated: prev.animated,
                              }))
                            }
                            className={`px-2 py-1 rounded-md text-[11px] font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                              isPresetActive
                                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                                : "border border-zinc-300/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => setMorphTrigger((n) => n + 1)}
                        title="Morph to next shape (Sphere -> Cube -> Torus -> Cone)"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                      >
                        <span>Next Shape</span>
                      </button>

                      <button
                        type="button"
                        onClick={randomizeMorph}
                        title="Randomize morph parameters (Hotkey: R)"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                      >
                        <Shuffle className="w-3 h-3" />
                        <span className="hidden sm:inline">Randomize</span>
                        <kbd className="hidden md:inline-block px-1 py-0 text-[9px] font-mono rounded bg-zinc-100 text-zinc-500 border border-zinc-300/80 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700">
                          R
                        </kbd>
                      </button>

                      <button
                        type="button"
                        onClick={() => setMorphConfig(PARTICLE_MORPH_DEFAULT)}
                        title="Reset to Nebula Dual (6000 / dual 280-180)"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span className="hidden sm:inline">Reset</span>
                      </button>
                    </>
                  )}

                  {!dockCollapsed && activeExp === "hyperdrive" && (
                    <>
                      {HYPERDRIVE_PRESETS.map((preset) => {
                        const isPresetActive =
                          hyperdriveConfig.count === preset.values.count &&
                          hyperdriveConfig.cruise === preset.values.cruise &&
                          hyperdriveConfig.warpBoost === preset.values.warpBoost &&
                          hyperdriveConfig.streak === preset.values.streak &&
                          hyperdriveConfig.colorMode === preset.values.colorMode &&
                          hyperdriveConfig.hue === preset.values.hue;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() =>
                              setHyperdriveConfig((prev) => ({
                                ...preset.values,
                                animated: prev.animated,
                              }))
                            }
                            className={`px-2 py-1 rounded-md text-[11px] font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                              isPresetActive
                                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                                : "border border-zinc-300/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={randomizeHyperdrive}
                        title="Randomize hyperdrive parameters (Hotkey: R)"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                      >
                        <Shuffle className="w-3 h-3" />
                        <span className="hidden sm:inline">Randomize</span>
                        <kbd className="hidden md:inline-block px-1 py-0 text-[9px] font-mono rounded bg-zinc-100 text-zinc-500 border border-zinc-300/80 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700">
                          R
                        </kbd>
                      </button>

                      <button
                        type="button"
                        onClick={() => setHyperdriveConfig(HYPERDRIVE_DEFAULT)}
                        title="Reset to default (2500 / cruise 1 / boost 3 / streak 0.5)"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span className="hidden sm:inline">Reset</span>
                      </button>
                    </>
                  )}

                  {!dockCollapsed && activeExp === "liquid-blobs" && (
                    <>
                      {LIQUID_BLOBS_PRESETS.map((preset) => {
                        const isPresetActive =
                          liquidBlobsConfig.palette === preset.values.palette &&
                          liquidBlobsConfig.count === preset.values.count &&
                          liquidBlobsConfig.goo === preset.values.goo &&
                          liquidBlobsConfig.speed === preset.values.speed &&
                          liquidBlobsConfig.wobble === preset.values.wobble;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() =>
                              setLiquidBlobsConfig((prev) => ({
                                ...preset.values,
                                animated: prev.animated,
                              }))
                            }
                            className={`px-2 py-1 rounded-md text-[11px] font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                              isPresetActive
                                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                                : "border border-zinc-300/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={randomizeLiquidBlobs}
                        title="Randomize liquid blobs parameters (Hotkey: R)"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                      >
                        <Shuffle className="w-3 h-3" />
                        <span className="hidden sm:inline">Randomize</span>
                        <kbd className="hidden md:inline-block px-1 py-0 text-[9px] font-mono rounded bg-zinc-100 text-zinc-500 border border-zinc-300/80 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700">
                          R
                        </kbd>
                      </button>

                      <button
                        type="button"
                        onClick={() => setLiquidBlobsConfig(LIQUID_BLOBS_DEFAULT)}
                        title="Reset to Vermilion Ink default"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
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
                    className="inline-flex items-center justify-center h-7 w-7 rounded-md border border-zinc-300/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                  >
                    {dockCollapsed ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Experiment 01: Starfield Controls */}
              {!dockCollapsed && activeExp === "starfield" && (
                <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mr-1">
                      Stars:
                    </span>
                    {(
                      [
                        { id: "sparse", label: "Sparse" },
                        { id: "balanced", label: "Balanced" },
                        { id: "dense", label: "Dense" },
                      ] as { id: StarDensity; label: string }[]
                    ).map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() =>
                          setStarConfig((prev) => ({ ...prev, density: d.id }))
                        }
                        className={`px-2 py-1 rounded-md text-[11px] font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                          starConfig.density === d.id
                            ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                            : "border border-zinc-300/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mr-1">
                      Cursor FX:
                    </span>
                    {(
                      [
                        { id: "constellations", label: "Constellations" },
                        { id: "parallax", label: "Parallax Only" },
                        { id: "off", label: "Off" },
                      ] as { id: StarCursorMode; label: string }[]
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() =>
                          setStarConfig((prev) => ({ ...prev, cursorMode: m.id }))
                        }
                        className={`px-2 py-1 rounded-md text-[11px] font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                          starConfig.cursorMode === m.id
                            ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                            : "border border-zinc-300/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setStarConfig((prev) => ({
                        ...prev,
                        animated: !prev.animated,
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                  >
                    {starConfig.animated ? (
                      <>
                        <Pause className="w-3 h-3" />
                        <span>Pause Sky</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3" />
                        <span>Play Sky</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Experiment 02: Parallax Depth Exact Controls */}
              {!dockCollapsed && activeExp === "parallax-depth" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2 text-[11px]">
                  <label className="flex items-center justify-between gap-2">
                    <span className="font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                      Count{" "}
                      <span className="font-mono text-zinc-900 dark:text-zinc-100">
                        ({parallaxConfig.count})
                      </span>
                    </span>
                    <input
                      type="range"
                      min={10}
                      max={220}
                      step={1}
                      value={parallaxConfig.count}
                      onChange={(e) =>
                        setParallaxConfig((prev) => ({
                          ...prev,
                          count: Number(e.target.value),
                        }))
                      }
                      className="w-28 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-2">
                    <span className="font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                      Depth separation{" "}
                      <span className="font-mono text-zinc-900 dark:text-zinc-100">
                        ({parallaxConfig.separation.toFixed(2)})
                      </span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={2}
                      step={0.05}
                      value={parallaxConfig.separation}
                      onChange={(e) =>
                        setParallaxConfig((prev) => ({
                          ...prev,
                          separation: Number(e.target.value),
                        }))
                      }
                      className="w-28 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-2">
                    <span className="font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                      Drift{" "}
                      <span className="font-mono text-zinc-900 dark:text-zinc-100">
                        ({parallaxConfig.drift.toFixed(2)})
                      </span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={2}
                      step={0.05}
                      value={parallaxConfig.drift}
                      onChange={(e) =>
                        setParallaxConfig((prev) => ({
                          ...prev,
                          drift: Number(e.target.value),
                        }))
                      }
                      className="w-28 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                    />
                  </label>

                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-zinc-600 dark:text-zinc-400">
                      Color
                    </span>
                    <div className="flex items-center gap-1">
                      {(
                        [
                          { id: "single", label: "Single" },
                          { id: "dual", label: "Dual" },
                          { id: "rainbow", label: "Rainbow" },
                        ] as { id: ParallaxColorMode; label: string }[]
                      ).map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() =>
                            setParallaxConfig((prev) => ({
                              ...prev,
                              colorMode: mode.id,
                            }))
                          }
                          className={`px-2 py-0.5 rounded text-[11px] font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                            parallaxConfig.colorMode === mode.id
                              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                              : "border border-zinc-300/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-full border border-zinc-400/50"
                        style={{
                          backgroundColor: `hsl(${parallaxConfig.hue}, 85%, 55%)`,
                        }}
                      />
                      <span>
                        Hue{" "}
                        <span className="font-mono text-zinc-900 dark:text-zinc-100">
                          ({parallaxConfig.hue}°)
                        </span>
                      </span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      step={1}
                      value={parallaxConfig.hue}
                      onChange={(e) =>
                        setParallaxConfig((prev) => ({
                          ...prev,
                          hue: Number(e.target.value),
                        }))
                      }
                      className="w-28 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                    />
                  </label>

                  <div className="flex items-center justify-between gap-2">
                    {parallaxConfig.colorMode === "dual" ? (
                      <label className="flex items-center justify-between gap-2 flex-1">
                        <span className="inline-flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 rounded-full border border-zinc-400/50"
                            style={{
                              backgroundColor: `hsl(${parallaxConfig.hue2}, 85%, 55%)`,
                            }}
                          />
                          <span>
                            Second hue{" "}
                            <span className="font-mono text-zinc-900 dark:text-zinc-100">
                              ({parallaxConfig.hue2}°)
                            </span>
                          </span>
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={360}
                          step={1}
                          value={parallaxConfig.hue2}
                          onChange={(e) =>
                            setParallaxConfig((prev) => ({
                              ...prev,
                              hue2: Number(e.target.value),
                            }))
                          }
                          className="w-20 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                        />
                      </label>
                    ) : (
                      <span className="text-zinc-400 dark:text-zinc-500">
                        {parallaxConfig.colorMode === "rainbow"
                          ? "Full 360° rainbow"
                          : "Single hue mode"}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setParallaxConfig((prev) => ({
                          ...prev,
                          animated: !prev.animated,
                        }))
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 transition cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                    >
                      {parallaxConfig.animated ? (
                        <>
                          <Pause className="w-3 h-3" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3" />
                          <span>Play</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Experiment 03: Dungeon Weather Exact Controls */}
              {!dockCollapsed && activeExp === "dungeon-weather" && (
                <div className="space-y-2 text-[11px]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-2">
                    <label className="flex items-center justify-between gap-2">
                      <span className="font-medium text-zinc-600 dark:text-zinc-400">
                        Weather
                      </span>
                      <select
                        value={weatherConfig.weather}
                        onChange={(e) =>
                          setWeatherConfig((prev) => ({
                            ...prev,
                            weather: e.target.value as WeatherType,
                          }))
                        }
                        className="rounded-md border border-zinc-300/90 bg-white px-2 py-1 text-[11px] font-medium text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                      >
                        {WEATHER_OPTIONS.map((wOpt) => (
                          <option key={wOpt.id} value={wOpt.id}>
                            {wOpt.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="flex items-center justify-between gap-2">
                      <span className="font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                        Density{" "}
                        <span className="font-mono text-zinc-900 dark:text-zinc-100">
                          ({weatherConfig.density.toFixed(1)})
                        </span>
                      </span>
                      <input
                        type="range"
                        min={0.3}
                        max={2}
                        step={0.1}
                        value={weatherConfig.density}
                        onChange={(e) =>
                          setWeatherConfig((prev) => ({
                            ...prev,
                            density: Number(e.target.value),
                          }))
                        }
                        className="w-24 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-2">
                      <span className="font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                        Speed{" "}
                        <span className="font-mono text-zinc-900 dark:text-zinc-100">
                          ({weatherConfig.speed.toFixed(1)})
                        </span>
                      </span>
                      <input
                        type="range"
                        min={0.2}
                        max={3}
                        step={0.1}
                        value={weatherConfig.speed}
                        onChange={(e) =>
                          setWeatherConfig((prev) => ({
                            ...prev,
                            speed: Number(e.target.value),
                          }))
                        }
                        className="w-24 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-2">
                      <span className="font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                        Wind{" "}
                        <span className="font-mono text-zinc-900 dark:text-zinc-100">
                          ({weatherConfig.wind.toFixed(2)})
                        </span>
                      </span>
                      <input
                        type="range"
                        min={-1}
                        max={1}
                        step={0.05}
                        value={weatherConfig.wind}
                        onChange={(e) =>
                          setWeatherConfig((prev) => ({
                            ...prev,
                            wind: Number(e.target.value),
                          }))
                        }
                        className="w-24 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-zinc-200/70 dark:border-zinc-800/80">
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="font-medium text-zinc-600 dark:text-zinc-400 mr-1">
                        Color:
                      </span>
                      {(
                        [
                          { id: "signature", label: "Signature" },
                          { id: "single", label: "Single" },
                          { id: "dual", label: "Dual" },
                          { id: "rainbow", label: "Rainbow" },
                        ] as { id: WeatherColorMode; label: string }[]
                      ).map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() =>
                            setWeatherConfig((prev) => ({
                              ...prev,
                              colorMode: mode.id,
                            }))
                          }
                          className={`px-2 py-0.5 rounded text-[11px] font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                            weatherConfig.colorMode === mode.id
                              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                              : "border border-zinc-300/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {weatherConfig.colorMode !== "signature" && (
                        <label className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                            <span
                              aria-hidden="true"
                              className="h-2.5 w-2.5 rounded-full border border-zinc-400/50"
                              style={{
                                backgroundColor: `hsl(${weatherConfig.hue}, 85%, 55%)`,
                              }}
                            />
                            <span>
                              Hue{" "}
                              <span className="font-mono text-zinc-900 dark:text-zinc-100">
                                ({weatherConfig.hue}°)
                              </span>
                            </span>
                          </span>
                          <input
                            type="range"
                            min={0}
                            max={360}
                            step={1}
                            value={weatherConfig.hue}
                            onChange={(e) =>
                              setWeatherConfig((prev) => ({
                                ...prev,
                                hue: Number(e.target.value),
                              }))
                            }
                            className="w-24 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                          />
                        </label>
                      )}

                      {weatherConfig.colorMode === "dual" && (
                        <label className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                            <span
                              aria-hidden="true"
                              className="h-2.5 w-2.5 rounded-full border border-zinc-400/50"
                              style={{
                                backgroundColor: `hsl(${weatherConfig.hue2}, 85%, 55%)`,
                              }}
                            />
                            <span>
                              Second hue{" "}
                              <span className="font-mono text-zinc-900 dark:text-zinc-100">
                                ({weatherConfig.hue2}°)
                              </span>
                            </span>
                          </span>
                          <input
                            type="range"
                            min={0}
                            max={360}
                            step={1}
                            value={weatherConfig.hue2}
                            onChange={(e) =>
                              setWeatherConfig((prev) => ({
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
                          setWeatherConfig((prev) => ({
                            ...prev,
                            animated: !prev.animated,
                          }))
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 transition cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                      >
                        {weatherConfig.animated ? (
                          <>
                            <Pause className="w-3 h-3" />
                            <span>Pause</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3" />
                            <span>Play</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Experiment 04: Warp Field Exact Controls */}
              {!dockCollapsed && activeExp === "warp-field" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2 text-[11px]">
                  <label className="flex items-center justify-between gap-2">
                    <span className="font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                      Stars{" "}
                      <span className="font-mono text-zinc-900 dark:text-zinc-100">
                        ({warpConfig.count})
                      </span>
                    </span>
                    <input
                      type="range"
                      min={200}
                      max={2000}
                      step={50}
                      value={warpConfig.count}
                      onChange={(e) =>
                        setWarpConfig((prev) => ({
                          ...prev,
                          count: Number(e.target.value),
                        }))
                      }
                      className="w-28 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-2">
                    <span className="font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                      Warp speed{" "}
                      <span className="font-mono text-zinc-900 dark:text-zinc-100">
                        ({warpConfig.speed.toFixed(1)})
                      </span>
                    </span>
                    <input
                      type="range"
                      min={0.3}
                      max={3}
                      step={0.1}
                      value={warpConfig.speed}
                      onChange={(e) =>
                        setWarpConfig((prev) => ({
                          ...prev,
                          speed: Number(e.target.value),
                        }))
                      }
                      className="w-28 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                    />
                  </label>

                  <div className="flex items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-2 font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={warpConfig.streaks}
                        onChange={(e) =>
                          setWarpConfig((prev) => ({
                            ...prev,
                            streaks: e.target.checked,
                          }))
                        }
                        className="h-3.5 w-3.5 rounded accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                      />
                      <span>Streaks</span>
                    </label>

                    <button
                      type="button"
                      onClick={() =>
                        setWarpConfig((prev) => ({
                          ...prev,
                          animated: !prev.animated,
                        }))
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 transition cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                    >
                      {warpConfig.animated ? (
                        <>
                          <Pause className="w-3 h-3" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3" />
                          <span>Play</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-zinc-600 dark:text-zinc-400">
                      Color
                    </span>
                    <div className="flex items-center gap-1">
                      {(
                        [
                          { id: "single", label: "Single" },
                          { id: "dual", label: "Dual" },
                          { id: "rainbow", label: "Rainbow" },
                        ] as { id: WarpColorMode; label: string }[]
                      ).map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() =>
                            setWarpConfig((prev) => ({
                              ...prev,
                              colorMode: mode.id,
                            }))
                          }
                          className={`px-2 py-0.5 rounded text-[11px] font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                            warpConfig.colorMode === mode.id
                              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                              : "border border-zinc-300/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-full border border-zinc-400/50"
                        style={{
                          backgroundColor: `hsl(${warpConfig.hue}, 85%, 55%)`,
                        }}
                      />
                      <span>
                        Hue{" "}
                        <span className="font-mono text-zinc-900 dark:text-zinc-100">
                          ({warpConfig.hue}°)
                        </span>
                      </span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      step={1}
                      value={warpConfig.hue}
                      onChange={(e) =>
                        setWarpConfig((prev) => ({
                          ...prev,
                          hue: Number(e.target.value),
                        }))
                      }
                      className="w-28 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                    />
                  </label>

                  <div className="flex items-center justify-between gap-2">
                    {warpConfig.colorMode === "dual" ? (
                      <label className="flex items-center justify-between gap-2 flex-1">
                        <span className="inline-flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 rounded-full border border-zinc-400/50"
                            style={{
                              backgroundColor: `hsl(${warpConfig.hue2}, 85%, 55%)`,
                            }}
                          />
                          <span>
                            Second hue{" "}
                            <span className="font-mono text-zinc-900 dark:text-zinc-100">
                              ({warpConfig.hue2}°)
                            </span>
                          </span>
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={360}
                          step={1}
                          value={warpConfig.hue2}
                          onChange={(e) =>
                            setWarpConfig((prev) => ({
                              ...prev,
                              hue2: Number(e.target.value),
                            }))
                          }
                          className="w-24 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                        />
                      </label>
                    ) : (
                      <span className="text-zinc-400 dark:text-zinc-500">
                        {warpConfig.colorMode === "rainbow"
                          ? "Radial polar rainbow"
                          : "Single hue warp"}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Experiment 05: Particle Morph Exact Controls */}
              {!dockCollapsed && activeExp === "particle-morph" && (
                <div className="space-y-2 text-[11px]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-2">
                    <label className="flex items-center justify-between gap-2">
                      <span className="font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                        Particles{" "}
                        <span className="font-mono text-zinc-900 dark:text-zinc-100">
                          ({morphConfig.count})
                        </span>
                      </span>
                      <input
                        type="range"
                        min={1000}
                        max={12000}
                        step={500}
                        value={morphConfig.count}
                        onChange={(e) =>
                          setMorphConfig((prev) => ({
                            ...prev,
                            count: Number(e.target.value),
                          }))
                        }
                        className="w-24 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-2">
                      <span className="font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                        Morph speed{" "}
                        <span className="font-mono text-zinc-900 dark:text-zinc-100">
                          ({morphConfig.morphSpeed.toFixed(1)})
                        </span>
                      </span>
                      <input
                        type="range"
                        min={0.2}
                        max={3}
                        step={0.1}
                        value={morphConfig.morphSpeed}
                        onChange={(e) =>
                          setMorphConfig((prev) => ({
                            ...prev,
                            morphSpeed: Number(e.target.value),
                          }))
                        }
                        className="w-24 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-2">
                      <span className="font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                        Point size{" "}
                        <span className="font-mono text-zinc-900 dark:text-zinc-100">
                          ({morphConfig.pointSize.toFixed(2)})
                        </span>
                      </span>
                      <input
                        type="range"
                        min={0.02}
                        max={0.2}
                        step={0.01}
                        value={morphConfig.pointSize}
                        onChange={(e) =>
                          setMorphConfig((prev) => ({
                            ...prev,
                            pointSize: Number(e.target.value),
                          }))
                        }
                        className="w-24 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                      />
                    </label>

                    <label className="inline-flex items-center justify-between gap-2 font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer select-none">
                      <span>Auto morph</span>
                      <input
                        type="checkbox"
                        checked={morphConfig.autoMorph}
                        onChange={(e) =>
                          setMorphConfig((prev) => ({
                            ...prev,
                            autoMorph: e.target.checked,
                          }))
                        }
                        className="h-3.5 w-3.5 rounded accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-zinc-200/70 dark:border-zinc-800/80">
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="font-medium text-zinc-600 dark:text-zinc-400 mr-1">
                        Color:
                      </span>
                      {(
                        [
                          { id: "single", label: "Single" },
                          { id: "dual", label: "Dual" },
                          { id: "rainbow", label: "Rainbow" },
                        ] as { id: MorphColorMode; label: string }[]
                      ).map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() =>
                            setMorphConfig((prev) => ({
                              ...prev,
                              colorMode: mode.id,
                            }))
                          }
                          className={`px-2 py-0.5 rounded text-[11px] font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                            morphConfig.colorMode === mode.id
                              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                              : "border border-zinc-300/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <label className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 rounded-full border border-zinc-400/50"
                            style={{
                              backgroundColor: `hsl(${morphConfig.hue}, 85%, 55%)`,
                            }}
                          />
                          <span>
                            Hue{" "}
                            <span className="font-mono text-zinc-900 dark:text-zinc-100">
                              ({morphConfig.hue}°)
                            </span>
                          </span>
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={360}
                          step={1}
                          value={morphConfig.hue}
                          onChange={(e) =>
                            setMorphConfig((prev) => ({
                              ...prev,
                              hue: Number(e.target.value),
                            }))
                          }
                          className="w-24 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                        />
                      </label>

                      {morphConfig.colorMode === "dual" && (
                        <label className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                            <span
                              aria-hidden="true"
                              className="h-2.5 w-2.5 rounded-full border border-zinc-400/50"
                              style={{
                                backgroundColor: `hsl(${morphConfig.hue2}, 85%, 55%)`,
                              }}
                            />
                            <span>
                              Second hue{" "}
                              <span className="font-mono text-zinc-900 dark:text-zinc-100">
                                ({morphConfig.hue2}°)
                              </span>
                            </span>
                          </span>
                          <input
                            type="range"
                            min={0}
                            max={360}
                            step={1}
                            value={morphConfig.hue2}
                            onChange={(e) =>
                              setMorphConfig((prev) => ({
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
                          setMorphConfig((prev) => ({
                            ...prev,
                            animated: !prev.animated,
                          }))
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 transition cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                      >
                        {morphConfig.animated ? (
                          <>
                            <Pause className="w-3 h-3" />
                            <span>Pause</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3" />
                            <span>Play</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Experiment 06: Hyperdrive Exact Controls */}
              {!dockCollapsed && activeExp === "hyperdrive" && (
                <div className="space-y-2 text-[11px]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-2">
                    <label className="flex items-center justify-between gap-2">
                      <span className="font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                        Stars{" "}
                        <span className="font-mono text-zinc-900 dark:text-zinc-100">
                          ({hyperdriveConfig.count})
                        </span>
                      </span>
                      <input
                        type="range"
                        min={500}
                        max={6000}
                        step={100}
                        value={hyperdriveConfig.count}
                        onChange={(e) =>
                          setHyperdriveConfig((prev) => ({
                            ...prev,
                            count: Number(e.target.value),
                          }))
                        }
                        className="w-24 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-2">
                      <span className="font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                        Cruise speed{" "}
                        <span className="font-mono text-zinc-900 dark:text-zinc-100">
                          ({hyperdriveConfig.cruise.toFixed(1)})
                        </span>
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={3}
                        step={0.1}
                        value={hyperdriveConfig.cruise}
                        onChange={(e) =>
                          setHyperdriveConfig((prev) => ({
                            ...prev,
                            cruise: Number(e.target.value),
                          }))
                        }
                        className="w-24 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-2">
                      <span className="font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                        Warp boost{" "}
                        <span className="font-mono text-zinc-900 dark:text-zinc-100">
                          ({hyperdriveConfig.warpBoost.toFixed(1)}x)
                        </span>
                      </span>
                      <input
                        type="range"
                        min={1}
                        max={6}
                        step={0.5}
                        value={hyperdriveConfig.warpBoost}
                        onChange={(e) =>
                          setHyperdriveConfig((prev) => ({
                            ...prev,
                            warpBoost: Number(e.target.value),
                          }))
                        }
                        className="w-24 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-2">
                      <span className="font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                        Streak{" "}
                        <span className="font-mono text-zinc-900 dark:text-zinc-100">
                          ({hyperdriveConfig.streak.toFixed(2)})
                        </span>
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={hyperdriveConfig.streak}
                        onChange={(e) =>
                          setHyperdriveConfig((prev) => ({
                            ...prev,
                            streak: Number(e.target.value),
                          }))
                        }
                        className="w-24 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-zinc-200/70 dark:border-zinc-800/80">
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="font-medium text-zinc-600 dark:text-zinc-400 mr-1">
                        Color:
                      </span>
                      {(
                        [
                          { id: "single", label: "Single" },
                          { id: "dual", label: "Dual" },
                          { id: "rainbow", label: "Rainbow" },
                        ] as { id: HyperdriveColorMode; label: string }[]
                      ).map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() =>
                            setHyperdriveConfig((prev) => ({
                              ...prev,
                              colorMode: mode.id,
                            }))
                          }
                          className={`px-2 py-0.5 rounded text-[11px] font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                            hyperdriveConfig.colorMode === mode.id
                              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                              : "border border-zinc-300/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <label className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 rounded-full border border-zinc-400/50"
                            style={{
                              backgroundColor: `hsl(${hyperdriveConfig.hue}, 85%, 55%)`,
                            }}
                          />
                          <span>
                            Hue{" "}
                            <span className="font-mono text-zinc-900 dark:text-zinc-100">
                              ({hyperdriveConfig.hue}°)
                            </span>
                          </span>
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={360}
                          step={1}
                          value={hyperdriveConfig.hue}
                          onChange={(e) =>
                            setHyperdriveConfig((prev) => ({
                              ...prev,
                              hue: Number(e.target.value),
                            }))
                          }
                          className="w-24 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                        />
                      </label>

                      {hyperdriveConfig.colorMode === "dual" && (
                        <label className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                            <span
                              aria-hidden="true"
                              className="h-2.5 w-2.5 rounded-full border border-zinc-400/50"
                              style={{
                                backgroundColor: `hsl(${hyperdriveConfig.hue2}, 85%, 55%)`,
                              }}
                            />
                            <span>
                              Second hue{" "}
                              <span className="font-mono text-zinc-900 dark:text-zinc-100">
                                ({hyperdriveConfig.hue2}°)
                              </span>
                            </span>
                          </span>
                          <input
                            type="range"
                            min={0}
                            max={360}
                            step={1}
                            value={hyperdriveConfig.hue2}
                            onChange={(e) =>
                              setHyperdriveConfig((prev) => ({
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
                          setHyperdriveConfig((prev) => ({
                            ...prev,
                            animated: !prev.animated,
                          }))
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 transition cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                      >
                        {hyperdriveConfig.animated ? (
                          <>
                            <Pause className="w-3 h-3" />
                            <span>Pause</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3" />
                            <span>Play</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Experiment 07: Liquid Ink Metaballs Controls */}
              {!dockCollapsed && activeExp === "liquid-blobs" && (
                <div className="pt-2.5 mt-2.5 border-t border-zinc-200/80 dark:border-zinc-800/80 space-y-2.5 text-[11px]">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 justify-between">
                    <label className="flex items-center gap-2 shrink-0">
                      <span className="font-medium text-zinc-600 dark:text-zinc-400">
                        Blobs{" "}
                        <span className="font-mono text-zinc-900 dark:text-zinc-100">
                          ({liquidBlobsConfig.count})
                        </span>
                      </span>
                      <input
                        type="range"
                        min={6}
                        max={18}
                        step={1}
                        value={liquidBlobsConfig.count}
                        onChange={(e) =>
                          setLiquidBlobsConfig((prev) => ({
                            ...prev,
                            count: Number(e.target.value),
                          }))
                        }
                        className="w-20 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center gap-2 shrink-0">
                      <span className="font-medium text-zinc-600 dark:text-zinc-400">
                        Gooey{" "}
                        <span className="font-mono text-zinc-900 dark:text-zinc-100">
                          ({liquidBlobsConfig.goo.toFixed(2)})
                        </span>
                      </span>
                      <input
                        type="range"
                        min={0.01}
                        max={0.18}
                        step={0.005}
                        value={liquidBlobsConfig.goo}
                        onChange={(e) =>
                          setLiquidBlobsConfig((prev) => ({
                            ...prev,
                            goo: Number(e.target.value),
                          }))
                        }
                        className="w-20 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center gap-2 shrink-0">
                      <span className="font-medium text-zinc-600 dark:text-zinc-400">
                        Drift{" "}
                        <span className="font-mono text-zinc-900 dark:text-zinc-100">
                          ({liquidBlobsConfig.speed.toFixed(1)}x)
                        </span>
                      </span>
                      <input
                        type="range"
                        min={0.2}
                        max={2.4}
                        step={0.1}
                        value={liquidBlobsConfig.speed}
                        onChange={(e) =>
                          setLiquidBlobsConfig((prev) => ({
                            ...prev,
                            speed: Number(e.target.value),
                          }))
                        }
                        className="w-20 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center gap-2 shrink-0">
                      <span className="font-medium text-zinc-600 dark:text-zinc-400">
                        Wobble{" "}
                        <span className="font-mono text-zinc-900 dark:text-zinc-100">
                          ({liquidBlobsConfig.wobble.toFixed(2)})
                        </span>
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={liquidBlobsConfig.wobble}
                        onChange={(e) =>
                          setLiquidBlobsConfig((prev) => ({
                            ...prev,
                            wobble: Number(e.target.value),
                          }))
                        }
                        className="w-20 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                      />
                    </label>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {(Object.keys(LIQUID_PALETTES) as LiquidPaletteId[]).map(
                        (paletteId) => {
                          const pal = LIQUID_PALETTES[paletteId];
                          const active = liquidBlobsConfig.palette === paletteId;
                          return (
                            <button
                              key={paletteId}
                              type="button"
                              onClick={() =>
                                setLiquidBlobsConfig((prev) => ({
                                  ...prev,
                                  palette: paletteId,
                                }))
                              }
                              className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                                active
                                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                                  : "border border-zinc-300/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                              }`}
                            >
                              <span
                                className="h-2.5 w-2.5 rounded-full border border-black/20"
                                style={{ backgroundColor: pal.bgHex }}
                              />
                              <span>{pal.label}</span>
                            </button>
                          );
                        }
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setLiquidBlobsConfig((prev) => ({
                            ...prev,
                            animated: !prev.animated,
                          }))
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-300/80 text-[11px] font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 transition cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                      >
                        {liquidBlobsConfig.animated ? (
                          <>
                            <Pause className="w-3 h-3" />
                            <span>Pause</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3" />
                            <span>Play</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </>
      )}
    </div>
  );
}
