export type BackgroundExperimentId =
  | "starfield"
  | "parallax-depth"
  | "dungeon-weather"
  | "warp-field"
  | "particle-morph"
  | "hyperdrive"
  | "liquid-blobs";

export type StarDensity = "sparse" | "balanced" | "dense";
export type StarCursorMode = "constellations" | "parallax" | "off";
export type StarAtmosphere = "editorial" | "cosmic";

export interface StarfieldConfig {
  density: StarDensity;
  cursorMode: StarCursorMode;
  atmosphere: StarAtmosphere;
  animated: boolean;
}

export type ParallaxColorMode = "single" | "dual" | "rainbow";

export interface ParallaxDepthConfig {
  count: number;
  separation: number;
  drift: number;
  colorMode: ParallaxColorMode;
  hue: number;
  hue2: number;
  animated: boolean;
}

export const PARALLAX_URL_DEFAULT: ParallaxDepthConfig = {
  count: 220,
  separation: 2,
  drift: 2,
  colorMode: "rainbow",
  hue: 106,
  hue2: 290,
  animated: true,
};

export interface ParallaxPreset {
  id: string;
  label: string;
  values: Omit<ParallaxDepthConfig, "animated">;
}

export const PARALLAX_PRESETS: ParallaxPreset[] = [
  {
    id: "url-default",
    label: "Spectrum Max",
    values: {
      count: 220,
      separation: 2,
      drift: 2,
      colorMode: "rainbow",
      hue: 106,
      hue2: 290,
    },
  },
  {
    id: "deep-blue",
    label: "Deep Blue",
    values: {
      count: 60,
      separation: 1,
      drift: 1,
      colorMode: "single",
      hue: 210,
      hue2: 290,
    },
  },
  {
    id: "mythic-spectrum",
    label: "Mythic Spectrum",
    values: {
      count: 120,
      separation: 1.4,
      drift: 1.2,
      colorMode: "rainbow",
      hue: 200,
      hue2: 300,
    },
  },
  {
    id: "ember-dual",
    label: "Ember Dual",
    values: {
      count: 80,
      separation: 0.8,
      drift: 0.7,
      colorMode: "dual",
      hue: 30,
      hue2: 320,
    },
  },
];

export type WeatherType =
  | "rain"
  | "snow"
  | "sandstorm"
  | "volcanic_ash"
  | "void_particles"
  | "crystal_shimmer"
  | "plague_spores"
  | "underwater_bubbles"
  | "fireflies"
  | "falling_leaves";

export type WeatherColorMode = "signature" | "single" | "dual" | "rainbow";

export interface DungeonWeatherConfig {
  weather: WeatherType;
  density: number;
  speed: number;
  wind: number;
  colorMode: WeatherColorMode;
  hue: number;
  hue2: number;
  animated: boolean;
}

export const DUNGEON_WEATHER_URL_DEFAULT: DungeonWeatherConfig = {
  weather: "rain",
  density: 2,
  speed: 0.7,
  wind: -0.45,
  colorMode: "signature",
  hue: 210,
  hue2: 280,
  animated: true,
};

export interface WeatherPreset {
  id: string;
  label: string;
  values: Omit<DungeonWeatherConfig, "animated">;
}

export const DUNGEON_WEATHER_PRESETS: WeatherPreset[] = [
  {
    id: "heavy-rain",
    label: "Heavy Rain",
    values: {
      weather: "rain",
      density: 2,
      speed: 0.7,
      wind: -0.45,
      colorMode: "signature",
      hue: 210,
      hue2: 280,
    },
  },
  {
    id: "storm-front",
    label: "Storm Front",
    values: {
      weather: "rain",
      density: 1.4,
      speed: 1.3,
      wind: -0.4,
      colorMode: "signature",
      hue: 210,
      hue2: 280,
    },
  },
  {
    id: "void-drift",
    label: "Void Drift",
    values: {
      weather: "void_particles",
      density: 1,
      speed: 0.8,
      wind: 0,
      colorMode: "dual",
      hue: 275,
      hue2: 200,
    },
  },
  {
    id: "ember-fall",
    label: "Ember Fall",
    values: {
      weather: "volcanic_ash",
      density: 1.2,
      speed: 1,
      wind: 0.2,
      colorMode: "signature",
      hue: 18,
      hue2: 40,
    },
  },
];

export const WEATHER_OPTIONS: { id: WeatherType; label: string }[] = [
  { id: "rain", label: "Rain" },
  { id: "snow", label: "Snow" },
  { id: "sandstorm", label: "Sandstorm" },
  { id: "volcanic_ash", label: "Volcanic Ash" },
  { id: "void_particles", label: "Void Particles" },
  { id: "crystal_shimmer", label: "Crystal Shimmer" },
  { id: "plague_spores", label: "Plague Spores" },
  { id: "underwater_bubbles", label: "Underwater Bubbles" },
  { id: "fireflies", label: "Fireflies" },
  { id: "falling_leaves", label: "Falling Leaves" },
];

export type WarpColorMode = "single" | "dual" | "rainbow";

export interface WarpFieldConfig {
  count: number;
  speed: number;
  hue: number;
  hue2: number;
  colorMode: WarpColorMode;
  streaks: boolean;
  animated: boolean;
}

export const WARP_FIELD_URL_DEFAULT: WarpFieldConfig = {
  count: 2000,
  speed: 0.3,
  hue: 338,
  hue2: 300,
  colorMode: "rainbow",
  streaks: true,
  animated: true,
};

export interface WarpPreset {
  id: string;
  label: string;
  values: Omit<WarpFieldConfig, "animated">;
}

export const WARP_FIELD_PRESETS: WarpPreset[] = [
  {
    id: "cruise-rainbow",
    label: "Cruise Rainbow",
    values: {
      count: 2000,
      speed: 0.3,
      hue: 338,
      hue2: 300,
      colorMode: "rainbow",
      streaks: true,
    },
  },
  {
    id: "hyperspace",
    label: "Hyperspace",
    values: {
      count: 1200,
      speed: 1.6,
      hue: 210,
      hue2: 300,
      colorMode: "single",
      streaks: true,
    },
  },
  {
    id: "aurora-warp",
    label: "Aurora Warp",
    values: {
      count: 1000,
      speed: 1.2,
      hue: 210,
      hue2: 300,
      colorMode: "rainbow",
      streaks: true,
    },
  },
  {
    id: "red-alert",
    label: "Red Alert",
    values: {
      count: 1000,
      speed: 2.2,
      hue: 0,
      hue2: 300,
      colorMode: "single",
      streaks: true,
    },
  },
];

export type MorphColorMode = "single" | "dual" | "rainbow";

export interface ParticleMorphConfig {
  count: number;
  morphSpeed: number;
  autoMorph: boolean;
  pointSize: number;
  colorMode: MorphColorMode;
  hue: number;
  hue2: number;
  animated: boolean;
}

export const PARTICLE_MORPH_DEFAULT: ParticleMorphConfig = {
  count: 6000,
  morphSpeed: 1,
  autoMorph: true,
  pointSize: 0.06,
  colorMode: "dual",
  hue: 280,
  hue2: 180,
  animated: true,
};

export interface ParticleMorphPreset {
  id: string;
  label: string;
  values: Omit<ParticleMorphConfig, "animated">;
}

export const PARTICLE_MORPH_PRESETS: ParticleMorphPreset[] = [
  {
    id: "nebula-dual",
    label: "Nebula Dual",
    values: {
      count: 6000,
      morphSpeed: 1,
      autoMorph: true,
      pointSize: 0.06,
      colorMode: "dual",
      hue: 280,
      hue2: 180,
    },
  },
  {
    id: "prism-rainbow",
    label: "Prism Rainbow",
    values: {
      count: 9000,
      morphSpeed: 1.6,
      autoMorph: true,
      pointSize: 0.05,
      colorMode: "rainbow",
      hue: 200,
      hue2: 60,
    },
  },
  {
    id: "dense-click-sculpt",
    label: "Dense Click Sculpt",
    values: {
      count: 12000,
      morphSpeed: 0.6,
      autoMorph: false,
      pointSize: 0.04,
      colorMode: "single",
      hue: 200,
      hue2: 200,
    },
  },
];

export type HyperdriveColorMode = "single" | "dual" | "rainbow";

export interface HyperdriveConfig {
  count: number;
  cruise: number;
  warpBoost: number;
  streak: number;
  colorMode: HyperdriveColorMode;
  hue: number;
  hue2: number;
  animated: boolean;
}

export const HYPERDRIVE_DEFAULT: HyperdriveConfig = {
  count: 2500,
  cruise: 1,
  warpBoost: 3,
  streak: 0.5,
  colorMode: "single",
  hue: 210,
  hue2: 45,
  animated: true,
};

export interface HyperdrivePreset {
  id: string;
  label: string;
  values: Omit<HyperdriveConfig, "animated">;
}

export const HYPERDRIVE_PRESETS: HyperdrivePreset[] = [
  {
    id: "cruise",
    label: "Cruise",
    values: {
      count: 2500,
      cruise: 0.8,
      warpBoost: 3,
      streak: 0.35,
      colorMode: "single",
      hue: 210,
      hue2: 45,
    },
  },
  {
    id: "jump-to-lightspeed",
    label: "Jump to Lightspeed",
    values: {
      count: 4000,
      cruise: 1.4,
      warpBoost: 6,
      streak: 0.9,
      colorMode: "dual",
      hue: 210,
      hue2: 45,
    },
  },
  {
    id: "rainbow-warp",
    label: "Rainbow Warp",
    values: {
      count: 5000,
      cruise: 1,
      warpBoost: 5,
      streak: 0.7,
      colorMode: "rainbow",
      hue: 200,
      hue2: 45,
    },
  },
];

export interface BackgroundExperimentMeta {
  id: BackgroundExperimentId;
  number: string;
  name: string;
  shortName: string;
  description: string;
}

export const BACKGROUND_EXPERIMENTS: BackgroundExperimentMeta[] = [
  {
    id: "starfield",
    number: "01",
    name: "Celestial Starfield & Constellation Sky",
    shortName: "Starfield",
    description:
      "Multi-depth twinkling starfield with 3D mouse parallax, dynamic cursor constellation links, and dual-mode celestial styling.",
  },
  {
    id: "parallax-depth",
    number: "02",
    name: "Parallax Depth Motes",
    shortName: "Parallax Depth",
    description:
      "Three depth layers of glowing bokeh motes floating upward with sine sway and depth-separated pointer parallax.",
  },
  {
    id: "dungeon-weather",
    number: "03",
    name: "Dungeon Weather Loops",
    shortName: "Dungeon Weather",
    description:
      "Ten procedural ambient weather systems with pooled particles, wind tilt, and smooth life-cycle fade envelopes.",
  },
  {
    id: "warp-field",
    number: "04",
    name: "3D Warp Field",
    shortName: "Warp Field",
    description:
      "3D hyperspace starfield streaming from a cursor-steered vanishing axis; hold click on open space to jump to 6x lightspeed.",
  },
  {
    id: "particle-morph",
    number: "05",
    name: "3D Particle Morph",
    shortName: "Particle Morph",
    description:
      "WebGL point cloud morphing between sphere, cube, torus, and cone with ACESFilmic Bloom, OrbitControls, and click-to-morph.",
  },
  {
    id: "hyperdrive",
    number: "06",
    name: "Hyperdrive 3D",
    shortName: "Hyperdrive",
    description:
      "Real 3D cylindrical starfield you fly through with ACESFilmic Bloom; click and hold to punch into hyperdrive and widen FOV.",
  },
  {
    id: "liquid-blobs",
    number: "07",
    name: "Liquid Ink Metaballs",
    shortName: "Liquid Blobs",
    description:
      "Bold editorial SDF metaballs inspired by Patrick Heng — smooth gooey merging, organic edge wobble, cursor repulsion, and click ripples.",
  },
];

export type LiquidPaletteId =
  | "vermilion-ink"
  | "editorial-light"
  | "obsidian-dark"
  | "cobalt-pop";

export interface LiquidPaletteSpec {
  id: LiquidPaletteId;
  label: string;
  bgHex: string;
  blobHex: string;
}

export const LIQUID_PALETTES: Record<LiquidPaletteId, LiquidPaletteSpec> = {
  "vermilion-ink": {
    id: "vermilion-ink",
    label: "Vermilion Ink",
    bgHex: "#f43509",
    blobHex: "#101012",
  },
  "editorial-light": {
    id: "editorial-light",
    label: "Editorial Light",
    bgHex: "#f6f3ec",
    blobHex: "#141418",
  },
  "obsidian-dark": {
    id: "obsidian-dark",
    label: "Obsidian Dark",
    bgHex: "#0b0c10",
    blobHex: "#f43509",
  },
  "cobalt-pop": {
    id: "cobalt-pop",
    label: "Cobalt Pop",
    bgHex: "#1d4ed8",
    blobHex: "#0a0b10",
  },
};

export interface LiquidBlobsConfig {
  palette: LiquidPaletteId;
  count: number;
  goo: number;
  speed: number;
  wobble: number;
  animated: boolean;
}

export const LIQUID_BLOBS_DEFAULT: LiquidBlobsConfig = {
  palette: "vermilion-ink",
  count: 14,
  goo: 0.085,
  speed: 1.0,
  wobble: 0.45,
  animated: true,
};

export interface LiquidBlobsPreset {
  id: string;
  label: string;
  values: Omit<LiquidBlobsConfig, "animated">;
}

export const LIQUID_BLOBS_PRESETS: LiquidBlobsPreset[] = [
  {
    id: "vermilion-ink",
    label: "Vermilion Ink",
    values: {
      palette: "vermilion-ink",
      count: 14,
      goo: 0.085,
      speed: 1.0,
      wobble: 0.45,
    },
  },
  {
    id: "editorial-light",
    label: "Editorial Light",
    values: {
      palette: "editorial-light",
      count: 12,
      goo: 0.075,
      speed: 0.8,
      wobble: 0.35,
    },
  },
  {
    id: "obsidian-dark",
    label: "Obsidian Dark",
    values: {
      palette: "obsidian-dark",
      count: 15,
      goo: 0.1,
      speed: 1.15,
      wobble: 0.55,
    },
  },
  {
    id: "cobalt-pop",
    label: "Cobalt Pop",
    values: {
      palette: "cobalt-pop",
      count: 16,
      goo: 0.11,
      speed: 1.25,
      wobble: 0.6,
    },
  },
];
