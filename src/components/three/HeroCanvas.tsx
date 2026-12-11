import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import AtlasGlobe from './AtlasGlobe';
import { detectTier, tierConfig, type Tier } from '../../lib/tier';

interface Props {
  /** Scroll container whose progress drives scene emphasis (0–1). */
  scrollTargetId?: string;
}

export default function HeroCanvas({ scrollTargetId }: Props) {
  const [tier, setTier] = useState<Tier>('FALLBACK');
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const fpsRef = useRef<{ frames: number; last: number; downgraded: boolean }>({
    frames: 0,
    last: performance.now(),
    downgraded: false,
  });

  useEffect(() => {
    const detected = detectTier();
    setTier(detected);
    if (detected === 'FALLBACK') return;

    // Defer heavy scene until after first paint / idle
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
    let handle: number;
    if (ric) {
      handle = ric(() => setReady(true), { timeout: 1800 });
    } else {
      handle = window.setTimeout(() => setReady(true), 300);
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

  // Pause rendering when tab hidden or canvas offscreen; observe FPS, downgrade if sustained low
  useEffect(() => {
    if (!ready || tier === 'FALLBACK') return;
    const wrap = canvasWrapRef.current;
    if (!wrap) return;

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => { visible = entries[0]?.isIntersecting ?? true; },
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
  }, [ready, tier]);

  const config = tierConfig(tier);

  if (tier === 'FALLBACK') {
    return (
      <div className="absolute inset-0" aria-hidden="true">
        <img
          src="/poster-globe.svg"
          alt=""
          className="h-full w-full object-cover opacity-90"
          width={1600}
          height={1200}
          loading="eager"
          fetchPriority="high"
        />
      </div>
    );
  }

  return (
    <div ref={canvasWrapRef} className="absolute inset-0" aria-hidden="true">
      {/* Static poster shows immediately, canvas fades in over it */}
      <img
        src="/poster-globe.svg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        width={1600}
        height={1200}
        loading="eager"
        fetchPriority="high"
      />
      {ready && (
        <Canvas
          dpr={config.dpr}
          camera={{ position: [0, 0.4, 4.2], fov: 40 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          frameloop={config.frameloop}
          style={{ position: 'absolute', inset: 0 }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
          }}
        >
          <Suspense fallback={null}>
            <AtlasGlobe config={config} progress={progress} />
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}
