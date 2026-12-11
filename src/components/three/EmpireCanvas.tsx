import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { detectTier, isReducedMotionPreferred, tierConfig, type Tier } from '../../lib/tier';
import type { EmpireSceneState } from './BusinessEmpireScene';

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
      active,
      onReady,
      onContextLost,
    }: {
      config: ReturnType<typeof tierConfig>;
      stateRef: React.MutableRefObject<EmpireSceneState>;
      active: boolean;
      onReady: () => void;
      onContextLost: () => void;
    }) {
      return (
        <Canvas
          dpr={config.dpr}
          camera={{ position: [0, 1.35, 9.2], fov: 38 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          frameloop={active ? config.frameloop : 'never'}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          onCreated={({ gl }) => {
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
  });

  const fpsRef = useRef<{ frames: number; last: number; downgraded: boolean }>({
    frames: 0,
    last: 0,
    downgraded: false,
  });

  useEffect(() => {
    const rm = isReducedMotionPreferred();
    setReducedMotion(rm);
    const detected = detectTier();
    setTier(detected);
    if (detected === 'FALLBACK') return;

    // Load immediately after initial paint frame for unmistakable instant impact
    const raf = requestAnimationFrame(() => setShouldLoad(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Track pointer parallax across the entire window (even while pointer-events-none on canvas)
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      stateRef.current.pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      stateRef.current.pointerY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // Track active stage (-1 hero, 0..6 journey chapters, 7 final CTA) & canvas visibility
  useEffect(() => {
    let raf = 0;
    const updateStage = () => {
      raf = 0;
      const scrollY = window.scrollY;
      const docMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      stateRef.current.scrollRatio = Math.min(1, Math.max(0, scrollY / docMax));

      const heroEl = document.getElementById('hero');
      const journeyEl = document.getElementById('journey');
      const ctaEl = document.getElementById('final-cta');
      const vh = window.innerHeight;

      const isVisible = (el: HTMLElement | null) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.bottom > -120 && r.top < vh + 120;
      };

      const anyStageVisible = isVisible(heroEl) || isVisible(journeyEl) || isVisible(ctaEl);
      setRenderActive(!document.hidden && anyStageVisible);

      if (isVisible(ctaEl)) {
        stateRef.current.stage = 7;
        return;
      }

      if (journeyEl) {
        const jr = journeyEl.getBoundingClientRect();
        if (jr.top < vh * 0.65 && jr.bottom > vh * 0.25) {
          const cards = journeyEl.querySelectorAll<HTMLElement>('[data-journey-chapter]');
          let bestIdx = 0;
          let bestDist = Infinity;
          const centerY = vh * 0.48;
          cards.forEach((card, idx) => {
            const cr = card.getBoundingClientRect();
            const mid = (cr.top + cr.bottom) * 0.5;
            const dist = Math.abs(mid - centerY);
            if (dist < bestDist) {
              bestDist = dist;
              bestIdx = idx;
            }
          });
          stateRef.current.stage = bestIdx;
          return;
        }
      }

      stateRef.current.stage = -1;
    };

    const scheduleUpdate = () => {
      if (!raf) raf = requestAnimationFrame(updateStage);
    };

    updateStage();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    document.addEventListener('visibilitychange', scheduleUpdate);
    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      document.removeEventListener('visibilitychange', scheduleUpdate);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // FPS watchdog: step down one tier if sustained <22fps over 3s
  useEffect(() => {
    if (!shouldLoad || !canvasReady || tier === 'FALLBACK' || reducedMotion || !renderActive) return;
    fpsRef.current.frames = 0;
    fpsRef.current.last = performance.now();

    let rafId = 0;
    const loop = () => {
      rafId = requestAnimationFrame(loop);
      const now = performance.now();
      const s = fpsRef.current;
      s.frames += 1;
      if (now - s.last >= 3000) {
        const fps = (s.frames * 1000) / (now - s.last);
        s.frames = 0;
        s.last = now;
        if (fps < 22 && !s.downgraded) {
          s.downgraded = true;
          setTier((prev) => {
            if (prev === 'ULTRA') return 'HIGH';
            if (prev === 'HIGH') return 'MEDIUM';
            if (prev === 'MEDIUM') return 'LOW';
            return 'FALLBACK';
          });
        }
      }
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [shouldLoad, canvasReady, tier, reducedMotion, renderActive]);

  const handleReady = useCallback(() => setCanvasReady(true), []);
  const handleContextLost = useCallback(() => {
    setCanvasReady(false);
    setTier('FALLBACK');
  }, []);

  const config = tierConfig(tier, reducedMotion);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-midnight" aria-hidden="true">
      {/* Atmospheric architectural depth lighting */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 65% at 50% 42%, rgba(22, 54, 98, 0.42), transparent 72%), radial-gradient(ellipse 46% 42% at 62% 38%, rgba(201, 166, 107, 0.14), transparent 68%)',
        }}
      />

      {/* Immediate high-craft architectural poster before WebGL settles or on FALLBACK */}
      <img
        src="/poster-empire.svg"
        alt=""
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
          canvasReady && tier !== 'FALLBACK' ? 'opacity-0' : 'opacity-90'
        }`}
        width={1600}
        height={1000}
        loading="eager"
        // @ts-expect-error fetchPriority supported in modern browsers
        fetchPriority="high"
      />

      {shouldLoad && tier !== 'FALLBACK' && (
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${
            canvasReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <Suspense fallback={null}>
            <LazySceneCanvas
              config={config}
              stateRef={stateRef}
              active={renderActive}
              onReady={handleReady}
              onContextLost={handleContextLost}
            />
          </Suspense>
        </div>
      )}
    </div>
  );
}
