import { useEffect } from 'react';
import { ensureEmpireStageWatchers, recalculateEmpireStage } from '../../lib/empireStage';

export default function SmoothScroll() {
  useEffect(() => {
    ensureEmpireStageWatchers();

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) return;

    let cleanup: (() => void) | undefined;
    let cancelled = false;

    Promise.all([
      import('lenis'),
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ]).then(([{ default: Lenis }, { gsap }, { ScrollTrigger }]) => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const prevBehavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = 'auto';

      const lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.8,
        anchors: { offset: -80 },
        prevent: (node) => Boolean(node.closest('#mobile-nav')),
      });

      lenis.on('scroll', () => {
        ScrollTrigger.update();
        recalculateEmpireStage();
      });

      const tick = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      let refreshRaf = 0;
      let lastScrollH = 0;
      let lastWinW = 0;
      const syncBounds = () => {
        if (refreshRaf) return;
        refreshRaf = requestAnimationFrame(() => {
          refreshRaf = 0;
          const sh = document.documentElement.scrollHeight;
          const ww = window.innerWidth;
          if (sh === lastScrollH && ww === lastWinW) return;
          lastScrollH = sh;
          lastWinW = ww;
          lenis.resize();
          ScrollTrigger.refresh();
          recalculateEmpireStage();
        });
      };

      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncBounds) : null;
      ro?.observe(document.body);
      window.addEventListener('resize', syncBounds, { passive: true });
      window.addEventListener('load', syncBounds);
      document.addEventListener('astro:hydrate', syncBounds, true);
      document.fonts?.ready.then(syncBounds).catch(() => {});
      document.fonts?.addEventListener?.('loadingdone', syncBounds);

      syncBounds();

      cleanup = () => {
        if (refreshRaf) cancelAnimationFrame(refreshRaf);
        ro?.disconnect();
        window.removeEventListener('resize', syncBounds);
        window.removeEventListener('load', syncBounds);
        document.removeEventListener('astro:hydrate', syncBounds, true);
        document.fonts?.removeEventListener?.('loadingdone', syncBounds);
        gsap.ticker.remove(tick);
        lenis.destroy();
        document.documentElement.style.scrollBehavior = prevBehavior;
      };
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return null;
}
