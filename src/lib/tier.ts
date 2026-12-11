// Capability-based adaptive rendering tier (DESIGN.md §3).
// Tier is decided by device capability + observed performance — never width alone.

export type Tier = 'ULTRA' | 'HIGH' | 'MEDIUM' | 'LOW' | 'FALLBACK';

export interface TierConfig {
  tier: Tier;
  dpr: number;
  sphereSegments: [number, number];
  pointsCount: number;
  arcs: number;
  enableFloat: boolean;
  enableSparkles: boolean;
  frameloop: 'always' | 'demand';
  posterOnly: boolean;
}

const configs: Record<Tier, TierConfig> = {
  ULTRA: { tier: 'ULTRA', dpr: 1.5, sphereSegments: [64, 64], pointsCount: 900, arcs: 7, enableFloat: true, enableSparkles: true, frameloop: 'always', posterOnly: false },
  HIGH: { tier: 'HIGH', dpr: 1.25, sphereSegments: [48, 48], pointsCount: 550, arcs: 5, enableFloat: true, enableSparkles: false, frameloop: 'always', posterOnly: false },
  MEDIUM: { tier: 'MEDIUM', dpr: 1, sphereSegments: [32, 32], pointsCount: 280, arcs: 3, enableFloat: false, enableSparkles: false, frameloop: 'demand', posterOnly: false },
  LOW: { tier: 'LOW', dpr: 1, sphereSegments: [24, 24], pointsCount: 0, arcs: 2, enableFloat: false, enableSparkles: false, frameloop: 'demand', posterOnly: false },
  FALLBACK: { tier: 'FALLBACK', dpr: 1, sphereSegments: [16, 16], pointsCount: 0, arcs: 0, enableFloat: false, enableSparkles: false, frameloop: 'demand', posterOnly: true },
};

export function tierConfig(tier: Tier): TierConfig {
  return configs[tier];
}

export function detectTier(): Tier {
  if (typeof window === 'undefined') return 'FALLBACK';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return 'FALLBACK';

  const nav = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string }; deviceMemory?: number };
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
