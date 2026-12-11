import { useSyncExternalStore } from 'react';

export type ThemeId =
  | 'royal-gold'
  | 'emerald-elite'
  | 'sapphire-blue'
  | 'royal-crimson'
  | 'obsidian-silver'
  | 'royal-purple';

/**
 * Invariant physical material & neutral studio lighting baseline (Royal Gold).
 * Keeps architectural glass, cotton paper, anodized hardware, and Earth textures realistic
 * across every theme without artificial monochrome tinting.
 */
export const PHYSICAL_BASELINE = {
  // Architectural structures & metals
  towerBase: '#132B4C',
  towerMid: '#1B3D68',
  towerDeep: '#0A172B',
  lobbyPodium: '#0F2540',
  lobbyBandGlow: '#FFE6B3',
  lobbyBandEmissive: '#D9AE66',
  terraceGlass: '#5A8AC2',
  penthouse: '#122B4B',
  obsidian: '#08111E',
  ivory: '#F7F5EF',
  mullionPrimary: '#8D7247',
  mullionSecondary: '#6D86A8',
  mullionHoriz: '#162C4A',
  hardwareDark: '#152B48',
  hardwareWell: '#091322',
  hardwareKeys: '#101F34',
  hardwareTrackpad: '#1B365A',
  hardwareCamera: '#10243E',
  calcBody: '#13263E',
  calcBezel: '#07111D',
  calcSolar: '#1A120D',
  calcKeys: '#1D3656',
  shieldBody: '#1B4378',
  shieldBodyEmissive: '#0F294D',
  shieldInlay: '#0F2747',
  ribbonNavy: '#153258',
  sealGold: '#E8CA8C',
  sealGoldCrest: '#F0D496',
  sealGoldDeep: '#9B7A43',
  // Neutral white/daylight studio key lighting & environment softboxes
  ambientLight: '#B8D2F0',
  ambientIntensity: 0.44,
  keyLight: '#FFF2D6',
  keyIntensity: 1.95,
  spotLight: '#FFF6E2',
  spotIntensity: 1.15,
  envBg: '#050D1A',
  envKey: '#FFF3DA',
  envOverhead: '#E4EEFF',
  envEdgeWhite: '#DCEBFF',
  envHorizonFill: '#2B568E',
} as const;

/** Selective 3D theme accents applied only to rings, trims, shield details, platform highlights & rim lighting. */
export interface SceneAccentTokens {
  ringPrimary: string;
  ringSecondary: string;
  accentBright: string;
  accentDeep: string;
  shieldRim: string;
  shieldCheck: string;
  rimLight: string;
  rimIntensity: number;
  bounceLight: string;
  bounceIntensity: number;
  sweepLight: string;
  sweepIntensity: number;
  envRim: string;
  envBounce: string;
  particleColor: string;
  particleLightMode: boolean;
  pulseColor: string;
  haloPrimary: string;
  haloSecondary: string;
}

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  subtitle: string;
  isLight: boolean;
  themeColor: string;
  swatches: [string, string, string];
  scene: SceneAccentTokens;
}

export const THEME_STORAGE_KEY = 'gtc-theme';
export const THEME_EVENT = 'gtc-theme-change';
export const DEFAULT_THEME_ID: ThemeId = 'royal-gold';

export const THEMES: Record<ThemeId, ThemeDefinition> = {
  'royal-gold': {
    id: 'royal-gold',
    name: 'Royal Gold',
    subtitle: 'Midnight & Champagne',
    isLight: false,
    themeColor: '#07111F',
    swatches: ['#07111F', '#C9A66B', '#E8CA8C'],
    scene: {
      ringPrimary: '#C9A66B',
      ringSecondary: '#73A8E8',
      accentBright: '#E8CA8C',
      accentDeep: '#9B7A43',
      shieldRim: '#C9A66B',
      shieldCheck: '#E8CA8C',
      rimLight: '#5492E8',
      rimIntensity: 1.15,
      bounceLight: '#C9A66B',
      bounceIntensity: 0.62,
      sweepLight: '#FFE4AC',
      sweepIntensity: 1.4,
      envRim: '#5B97E8',
      envBounce: '#DFB671',
      particleColor: '#E8CA8C',
      particleLightMode: false,
      pulseColor: '#FFF6DE',
      haloPrimary: '#4B88DC',
      haloSecondary: '#C9A66B',
    },
  },

  'emerald-elite': {
    id: 'emerald-elite',
    name: 'Emerald Elite',
    subtitle: 'Obsidian & Jade',
    isLight: false,
    themeColor: '#041510',
    swatches: ['#041510', '#2DD498', '#6EE7B7'],
    scene: {
      ringPrimary: '#2DD498',
      ringSecondary: '#5EA897',
      accentBright: '#6EE7B7',
      accentDeep: '#0D9466',
      shieldRim: '#2DD498',
      shieldCheck: '#6EE7B7',
      rimLight: '#10B981',
      rimIntensity: 1.05,
      bounceLight: '#2DD498',
      bounceIntensity: 0.52,
      sweepLight: '#A7F3D0',
      sweepIntensity: 1.25,
      envRim: '#10B981',
      envBounce: '#34D399',
      particleColor: '#6EE7B7',
      particleLightMode: false,
      pulseColor: '#E6FFF5',
      haloPrimary: '#10B981',
      haloSecondary: '#6EE7B7',
    },
  },

  'sapphire-blue': {
    id: 'sapphire-blue',
    name: 'Sapphire Blue',
    subtitle: 'Abyssal & Cobalt',
    isLight: false,
    themeColor: '#050E20',
    swatches: ['#050E20', '#5EA2FF', '#93C5FD'],
    scene: {
      ringPrimary: '#5EA2FF',
      ringSecondary: '#7DD3FC',
      accentBright: '#93C5FD',
      accentDeep: '#2563EB',
      shieldRim: '#5EA2FF',
      shieldCheck: '#93C5FD',
      rimLight: '#3B82F6',
      rimIntensity: 1.08,
      bounceLight: '#60A5FA',
      bounceIntensity: 0.54,
      sweepLight: '#BAE6FD',
      sweepIntensity: 1.28,
      envRim: '#3B82F6',
      envBounce: '#60A5FA',
      particleColor: '#93C5FD',
      particleLightMode: false,
      pulseColor: '#EFF6FF',
      haloPrimary: '#38BDF8',
      haloSecondary: '#60A5FA',
    },
  },

  'royal-crimson': {
    id: 'royal-crimson',
    name: 'Royal Crimson',
    subtitle: 'Garnet & Ruby',
    isLight: false,
    themeColor: '#160509',
    swatches: ['#160509', '#F87171', '#FDA4AF'],
    scene: {
      ringPrimary: '#F43F5E',
      ringSecondary: '#FB7185',
      accentBright: '#FDA4AF',
      accentDeep: '#9F1239',
      shieldRim: '#F43F5E',
      shieldCheck: '#FDA4AF',
      rimLight: '#E11D48',
      rimIntensity: 1.08,
      bounceLight: '#F43F5E',
      bounceIntensity: 0.54,
      sweepLight: '#FECDD3',
      sweepIntensity: 1.28,
      envRim: '#E11D48',
      envBounce: '#FB7185',
      particleColor: '#FDA4AF',
      particleLightMode: false,
      pulseColor: '#FFF1F2',
      haloPrimary: '#E11D48',
      haloSecondary: '#FDA4AF',
    },
  },

  'obsidian-silver': {
    id: 'obsidian-silver',
    name: 'Obsidian Silver',
    subtitle: 'Stealth & Sterling',
    isLight: false,
    themeColor: '#090A0D',
    swatches: ['#090A0D', '#C4CBD6', '#E5E9F0'],
    scene: {
      ringPrimary: '#C4CBD6',
      ringSecondary: '#8B95A5',
      accentBright: '#E5E9F0',
      accentDeep: '#6B7280',
      shieldRim: '#C4CBD6',
      shieldCheck: '#F3F4F6',
      rimLight: '#9CA3AF',
      rimIntensity: 1.0,
      bounceLight: '#D1D5DB',
      bounceIntensity: 0.5,
      sweepLight: '#F3F4F6',
      sweepIntensity: 1.2,
      envRim: '#9CA3AF',
      envBounce: '#D1D5DB',
      particleColor: '#E5E9F0',
      particleLightMode: false,
      pulseColor: '#FFFFFF',
      haloPrimary: '#9CA3AF',
      haloSecondary: '#E5E7EB',
    },
  },

  'royal-purple': {
    id: 'royal-purple',
    name: 'Royal Purple',
    subtitle: 'Imperial & Amethyst',
    isLight: false,
    themeColor: '#0E071B',
    swatches: ['#0E071B', '#B784FA', '#D8B4FE'],
    scene: {
      ringPrimary: '#B784FA',
      ringSecondary: '#8B74B8',
      accentBright: '#D8B4FE',
      accentDeep: '#7C3AED',
      shieldRim: '#B784FA',
      shieldCheck: '#E9D5FF',
      rimLight: '#9333EA',
      rimIntensity: 1.08,
      bounceLight: '#C084FC',
      bounceIntensity: 0.54,
      sweepLight: '#E9D5FF',
      sweepIntensity: 1.25,
      envRim: '#9333EA',
      envBounce: '#C084FC',
      particleColor: '#D8B4FE',
      particleLightMode: false,
      pulseColor: '#FAF5FF',
      haloPrimary: '#A855F7',
      haloSecondary: '#D8B4FE',
    },
  },
};

export const THEME_LIST: ThemeDefinition[] = [
  THEMES['royal-gold'],
  THEMES['emerald-elite'],
  THEMES['sapphire-blue'],
  THEMES['royal-crimson'],
  THEMES['obsidian-silver'],
  THEMES['royal-purple'],
];

export function isValidThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(THEMES, value);
}

export function getActiveThemeId(): ThemeId {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme');
    if (isValidThemeId(attr)) return attr;
  }
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (isValidThemeId(saved)) return saved;
    } catch {
      // Ignore storage access errors in restricted modes
    }
  }
  return DEFAULT_THEME_ID;
}

export function getActiveTheme(): ThemeDefinition {
  return THEMES[getActiveThemeId()];
}

let transitionTimer: number | undefined;

export function applyTheme(id: ThemeId, options: { animate?: boolean; persist?: boolean } = {}): void {
  if (typeof document === 'undefined' || !isValidThemeId(id)) return;
  const { animate = true, persist = true } = options;
  const root = document.documentElement;
  const theme = THEMES[id];

  if (animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('theme-transitioning');
    if (transitionTimer !== undefined) window.clearTimeout(transitionTimer);
    transitionTimer = window.setTimeout(() => {
      root.classList.remove('theme-transitioning');
      transitionTimer = undefined;
    }, 380);
  }

  root.setAttribute('data-theme', id);
  root.style.colorScheme = theme.isLight ? 'light' : 'dark';

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme.themeColor);

  if (persist) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, id);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { themeId: id } }));
}

function subscribeTheme(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onTheme = () => callback();
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_STORAGE_KEY && isValidThemeId(e.newValue)) {
      applyTheme(e.newValue, { animate: true, persist: false });
      callback();
    }
  };
  window.addEventListener(THEME_EVENT, onTheme);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(THEME_EVENT, onTheme);
    window.removeEventListener('storage', onStorage);
  };
}

export function useTheme(): ThemeDefinition {
  const id = useSyncExternalStore(subscribeTheme, getActiveThemeId, () => DEFAULT_THEME_ID);
  return THEMES[id];
}
