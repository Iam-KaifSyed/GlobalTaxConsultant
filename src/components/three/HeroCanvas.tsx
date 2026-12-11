import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { detectTier, isReducedMotionPreferred, tierConfig, type Tier } from '../../lib/tier';

// Heavy WebGL scene (three + @react-three/fiber + AtlasGlobe) is lazy-loaded
// only after capability detection approves the device. FALLBACK devices never
// download or execute three.js.
const GlobeScene = lazy(async () => {
  const [{ Canvas }, THREE, globe] = await Promise.all([
    import('@react-three/fiber'),
    import('three'),
    import('./AtlasGlobe'),
  ]);
  const AtlasGlobe = globe.default;

  return {
    default: function GlobeCanvas({
      config,
      progress,
      onReady,
      onContextLost,
    }: {
      config: ReturnType<typeof tierConfig>;
      progress: number;
      onReady: () => void;
      onContextLost: () => void;
    }) {
      return (
        <Canvas
          dpr={config.dpr}
          camera={{ position: [0, 0.14, 5.45], fov: 36 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          frameloop={config.frameloop}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.08;
            const handleLoss = (e: Event) => {
              e.preventDefault();
              onContextLost();
            };
            gl.domElement.addEventListener('webglcontextlost', handleLoss, false);
          }}
        >
          <Suspense fallback={null}>
            <AtlasGlobe config={config} progress={progress} onReady={onReady} />
          </Suspense>
        </Canvas>
      );
    },
  };
});

interface Props {
  /** Scroll container whose progress drives scene emphasis (0-1). */
  scrollTargetId?: string;
}

export default function HeroCanvas({ scrollTargetId }: Props) {
  const [tier, setTier] = useState<Tier>('FALLBACK');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const fpsRef = useRef<{ frames: number; last: number; downgraded: boolean }>({
    frames: 0,
    last: performance.now(),
    downgraded: false,
  });

  useEffect(() => {
    const rm = isReducedMotionPreferred();
    setReducedMotion(rm);
    const detected = detectTier();
    setTier(detected);
    if (detected === 'FALLBACK') return;

    const ric = (window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    }).requestIdleCallback;
    let handle: number;
    if (ric) {
      handle = ric(() => setShouldLoad(true), { timeout: 300 });
    } else {
      handle = window.setTimeout(() => setShouldLoad(true), 60);
    }
    return () => {
      if (ric) (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(handle);
      else clearTimeout(handle);
    };
  }, []);

  useEffect(() => {
    if (!scrollTargetId) return;
    const el = document.getElementById(scrollTargetId);
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight;
        const total = rect.height - vh;
        const read = Math.min(1, Math.max(0, -rect.top / Math.max(1, total)));
        setProgress(read);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [scrollTargetId]);

  // Observe FPS when continuously animating; downgrade one tier if sustained <22fps
  useEffect(() => {
    if (!shouldLoad || !canvasReady || tier === 'FALLBACK' || reducedMotion) return;
    const wrap = canvasWrapRef.current;
    if (!wrap) return;

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(wrap);

    let rafId = 0;
    const loop = () => {
      rafId = requestAnimationFrame(loop);
      const now = performance.now();
      const state = fpsRef.current;
      if (!document.hidden && visible) {
        state.frames += 1;
        if (now - state.last >= 3000) {
          const fps = (state.frames * 1000) / (now - state.last);
          state.frames = 0;
          state.last = now;
          if (fps < 22 && !state.downgraded) {
            state.downgraded = true;
            setTier((prev) => {
              if (prev === 'ULTRA') return 'HIGH';
              if (prev === 'HIGH') return 'MEDIUM';
              if (prev === 'MEDIUM') return 'LOW';
              return 'FALLBACK';
            });
          }
        }
      }
    };
    rafId = requestAnimationFrame(loop);
    return () => {
      io.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [shouldLoad, canvasReady, tier, reducedMotion]);

  const handleReady = useCallback(() => setCanvasReady(true), []);
  const handleContextLost = useCallback(() => {
    setCanvasReady(false);
    setTier('FALLBACK');
  }, []);

  const config = tierConfig(tier, reducedMotion);

  if (tier === 'FALLBACK') {
    return (
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <img
          src="/poster-globe.svg"
          alt=""
          className="h-full w-full object-cover opacity-95"
          width={1600}
          height={1200}
          loading="eager"
          // @ts-expect-error fetchPriority is valid in React 19 but older @types may lag
          fetchPriority="high"
        />
      </div>
    );
  }

  return (
    <div ref={canvasWrapRef} className="absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Static poster paints immediately, then fades out cleanly once WebGL renders its first frame */}
      <img
        src="/poster-globe.svg"
        alt=""
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
          canvasReady ? 'opacity-0' : 'opacity-95'
        }`}
        width={1600}
        height={1200}
        loading="eager"
        // @ts-expect-error fetchPriority is valid in React 19 but older @types may lag
        fetchPriority="high"
      />
      {shouldLoad && (
        <div
          className={`absolute inset-0 transition-opacity duration-500 ${
            canvasReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <Suspense fallback={null}>
            <GlobeScene
              config={config}
              progress={progress}
              onReady={handleReady}
              onContextLost={handleContextLost}
            />
          </Suspense>
        </div>
      )}
    </div>
  );
}
