import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ensureEmpireStageWatchers, recalculateEmpireStage } from '../../lib/empireStage';

gsap.registerPlugin(ScrollTrigger);

export default function ScrollAnimations() {
  useEffect(() => {
    ensureEmpireStageWatchers();
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bound = new WeakSet<Element>();
    const tweens: Array<{ el: HTMLElement; threshold: number; tween: gsap.core.Tween }> = [];

    const syncPassedReveals = () => {
      const vh = window.innerHeight;
      for (let i = 0; i < tweens.length; i++) {
        const entry = tweens[i];
        if (!entry.el.isConnected) continue;
        if (entry.el.getBoundingClientRect().top <= vh * entry.threshold && entry.tween.progress() < 1) {
          entry.tween.progress(1);
        }
      }
    };

    const ctx = gsap.context(() => {
      const bindElements = () => {
        const vh = window.innerHeight;
        const headingTargets = gsap.utils
          .toArray<HTMLElement>('[data-reveal-heading]')
          .filter((el) => !bound.has(el) && !el.closest('astro-island[ssr]'));
        const groupTargets = gsap.utils
          .toArray<HTMLElement>('[data-reveal-group]')
          .filter((group) => !bound.has(group) && !group.closest('astro-island[ssr]'))
          .map((group) => ({ group, items: group.querySelectorAll<HTMLElement>('[data-reveal-item]') }))
          .filter(({ items }) => items.length > 0);

        // Batch all DOM layout reads before GSAP writes to avoid forced reflows
        const headingTops = headingTargets.map((el) => el.getBoundingClientRect().top);
        const groupTops = groupTargets.map(({ group }) => group.getBoundingClientRect().top);

        headingTargets.forEach((el, i) => {
          bound.add(el);
          const tween = gsap.fromTo(
            el,
            rm ? { opacity: 0.4, y: 16 } : { opacity: 0.25, y: 36 },
            {
              opacity: 1,
              y: 0,
              duration: rm ? 0.5 : 0.8,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 86%',
                toggleActions: 'play none play reverse',
              },
            },
          );
          if (headingTops[i] <= vh * 0.86) {
            tween.progress(1);
          }
          tweens.push({ el, threshold: 0.86, tween });
        });

        groupTargets.forEach(({ group, items }, i) => {
          bound.add(group);
          const tween = gsap.fromTo(
            items,
            rm ? { opacity: 0, y: 16 } : { opacity: 0, y: 32, scale: 0.97 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: rm ? 0.45 : 0.65,
              stagger: 0.09,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: group,
                start: 'top 82%',
                toggleActions: 'play none play reverse',
              },
            },
          );
          if (groupTops[i] <= vh * 0.82) {
            tween.progress(1);
          }
          tweens.push({ el: group, threshold: 0.82, tween });
        });

        return headingTargets.length > 0 || groupTargets.length > 0;
      };

      bindElements();

      let refreshRaf = 0;
      let lastScrollH = 0;
      let lastWinW = 0;
      const scheduleRefresh = () => {
        if (refreshRaf) return;
        refreshRaf = requestAnimationFrame(() => {
          refreshRaf = 0;
          const newlyBound = bindElements();
          const sh = document.documentElement.scrollHeight;
          const ww = window.innerWidth;
          if (newlyBound || sh !== lastScrollH || ww !== lastWinW) {
            lastScrollH = sh;
            lastWinW = ww;
            ScrollTrigger.refresh();
            syncPassedReveals();
            recalculateEmpireStage();
          }
        });
      };

      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleRefresh) : null;
      ro?.observe(document.body);
      window.addEventListener('resize', scheduleRefresh, { passive: true });
      window.addEventListener('load', scheduleRefresh);
      document.addEventListener('astro:hydrate', scheduleRefresh, true);
      document.fonts?.ready.then(scheduleRefresh).catch(() => {});
      document.fonts?.addEventListener?.('loadingdone', scheduleRefresh);

      scheduleRefresh();

      return () => {
        if (refreshRaf) cancelAnimationFrame(refreshRaf);
        ro?.disconnect();
        window.removeEventListener('resize', scheduleRefresh);
        window.removeEventListener('load', scheduleRefresh);
        document.removeEventListener('astro:hydrate', scheduleRefresh, true);
        document.fonts?.removeEventListener?.('loadingdone', scheduleRefresh);
      };
    });

    return () => ctx.revert();
  }, []);

  return null;
}
