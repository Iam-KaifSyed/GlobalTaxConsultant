import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { detectTier, isReducedMotionPreferred, tierConfig, type Tier } from '../../lib/tier';
import {
  ensureEmpireStageWatchers,
  getEmpireStageSnapshot,
  recalculateEmpireStage,
  subscribeEmpireStage,
  type EmpireStageSnapshot,
} from '../../lib/empireStage';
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
      journeyActive,
      onReady,
      onContextLost,
      onSoftwareRenderer,
    }: {
      config: ReturnType<typeof tierConfig>;
      stateRef: React.MutableRefObject<EmpireSceneState>;
      invalidateRef: React.MutableRefObject<(() => void) | null>;
      active: boolean;
      journeyActive: boolean;
      onReady: () => void;
      onContextLost: () => void;
      onSoftwareRenderer: () => void;
    }) {
      return (
        <Canvas
          dpr={[1, config.dpr]}
          camera={{ position: [0, 0.22, 8.2], fov: 38 }}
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
            if (import.meta.env.PROD) {
              gl.debug.checkShaderErrors = false;
            }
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
            <BusinessEmpireScene
              config={config}
              stateRef={stateRef}
              journeyActive={journeyActive}
              onReady={onReady}
            />
          </Suspense>
        </Canvas>
      );
    },
  };
});

/**
 * Single persistent WebGL canvas spanning Hero -> 7-Chapter Business Journey -> Final CTA.
 * Driven by the single-source-of-truth stage controller in `src/lib/empireStage.ts`.
 */
export default function EmpireCanvas() {
  const [tier, setTier] = useState<Tier>('FALLBACK');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [renderActive, setRenderActive] = useState(true);
  const [journeyActive, setJourneyActive] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.scrollY > 40 || window.location.hash === '#journey';
  });
  const renderActiveRef = useRef(renderActive);
  useEffect(() => {
    renderActiveRef.current = renderActive;
  }, [renderActive]);

  const initialSnap = typeof window !== 'undefined' ? getEmpireStageSnapshot() : null;
  const stateRef = useRef<EmpireSceneState>({
    stage: initialSnap?.stage ?? -1,
    scrollRatio: initialSnap?.scrollRatio ?? 0,
    pointerX: 0,
    pointerY: 0,
    dragYaw: 0,
    dragPitch: 0,
    dragVelX: 0,
    dragVelY: 0,
    isDragging: false,
    heroStageNdcY: initialSnap?.heroStageNdcY ?? null,
    stageFrame: initialSnap?.stageFrame ?? {
      ndcCenterX: 0.4,
      ndcCenterY: 0,
      ndcHalfW: 0.48,
      ndcHalfH: 0.72,
    },
    snapCounter: initialSnap?.snapCounter ?? 0,
  });
  const invalidateRef = useRef<(() => void) | null>(null);

  const fpsRef = useRef<{ frames: number; last: number; downgraded: boolean }>({
    frames: 0,
    last: 0,
    downgraded: false,
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncReducedMotion = () => setReducedMotion(mediaQuery.matches || isReducedMotionPreferred());
    syncReducedMotion();
    mediaQuery.addEventListener('change', syncReducedMotion);

    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    const isSlowConnection =
      nav.connection?.saveData ||
      nav.connection?.effectiveType === '2g' ||
      nav.connection?.effectiveType === 'slow-2g';
    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;

    if (isSlowConnection || !window.WebGLRenderingContext || !isDesktop) {
      return () => mediaQuery.removeEventListener('change', syncReducedMotion);
    }

    // Initialise WebGL automatically right after the initial page content paints,
    // without blocking first paint or waiting for user interaction.
    let cancelled = false;
    let raf1 = 0;
    let raf2 = 0;

    const triggerLoad = () => {
      if (cancelled) return;
      const detected = detectTier();
      setTier(detected);
      if (detected !== 'FALLBACK') {
        setShouldLoad(true);
      }
    };

    raf1 = window.requestAnimationFrame(() => {
      if (cancelled) return;
      raf2 = window.requestAnimationFrame(triggerLoad);
    });

    return () => {
      cancelled = true;
      mediaQuery.removeEventListener('change', syncReducedMotion);
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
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
      if (!renderActiveRef.current && activePointerId !== e.pointerId) return;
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

  // Subscribe to the single-source-of-truth stage controller
  useEffect(() => {
    ensureEmpireStageWatchers();

    const applySnapshot = (snap: EmpireStageSnapshot) => {
      const prevStage = stateRef.current.stage;
      stateRef.current.stage = snap.stage;
      stateRef.current.scrollRatio = snap.scrollRatio;
      stateRef.current.heroStageNdcY = snap.heroStageNdcY;
      stateRef.current.stageFrame = snap.stageFrame;
      stateRef.current.snapCounter = snap.snapCounter;

      if (snap.stage !== prevStage) {
        stateRef.current.dragYaw = 0;
        stateRef.current.dragPitch = 0;
        stateRef.current.dragVelX = 0;
        stateRef.current.dragVelY = 0;
      }

      setRenderActive((prev) => (prev === snap.canvasVisible ? prev : snap.canvasVisible));
      if (snap.stage >= 0 || window.scrollY > 40) {
        setJourneyActive(true);
      }

      if (snap.stage !== prevStage || snap.canvasVisible) {
        invalidateRef.current?.();
      }
    };

    const unsub = subscribeEmpireStage(applySnapshot);
    applySnapshot(recalculateEmpireStage({ forceSnap: true }));

    return () => {
      unsub();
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
      if (document.hidden) {
        fpsRef.current.frames = 0;
        fpsRef.current.last = performance.now();
        return;
      }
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

  const handleReady = useCallback(() => {
    setCanvasReady(true);
    recalculateEmpireStage({ forceSnap: true });
    invalidateRef.current?.();
  }, []);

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
                journeyActive={journeyActive}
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
