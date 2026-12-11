import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function ScrollAnimations() {
  useEffect(() => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bound = new WeakSet<Element>();

    const ctx = gsap.context(() => {
      const bindElements = () => {
        gsap.utils.toArray<HTMLElement>('[data-reveal-heading]').forEach((el) => {
          // Wait until Astro client:visible islands finish hydrating so inline styles don't cause hydration mismatches
          if (bound.has(el) || el.closest('astro-island[ssr]')) return;
          bound.add(el);
          gsap.fromTo(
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
                toggleActions: 'play none none reverse',
              },
            },
          );
        });

        gsap.utils.toArray<HTMLElement>('[data-reveal-group]').forEach((group) => {
          if (bound.has(group) || group.closest('astro-island[ssr]')) return;
          const items = group.querySelectorAll<HTMLElement>('[data-reveal-item]');
          if (items.length === 0) return;
          bound.add(group);
          gsap.fromTo(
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
                toggleActions: 'play none none reverse',
              },
            },
          );
        });
      };

      bindElements();
      const onHydrate = () => {
        requestAnimationFrame(() => {
          bindElements();
          ScrollTrigger.refresh();
        });
      };
      document.addEventListener('astro:hydrate', onHydrate, true);

      return () => {
        document.removeEventListener('astro:hydrate', onHydrate, true);
      };
    });

    return () => ctx.revert();
  }, []);

  return null;
}
