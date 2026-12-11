// Capability-based adaptive rendering tier (DESIGN.md §3).
// Tier is decided by device capability + observed performance — never width alone.

export type Tier = 'ULTRA' | 'HIGH' | 'MEDIUM' | 'LOW' | 'FALLBACK';

export interface TierConfig {
  tier: Tier;
  dpr: number;
  sphereSegments: [number, number];
  textureRes: 'hd' | 'sd';
  pointsCount: number;
  arcs: number;
  enableFloat: boolean;
  enableSparkles: boolean;
  enableArtifacts: boolean;
  enableEnv: boolean;
  frameloop: 'always' | 'demand';
  posterOnly: boolean;
  reducedMotion?: boolean;
}

const configs: Record<Tier, TierConfig> = {
  ULTRA: {
    tier: 'ULTRA',
    dpr: 1.75,
    sphereSegments: [72, 72],
    textureRes: 'hd',
    pointsCount: 220,
    arcs: 7,
    enableFloat: true,
    enableSparkles: true,
    enableArtifacts: true,
    enableEnv: true,
    frameloop: 'always',
    posterOnly: false,
  },
  HIGH: {
    tier: 'HIGH',
    dpr: 1.5,
    sphereSegments: [56, 56],
    textureRes: 'hd',
    pointsCount: 160,
    arcs: 6,
    enableFloat: true,
    enableSparkles: true,
    enableArtifacts: true,
    enableEnv: true,
    frameloop: 'always',
    posterOnly: false,
  },
  MEDIUM: {
    tier: 'MEDIUM',
    dpr: 1.25,
    sphereSegments: [40, 40],
    textureRes: 'sd',
    pointsCount: 90,
    arcs: 4,
    enableFloat: true,
    enableSparkles: false,
    enableArtifacts: true,
    enableEnv: true,
    frameloop: 'always',
    posterOnly: false,
  },
  LOW: {
    tier: 'LOW',
    dpr: 1,
    sphereSegments: [32, 32],
    textureRes: 'sd',
    pointsCount: 0,
    arcs: 3,
    enableFloat: false,
    enableSparkles: false,
    enableArtifacts: false,
    enableEnv: false,
    frameloop: 'demand',
    posterOnly: false,
  },
  FALLBACK: {
    tier: 'FALLBACK',
    dpr: 1,
    sphereSegments: [16, 16],
    textureRes: 'sd',
    pointsCount: 0,
    arcs: 0,
    enableFloat: false,
    enableSparkles: false,
    enableArtifacts: false,
    enableEnv: false,
    frameloop: 'demand',
    posterOnly: true,
  },
};

export function tierConfig(tier: Tier, reducedMotion = false): TierConfig {
  const base = configs[tier];
  if (!reducedMotion || tier === 'FALLBACK') return base;
  // Soften motion intensity without freezing WebGL animation or scroll transitions on desktop OS settings.
  return {
    ...base,
    enableFloat: base.enableFloat,
    enableSparkles: base.enableSparkles,
    reducedMotion: true,
  };
}

export function isReducedMotionPreferred(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function detectTier(): Tier {
  if (typeof window === 'undefined') return 'FALLBACK';

  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
    deviceMemory?: number;
  };
  if (nav.connection?.saveData) return 'FALLBACK';
  if (nav.connection?.effectiveType === '2g' || nav.connection?.effectiveType === 'slow-2g') return 'FALLBACK';

  // WebGL availability probe
  let webglOk = false;
  try {
    const canvas = document.createElement('canvas');
    webglOk = !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    webglOk = false;
  }
  if (!webglOk) return 'FALLBACK';

  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 8;
  const isTouchOnly = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  const smallScreen = Math.min(window.innerWidth, window.innerHeight) < 500;

  if (memory <= 2 || cores <= 2) return 'LOW';
  if (isTouchOnly && smallScreen) return 'MEDIUM';
  if (memory <= 4 || cores <= 4) return 'HIGH';
  if (cores >= 8 && memory >= 8) return 'ULTRA';
  return 'HIGH';
}
