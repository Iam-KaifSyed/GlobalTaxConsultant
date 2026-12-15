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
  // Architectural structures & physical metals (realistic dark slate, anodized graphite, cotton paper & satin brass)
  towerBase: '#111A26',
  towerMid: '#1A283A',
  towerDeep: '#0A0E14',
  lobbyPodium: '#121923',
  lobbyBandGlow: '#FFF0D4',
  lobbyBandEmissive: '#D6A85C',
  terraceGlass: '#7EA2C4',
  penthouse: '#161E29',
  obsidian: '#090B0F',
  ivory: '#F6F3EC',
  mullionPrimary: '#9E8963',
  mullionSecondary: '#76818E',
  mullionHoriz: '#252D38',
  hardwareDark: '#1C1F26',
  hardwareWell: '#0D0F14',
  hardwareKeys: '#14171D',
  hardwareTrackpad: '#232730',
  hardwareCamera: '#111419',
  calcBody: '#1E2229',
  calcBezel: '#0D1015',
  calcSolar: '#1A1412',
  calcKeys: '#2A2F38',
  shieldBody: '#181F2B',
  shieldBodyEmissive: '#0D121B',
  shieldInlay: '#111620',
  ribbonNavy: '#1B2A3E',
  sealGold: '#D8B774',
  sealGoldCrest: '#E8CC8E',
  sealGoldDeep: '#8E6F3A',
  // Neutral daylight softbox key lighting & balanced architectural studio environment
  ambientLight: '#C8D6E6',
  ambientIntensity: 0.38,
  keyLight: '#FFF6E8',
  keyIntensity: 2.2,
  spotLight: '#FFF9EE',
  spotIntensity: 1.25,
  envBg: '#07090D',
  envKey: '#FFF6E5',
  envOverhead: '#EBF2FA',
  envEdgeWhite: '#F2F6FC',
  envHorizonFill: '#3A4C63',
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
    subtitle: 'Obsidian & Champagne Brass',
    isLight: false,
    themeColor: '#080D16',
    swatches: ['#080D16', '#C6A15B', '#E3C586'],
    scene: {
      ringPrimary: '#C6A15B',
      ringSecondary: '#7B93B2',
      accentBright: '#E3C586',
      accentDeep: '#8E6F3A',
      shieldRim: '#C6A15B',
      shieldCheck: '#E3C586',
      rimLight: '#7BA4D4',
      rimIntensity: 0.95,
      bounceLight: '#C6A15B',
      bounceIntensity: 0.48,
      sweepLight: '#FFF0D4',
      sweepIntensity: 1.15,
      envRim: '#7DA2CC',
      envBounce: '#D1AC68',
      particleColor: '#E3C586',
      particleLightMode: false,
      pulseColor: '#FAF3E3',
      haloPrimary: '#6E91BC',
      haloSecondary: '#C6A15B',
    },
  },

  'emerald-elite': {
    id: 'emerald-elite',
    name: 'Emerald Elite',
    subtitle: 'Deep Forest & Jade',
    isLight: false,
    themeColor: '#07120E',
    swatches: ['#07120E', '#3B9C76', '#7BC4A4'],
    scene: {
      ringPrimary: '#3B9C76',
      ringSecondary: '#6F9387',
      accentBright: '#7BC4A4',
      accentDeep: '#1E694C',
      shieldRim: '#3B9C76',
      shieldCheck: '#7BC4A4',
      rimLight: '#3B8A6B',
      rimIntensity: 0.9,
      bounceLight: '#499F7D',
      bounceIntensity: 0.44,
      sweepLight: '#D5EFE2',
      sweepIntensity: 1.05,
      envRim: '#3D876A',
      envBounce: '#529C7F',
      particleColor: '#7BC4A4',
      particleLightMode: false,
      pulseColor: '#ECF7F1',
      haloPrimary: '#3B8A6B',
      haloSecondary: '#7BC4A4',
    },
  },

  'sapphire-blue': {
    id: 'sapphire-blue',
    name: 'Sapphire Blue',
    subtitle: 'Atlantic Slate & Cobalt',
    isLight: false,
    themeColor: '#08101C',
    swatches: ['#08101C', '#4D88C8', '#8CB7E8'],
    scene: {
      ringPrimary: '#4D88C8',
      ringSecondary: '#7D99B8',
      accentBright: '#8CB7E8',
      accentDeep: '#2C5C94',
      shieldRim: '#4D88C8',
      shieldCheck: '#8CB7E8',
      rimLight: '#4D84C2',
      rimIntensity: 0.95,
      bounceLight: '#5C90C7',
      bounceIntensity: 0.45,
      sweepLight: '#DCEBFA',
      sweepIntensity: 1.08,
      envRim: '#4E82BC',
      envBounce: '#6A98C9',
      particleColor: '#8CB7E8',
      particleLightMode: false,
      pulseColor: '#EEF5FC',
      haloPrimary: '#4E84BF',
      haloSecondary: '#8CB7E8',
    },
  },

  'royal-crimson': {
    id: 'royal-crimson',
    name: 'Royal Crimson',
    subtitle: 'Bordeaux & Rose Bronze',
    isLight: false,
    themeColor: '#13080B',
    swatches: ['#13080B', '#D26B78', '#E3949E'],
    scene: {
      ringPrimary: '#C96673',
      ringSecondary: '#9B757B',
      accentBright: '#E3949E',
      accentDeep: '#8A2D3C',
      shieldRim: '#C96673',
      shieldCheck: '#E3949E',
      rimLight: '#B85462',
      rimIntensity: 0.92,
      bounceLight: '#C96673',
      bounceIntensity: 0.45,
      sweepLight: '#F7DFE2',
      sweepIntensity: 1.05,
      envRim: '#B55563',
      envBounce: '#CC7883',
      particleColor: '#E3949E',
      particleLightMode: false,
      pulseColor: '#FAF0F1',
      haloPrimary: '#B55563',
      haloSecondary: '#E3949E',
    },
  },

  'obsidian-silver': {
    id: 'obsidian-silver',
    name: 'Obsidian Silver',
    subtitle: 'Carbon & Brushed Titanium',
    isLight: false,
    themeColor: '#0A0B0E',
    swatches: ['#0A0B0E', '#B4BCC8', '#DDE2EA'],
    scene: {
      ringPrimary: '#B4BCC8',
      ringSecondary: '#7E8796',
      accentBright: '#DDE2EA',
      accentDeep: '#5C6472',
      shieldRim: '#B4BCC8',
      shieldCheck: '#EAEEF4',
      rimLight: '#8E97A6',
      rimIntensity: 0.9,
      bounceLight: '#B8C0CC',
      bounceIntensity: 0.44,
      sweepLight: '#F1F4F8',
      sweepIntensity: 1.05,
      envRim: '#8D96A5',
      envBounce: '#B8C0CC',
      particleColor: '#DDE2EA',
      particleLightMode: false,
      pulseColor: '#F8FAFC',
      haloPrimary: '#8E97A6',
      haloSecondary: '#DDE2EA',
    },
  },

  'royal-purple': {
    id: 'royal-purple',
    name: 'Royal Purple',
    subtitle: 'Aubergine & Pewter Plum',
    isLight: false,
    themeColor: '#0D0916',
    swatches: ['#0D0916', '#9878C8', '#C4ADE8'],
    scene: {
      ringPrimary: '#9878C8',
      ringSecondary: '#817499',
      accentBright: '#C4ADE8',
      accentDeep: '#5F4194',
      shieldRim: '#9878C8',
      shieldCheck: '#D7C7F2',
      rimLight: '#8867BA',
      rimIntensity: 0.92,
      bounceLight: '#A487CF',
      bounceIntensity: 0.45,
      sweepLight: '#EAE2F7',
      sweepIntensity: 1.05,
      envRim: '#8465B5',
      envBounce: '#A487CF',
      particleColor: '#C4ADE8',
      particleLightMode: false,
      pulseColor: '#F5F1FC',
      haloPrimary: '#8C6CC0',
      haloSecondary: '#C4ADE8',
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
