export interface StageFrame {
  ndcCenterX: number;
  ndcCenterY: number;
  ndcHalfW: number;
  ndcHalfH: number;
}

export interface EmpireStageSnapshot {
  /** -1 = Hero, 0..6 = Journey chapters 01..07, 7 = Final CTA */
  stage: number;
  /** Clamped chapter index (0..6) for Journey UI indicators */
  activeJourneyIndex: number;
  /** Whether the persistent WebGL canvas is uncovered & on desktop (>=1024px) */
  canvasVisible: boolean;
  /** Normalized page scroll ratio (0..1) */
  scrollRatio: number;
  /** Mobile/tablet hero stage vertical center in NDC [-1, 1], or null */
  heroStageNdcY: number | null;
  /** Target screen-space framing derived from the active drag/stage container */
  stageFrame: StageFrame;
  /** Increments when the canvas re-enters from opaque sections or forces a snap */
  snapCounter: number;
}

const DEFAULT_HERO_FRAME: StageFrame = {
  ndcCenterX: 0.4,
  ndcCenterY: 0,
  ndcHalfW: 0.48,
  ndcHalfH: 0.72,
};

const DEFAULT_CTA_FRAME: StageFrame = {
  ndcCenterX: 0,
  ndcCenterY: -0.04,
  ndcHalfW: 0.86,
  ndcHalfH: 0.76,
};

let snapshot: EmpireStageSnapshot = {
  stage: -1,
  activeJourneyIndex: 0,
  canvasVisible: false,
  scrollRatio: 0,
  heroStageNdcY: null,
  stageFrame: DEFAULT_HERO_FRAME,
  snapCounter: 0,
};

type Listener = (snap: EmpireStageSnapshot) => void;
const listeners = new Set<Listener>();

interface CachedDom {
  heroEl: HTMLElement | null;
  journeyEl: HTMLElement | null;
  ctaEl: HTMLElement | null;
  heroStageEl: HTMLElement | null;
  heroDragEl: HTMLElement | null;
  journeyDragEl: HTMLElement | null;
  cards: HTMLElement[];
}

const dom: CachedDom = {
  heroEl: null,
  journeyEl: null,
  ctaEl: null,
  heroStageEl: null,
  heroDragEl: null,
  journeyDragEl: null,
  cards: [],
};

function ensureDomCache() {
  if (typeof document === 'undefined') return;
  if (!dom.heroEl || !dom.heroEl.isConnected) {
    dom.heroEl = document.getElementById('hero');
    dom.heroStageEl = document.querySelector<HTMLElement>('[data-hero-stage]');
    dom.heroDragEl = dom.heroEl?.querySelector<HTMLElement>('[data-empire-drag-zone]') ?? null;
  }
  if (!dom.ctaEl || !dom.ctaEl.isConnected) {
    dom.ctaEl = document.getElementById('final-cta');
  }
  if (!dom.journeyEl || !dom.journeyEl.isConnected || dom.cards.length === 0) {
    dom.journeyEl = document.getElementById('journey');
    dom.journeyDragEl = dom.journeyEl?.querySelector<HTMLElement>('[data-empire-drag-zone]') ?? null;
    dom.cards = dom.journeyEl
      ? Array.from(dom.journeyEl.querySelectorAll<HTMLElement>('[data-journey-chapter]'))
      : [];
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function rectToStageFrame(
  r: DOMRect,
  vw: number,
  vh: number,
  options?: { stickyRestTop?: number; clampEntering?: boolean; bottomReservePx?: number },
): StageFrame {
  const safeTopBound = 84;
  const safeBottomBound = vh - 20;

  let top = r.top;
  let bottom = r.bottom;
  const boxHeight = Math.max(180, r.height);

  if (options?.clampEntering) {
    const restTop = options.stickyRestTop ?? Math.max(safeTopBound, vh * 0.5 - boxHeight * 0.5);
    // While scrolling into #journey from the hero, anchor the 3D stage at its resting viewport band
    // so Stage 01 never spawns half-clipped at the bottom edge; once exiting (#journey bottom scrolls up),
    // follow the drag zone upward naturally so it clears the drag badge and Services Explorer.
    if (top > restTop) {
      top = restTop;
      bottom = top + boxHeight;
    }
  }

  const clampedTop = Math.max(safeTopBound, top);
  const rawClampedBottom = Math.min(safeBottomBound, bottom);
  const reserve = options?.bottomReservePx ?? 0;
  const clampedBottom =
    reserve > 0 && rawClampedBottom - clampedTop > reserve + 140
      ? rawClampedBottom - reserve
      : rawClampedBottom;
  const visibleHeight = clampedBottom > clampedTop + 80 ? clampedBottom - clampedTop : Math.min(boxHeight, safeBottomBound - safeTopBound);
  const cy = clampedBottom > clampedTop + 80 ? (clampedTop + clampedBottom) * 0.5 : (top + bottom) * 0.5;
  const cx = r.left + r.width * 0.5;

  return {
    ndcCenterX: clamp((cx / Math.max(1, vw)) * 2 - 1, -0.85, 0.85),
    ndcCenterY: clamp(1 - (2 * cy) / Math.max(1, vh), -0.65, 0.65),
    ndcHalfW: clamp(r.width / Math.max(1, vw), 0.22, 0.96),
    ndcHalfH: clamp(visibleHeight / Math.max(1, vh), 0.34, 0.92),
  };
}

export function getEmpireStageSnapshot(): EmpireStageSnapshot {
  return snapshot;
}

let lastCalcTime = -1;

export function recalculateEmpireStage(options?: { forceSnap?: boolean }): EmpireStageSnapshot {
  if (typeof window === 'undefined') return snapshot;
  const now = typeof performance !== 'undefined' ? performance.now() : 0;
  if (!options?.forceSnap && lastCalcTime >= 0 && now - lastCalcTime < 8) {
    return snapshot;
  }
  lastCalcTime = now;
  ensureDomCache();

  const vw = window.innerWidth;
  const vh = Math.max(1, window.innerHeight);
  const isDesktop = vw >= 1024;
  const scrollY = window.scrollY;
  const docMax = Math.max(1, document.documentElement.scrollHeight - vh);
  const scrollRatio = clamp(scrollY / docMax, 0, 1);

  const heroRect = dom.heroEl?.getBoundingClientRect() ?? null;
  const journeyRect = dom.journeyEl?.getBoundingClientRect() ?? null;
  const ctaRect = dom.ctaEl?.getBoundingClientRect() ?? null;

  const heroVisible = Boolean(heroRect && heroRect.height > 0 && heroRect.bottom > 0 && heroRect.top < vh);
  const journeyVisible = Boolean(journeyRect && journeyRect.height > 0 && journeyRect.bottom > 0 && journeyRect.top < vh);
  // Pre-warm slightly before #final-cta enters below the opaque FAQ section so Stage 7 is snapped before reveal
  const ctaPrewarm = Boolean(ctaRect && ctaRect.height > 0 && ctaRect.top < vh + 64 && ctaRect.bottom > 0);
  const ctaVisible = Boolean(ctaRect && ctaRect.height > 0 && ctaRect.top < vh && ctaRect.bottom > 0);

  const nextCanvasVisible = !document.hidden && isDesktop && (heroVisible || journeyVisible || ctaPrewarm);

  // Midpoint-symmetric chapter selection: switching happens at exact midpoints between adjacent chapters
  let closestIdx = 0;
  if (dom.cards.length > 0) {
    const focalY = 76 + (vh - 76) * 0.43;
    let bestDist = Infinity;
    for (let i = 0; i < dom.cards.length; i++) {
      const cr = dom.cards[i].getBoundingClientRect();
      if (cr.height === 0) continue;
      const mid = (cr.top + cr.bottom) * 0.5;
      const dist = Math.abs(mid - focalY);
      if (dist < bestDist) {
        bestDist = dist;
        closestIdx = i;
      }
    }
  }

  let nextStage = -1;
  let nextJourneyIndex = 0;

  if (ctaPrewarm && (!journeyVisible || (ctaRect && ctaRect.top < vh * 0.65))) {
    nextStage = 7;
    nextJourneyIndex = Math.max(0, dom.cards.length - 1);
  } else if (journeyVisible && (!heroVisible || !heroRect || heroRect.bottom <= vh * 0.45)) {
    nextStage = closestIdx;
    nextJourneyIndex = closestIdx;
  } else if (heroVisible) {
    nextStage = -1;
    nextJourneyIndex = 0;
  } else if (journeyRect && journeyRect.bottom <= 0) {
    // Inside opaque middle sections (#services-explorer .. #enquiry)
    nextJourneyIndex = Math.max(0, dom.cards.length - 1);
    nextStage = ctaVisible ? 7 : nextJourneyIndex;
  } else {
    nextStage = -1;
    nextJourneyIndex = 0;
  }

  let nextFrame: StageFrame = DEFAULT_CTA_FRAME;
  if (isDesktop) {
    if (nextStage === -1) {
      const dr = dom.heroDragEl?.getBoundingClientRect();
      nextFrame =
        dr && dr.width > 40 && dr.height > 40
          ? rectToStageFrame(dr, vw, vh)
          : DEFAULT_HERO_FRAME;
    } else if (nextStage >= 0 && nextStage <= 6) {
      const dr = dom.journeyDragEl?.getBoundingClientRect();
      if (dr && dr.width > 40 && dr.height > 40) {
        const restTop = Math.max(84, vh * 0.5 - dr.height * 0.5);
        nextFrame = rectToStageFrame(dr, vw, vh, {
          stickyRestTop: restTop,
          clampEntering: true,
          bottomReservePx: 56,
        });
      } else {
        nextFrame = DEFAULT_HERO_FRAME;
      }
    } else {
      nextFrame = DEFAULT_CTA_FRAME;
    }
  }

  let heroStageNdcY: number | null = null;
  if (nextStage === -1 && !isDesktop) {
    if (dom.heroStageEl) {
      const sr = dom.heroStageEl.getBoundingClientRect();
      const centerY = (sr.top + sr.bottom) * 0.5;
      heroStageNdcY = clamp(1 - (2 * centerY) / vh, -0.56, 0.14);
    } else {
      heroStageNdcY = -0.38;
    }
  }

  const becameVisibleFromHidden = !snapshot.canvasVisible && nextCanvasVisible;
  const jumpedAcrossMiddle =
    (snapshot.stage <= 6 && nextStage === 7) || (snapshot.stage === 7 && nextStage <= 6);
  const snapCounter =
    options?.forceSnap || becameVisibleFromHidden || jumpedAcrossMiddle
      ? snapshot.snapCounter + 1
      : snapshot.snapCounter;

  const changed =
    snapshot.stage !== nextStage ||
    snapshot.activeJourneyIndex !== nextJourneyIndex ||
    snapshot.canvasVisible !== nextCanvasVisible ||
    snapshot.snapCounter !== snapCounter ||
    Math.abs(snapshot.scrollRatio - scrollRatio) > 0.0005 ||
    Math.abs(snapshot.stageFrame.ndcCenterX - nextFrame.ndcCenterX) > 0.002 ||
    Math.abs(snapshot.stageFrame.ndcCenterY - nextFrame.ndcCenterY) > 0.002 ||
    Math.abs(snapshot.stageFrame.ndcHalfW - nextFrame.ndcHalfW) > 0.002 ||
    Math.abs(snapshot.stageFrame.ndcHalfH - nextFrame.ndcHalfH) > 0.002;

  snapshot = {
    stage: nextStage,
    activeJourneyIndex: nextJourneyIndex,
    canvasVisible: nextCanvasVisible,
    scrollRatio,
    heroStageNdcY,
    stageFrame: nextFrame,
    snapCounter,
  };

  if (changed) {
    listeners.forEach((cb) => cb(snapshot));
  }
  return snapshot;
}

export function subscribeEmpireStage(cb: Listener): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

let globalWatchersBound = false;
let rafScheduled = 0;

function scheduleRecalc() {
  if (rafScheduled) return;
  rafScheduled = requestAnimationFrame(() => {
    rafScheduled = 0;
    recalculateEmpireStage();
  });
}

export function ensureEmpireStageWatchers(): void {
  if (typeof window === 'undefined' || globalWatchersBound) return;
  globalWatchersBound = true;

  recalculateEmpireStage({ forceSnap: true });

  window.addEventListener('scroll', scheduleRecalc, { passive: true });
  window.addEventListener('resize', scheduleRecalc, { passive: true });
  window.addEventListener('hashchange', () => {
    requestAnimationFrame(() => recalculateEmpireStage({ forceSnap: true }));
  });
  window.addEventListener('load', () => recalculateEmpireStage({ forceSnap: true }));
  document.addEventListener('astro:hydrate', () => {
    requestAnimationFrame(() => recalculateEmpireStage());
  }, true);
  document.addEventListener('visibilitychange', () => recalculateEmpireStage());

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(scheduleRecalc);
    ro.observe(document.body);
  }

  if (document.fonts) {
    document.fonts.ready.then(() => {
      recalculateEmpireStage();
    }).catch(() => {});
    document.fonts.addEventListener?.('loadingdone', scheduleRecalc);
  }
}
