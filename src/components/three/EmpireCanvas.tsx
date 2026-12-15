import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { detectTier, isReducedMotionPreferred, tierConfig, type Tier } from '../../lib/tier';
import type { EmpireSceneState } from './BusinessEmpireScene';
import { EmpirePosterFallback } from './PosterFallback';

class SceneErrorBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

const LazySceneCanvas = lazy(async () => {
  const [{ Canvas }, THREE, sceneMod] = await Promise.all([
    import('@react-three/fiber'),
    import('three'),
    import('./BusinessEmpireScene'),
  ]);
  const BusinessEmpireScene = sceneMod.default;

  return {
    default: function EmpireWebGLCanvas({
      config,
      stateRef,
      invalidateRef,
      active,
      onReady,
      onContextLost,
      onSoftwareRenderer,
    }: {
      config: ReturnType<typeof tierConfig>;
      stateRef: React.MutableRefObject<EmpireSceneState>;
      invalidateRef: React.MutableRefObject<(() => void) | null>;
      active: boolean;
      onReady: () => void;
      onContextLost: () => void;
      onSoftwareRenderer: () => void;
    }) {
      return (
        <Canvas
          dpr={[1, config.dpr]}
          camera={{ position: [0, 1.35, 9.2], fov: 38 }}
          gl={{ antialias: config.antialias, alpha: true, powerPreference: 'high-performance' }}
          frameloop={active ? config.frameloop : 'never'}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          onCreated={({ gl, invalidate }) => {
            invalidateRef.current = invalidate;
            const ctx = gl.getContext();
            if (!ctx || ctx.isContextLost()) {
              onContextLost();
              return;
            }
            try {
              const dbg = ctx.getExtension('WEBGL_debug_renderer_info');
              if (dbg) {
                const rendererStr = String(ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
                if (/swiftshader|llvmpipe|software|basic render driver/i.test(rendererStr)) {
                  onSoftwareRenderer();
                }
              }
            } catch {
              // Ignore restricted WebGL debug extension queries
            }
            gl.setClearColor(0x000000, 0);
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.15;
            gl.domElement.addEventListener(
              'webglcontextlost',
              (e) => {
                e.preventDefault();
                onContextLost();
              },
              false,
            );
          }}
        >
          <Suspense fallback={null}>
            <BusinessEmpireScene config={config} stateRef={stateRef} onReady={onReady} />
          </Suspense>
        </Canvas>
      );
    },
  };
});

/**
 * Single persistent WebGL canvas spanning Hero -> 7-Chapter Business Journey -> Final CTA.
 * Automatically pauses rendering when covered by opaque middle sections or hidden tab.
 */
export default function EmpireCanvas() {
  const [tier, setTier] = useState<Tier>('FALLBACK');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [renderActive, setRenderActive] = useState(true);

  const stateRef = useRef<EmpireSceneState>({
    stage: -1,
    scrollRatio: 0,
    pointerX: 0,
    pointerY: 0,
    dragYaw: 0,
    dragPitch: 0,
    dragVelX: 0,
    dragVelY: 0,
    isDragging: false,
    heroStageNdcY: null,
  });
  const invalidateRef = useRef<(() => void) | null>(null);

  const fpsRef = useRef<{ frames: number; last: number; downgraded: boolean }>({
    frames: 0,
    last: 0,
    downgraded: false,
  });

  useEffect(() => {
    const rm = isReducedMotionPreferred();
    setReducedMotion(rm);

    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    if (nav.connection?.saveData) return;
    if (nav.connection?.effectiveType === '2g' || nav.connection?.effectiveType === 'slow-2g') return;
    if (!window.WebGLRenderingContext) return;
    if (!window.matchMedia('(min-width: 1024px)').matches) return;

    // Progressive WebGL loading: render instant poster first; detect tier & hydrate 3D scene on interaction or idle
    let cancelled = false;
    let timerId: number | undefined;
    let idleId: number | undefined;
    let loaded = false;

    const triggerLoad = () => {
      if (cancelled || loaded) return;
      loaded = true;
      cleanupListeners();
      const detected = detectTier();
      setTier(detected);
      if (detected !== 'FALLBACK') {
        setShouldLoad(true);
      }
    };

    const onInteract = () => triggerLoad();
    const interactionEvents: (keyof WindowEventMap)[] = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'scroll', 'keydown'];

    const cleanupListeners = () => {
      interactionEvents.forEach((ev) => window.removeEventListener(ev, onInteract));
      window.removeEventListener('load', scheduleAuto);
      if (timerId !== undefined) window.clearTimeout(timerId);
      const w = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (idleId !== undefined && w.cancelIdleCallback) w.cancelIdleCallback(idleId);
    };

    const scheduleAuto = () => {
      if (cancelled || loaded) return;
      timerId = window.setTimeout(() => {
        if (cancelled || loaded) return;
        const w = window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number };
        if (w.requestIdleCallback) {
          idleId = w.requestIdleCallback(triggerLoad, { timeout: 1000 });
        } else {
          triggerLoad();
        }
      }, 5500);
    };

    interactionEvents.forEach((ev) => window.addEventListener(ev, onInteract, { passive: true, once: true }));

    if (document.readyState === 'complete') {
      scheduleAuto();
    } else {
      window.addEventListener('load', scheduleAuto, { once: true });
    }

    return () => {
      cancelled = true;
      cleanupListeners();
    };
  }, []);

  useEffect(() => {
    if (tier === 'FALLBACK') setCanvasReady(false);
  }, [tier]);

  // Track mouse-drag 360 turnaround & subtle pointer parallax across Hero, Journey & Final CTA
  useEffect(() => {
    let activePointerId: number | null = null;
    let lastX = 0;
    let lastY = 0;
    let lastTime = 0;
    let prevUserSelect = '';
    let prevCursor = '';

    const endDrag = () => {
      if (activePointerId === null) return;
      activePointerId = null;
      stateRef.current.isDragging = false;
      document.body.style.userSelect = prevUserSelect;
      document.body.style.cursor = prevCursor;
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (window.innerWidth < 1024) return;
      const target = e.target;
      if (!(target instanceof Element)) return;
      if (target.closest('a, button, input, select, textarea, label, summary, [role="button"], [role="tab"], [role="menuitem"], [data-no-3d-drag]')) {
        return;
      }

      const inDragZone = Boolean(target.closest('[data-empire-drag-zone]'));
      const inSceneSection = Boolean(target.closest('#hero, #journey, #final-cta'));
      const isTextElement = Boolean(target.closest('h1, h2, h3, h4, p, li, ul, ol, form'));
      if (!inDragZone && (!inSceneSection || isTextElement)) return;

      activePointerId = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      lastTime = performance.now();
      stateRef.current.isDragging = true;
      stateRef.current.dragVelX = 0;
      stateRef.current.dragVelY = 0;
      prevUserSelect = document.body.style.userSelect;
      prevCursor = document.body.style.cursor;
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'grabbing';
      invalidateRef.current?.();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      stateRef.current.pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      stateRef.current.pointerY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;

      if (activePointerId !== e.pointerId) return;
      const now = performance.now();
      const dt = Math.max(0.008, (now - lastTime) / 1000);
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      lastTime = now;

      const dYaw = dx * 0.0095;
      const dPitch = dy * 0.0065;
      stateRef.current.dragYaw += dYaw;
      stateRef.current.dragPitch = Math.max(-0.65, Math.min(0.72, stateRef.current.dragPitch + dPitch));
      stateRef.current.dragVelX = Math.max(-8, Math.min(8, dYaw / dt));
      stateRef.current.dragVelY = Math.max(-4, Math.min(4, dPitch / dt));
      invalidateRef.current?.();
    };

    const onDblClick = (e: MouseEvent) => {
      if (window.innerWidth < 1024) return;
      const target = e.target;
      if (!(target instanceof Element)) return;
      if (!target.closest('[data-empire-drag-zone]')) return;
      stateRef.current.dragYaw = 0;
      stateRef.current.dragPitch = 0;
      stateRef.current.dragVelX = 0;
      stateRef.current.dragVelY = 0;
      invalidateRef.current?.();
    };

    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    window.addEventListener('blur', endDrag);
    window.addEventListener('dblclick', onDblClick);
    return () => {
      endDrag();
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
      window.removeEventListener('blur', endDrag);
      window.removeEventListener('dblclick', onDblClick);
    };
  }, []);

  // Track active stage (-1 hero, 0..6 journey chapters, 7 final CTA) & canvas visibility
  useEffect(() => {
    let raf = 0;
    const heroEl = document.getElementById('hero');
    const ctaEl = document.getElementById('final-cta');
    const heroStageEl = document.querySelector<HTMLElement>('[data-hero-stage]');
    let journeyEl = document.getElementById('journey');
    let cards: HTMLElement[] = journeyEl
      ? Array.from(journeyEl.querySelectorAll<HTMLElement>('[data-journey-chapter]'))
      : [];

    const refreshJourneyCache = () => {
      if (!journeyEl || cards.length === 0) {
        journeyEl = document.getElementById('journey');
        cards = journeyEl
          ? Array.from(journeyEl.querySelectorAll<HTMLElement>('[data-journey-chapter]'))
          : [];
      }
    };

    const updateStage = () => {
      raf = 0;
      refreshJourneyCache();
      const prevStage = stateRef.current.stage;
      const scrollY = window.scrollY;
      const docMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      stateRef.current.scrollRatio = Math.min(1, Math.max(0, scrollY / docMax));

      const vh = window.innerHeight;

      const isVisible = (el: HTMLElement | null) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        if (r.height === 0 && r.width === 0) return false;
        return r.bottom > -120 && r.top < vh + 120;
      };

      const anyStageVisible = isVisible(heroEl) || isVisible(journeyEl) || isVisible(ctaEl);
      setRenderActive(!document.hidden && anyStageVisible && window.innerWidth >= 1024);

      let nextStage = -1;
      if (isVisible(ctaEl)) {
        nextStage = 7;
      } else if (journeyEl) {
        const jr = journeyEl.getBoundingClientRect();
        if (jr.height > 0 && jr.top < vh * 0.65 && jr.bottom > vh * 0.25) {
          let bestIdx = 0;
          let bestDist = Infinity;
          const centerY = vh * 0.48;
          for (let idx = 0; idx < cards.length; idx++) {
            const cr = cards[idx].getBoundingClientRect();
            const mid = (cr.top + cr.bottom) * 0.5;
            const dist = Math.abs(mid - centerY);
            if (dist < bestDist) {
              bestDist = dist;
              bestIdx = idx;
            }
          }
          nextStage = bestIdx;
        }
      }

      stateRef.current.stage = nextStage;
      if (nextStage !== prevStage) {
        stateRef.current.dragYaw = 0;
        stateRef.current.dragPitch = 0;
        stateRef.current.dragVelX = 0;
        stateRef.current.dragVelY = 0;
      }
      if (nextStage === -1 && window.innerWidth < 1024) {
        if (heroStageEl) {
          const sr = heroStageEl.getBoundingClientRect();
          const centerY = (sr.top + sr.bottom) * 0.5;
          const rawNdcY = 1 - (2 * centerY) / Math.max(1, vh);
          stateRef.current.heroStageNdcY = Math.max(-0.56, Math.min(0.14, rawNdcY));
        } else {
          stateRef.current.heroStageNdcY = -0.38;
        }
      } else {
        stateRef.current.heroStageNdcY = null;
      }

      if (nextStage !== prevStage || anyStageVisible) {
        invalidateRef.current?.();
      }
    };

    const scheduleUpdate = () => {
      if (!raf) raf = requestAnimationFrame(updateStage);
    };

    updateStage();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleUpdate) : null;
    ro?.observe(document.body);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    window.addEventListener('hashchange', scheduleUpdate);
    window.addEventListener('load', scheduleUpdate);
    document.addEventListener('astro:hydrate', scheduleUpdate, true);
    document.addEventListener('visibilitychange', scheduleUpdate);
    return () => {
      ro?.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('hashchange', scheduleUpdate);
      window.removeEventListener('load', scheduleUpdate);
      document.removeEventListener('astro:hydrate', scheduleUpdate, true);
      document.removeEventListener('visibilitychange', scheduleUpdate);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // FPS watchdog: step down tier if sustained <22fps over 2s
  useEffect(() => {
    if (!shouldLoad || !canvasReady || tier === 'FALLBACK' || tier === 'LOW' || !renderActive) return;
    fpsRef.current.frames = 0;
    fpsRef.current.last = performance.now();

    let rafId = 0;
    const loop = () => {
      rafId = requestAnimationFrame(loop);
      const now = performance.now();
      const s = fpsRef.current;
      s.frames += 1;
      if (now - s.last >= 2000) {
        const fps = (s.frames * 1000) / (now - s.last);
        s.frames = 0;
        s.last = now;
        if (fps < 22 && !s.downgraded) {
          s.downgraded = true;
          setTier((prev) => {
            if (prev === 'ULTRA') return 'HIGH';
            if (prev === 'HIGH') return 'MEDIUM';
            if (prev === 'MEDIUM') return 'LOW';
            return prev;
          });
        }
      }
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [shouldLoad, canvasReady, tier, renderActive]);

  const handleReady = useCallback(() => setCanvasReady(true), []);
  const handleContextLost = useCallback(() => {
    setCanvasReady(false);
    setTier('FALLBACK');
  }, []);
  const handleSoftwareRenderer = useCallback(() => {
    setTier('LOW');
  }, []);

  const config = tierConfig(tier, reducedMotion);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-midnight" aria-hidden="true">
      {/* Atmospheric architectural depth lighting */}
      <div
        className="absolute inset-0"
        style={{ background: 'var(--theme-empire-aura)' }}
      />

      {/* Immediate high-craft themed architectural poster before WebGL settles or on FALLBACK (desktop only) */}
      <EmpirePosterFallback
        className={`pointer-events-none absolute inset-0 hidden h-full w-full transition-opacity duration-700 lg:block ${
          canvasReady && tier !== 'FALLBACK' ? 'opacity-0' : 'opacity-90'
        }`}
      />

      {shouldLoad && tier !== 'FALLBACK' && (
        <div
          className={`absolute inset-0 hidden transition-opacity duration-700 lg:block ${
            canvasReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <SceneErrorBoundary onError={handleContextLost}>
            <Suspense fallback={null}>
              <LazySceneCanvas
                config={config}
                stateRef={stateRef}
                invalidateRef={invalidateRef}
                active={renderActive}
                onReady={handleReady}
                onContextLost={handleContextLost}
                onSoftwareRenderer={handleSoftwareRenderer}
              />
            </Suspense>
          </SceneErrorBoundary>
        </div>
      )}
    </div>
  );
}
