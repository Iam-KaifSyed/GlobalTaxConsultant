import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { narrativeChapters } from '../../lib/config/content';
import {
  ensureEmpireStageWatchers,
  getEmpireStageSnapshot,
  recalculateEmpireStage,
  subscribeEmpireStage,
} from '../../lib/empireStage';

gsap.registerPlugin(ScrollTrigger);

export default function BusinessJourney() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    ensureEmpireStageWatchers();
    const unsub = subscribeEmpireStage((snap) => {
      setActiveIndex((prev) => (prev === snap.activeJourneyIndex ? prev : snap.activeJourneyIndex));
    });
    const initial = recalculateEmpireStage({ forceSnap: true });
    setActiveIndex(initial.activeJourneyIndex);

    const root = sectionRef.current;
    if (!root) return unsub;

    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (progressLineRef.current) {
        gsap.fromTo(
          progressLineRef.current,
          { scaleY: 0, transformOrigin: 'top center' },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top 30%',
              end: 'bottom 75%',
              scrub: 1,
            },
          },
        );
      }

      const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-journey-chapter]'));
      const vh = window.innerHeight;
      const cardTops = cards.map((card) => card.getBoundingClientRect().top);
      cards.forEach((card, i) => {
        const animTarget = card.querySelector<HTMLElement>('[data-journey-card-anim]') ?? card;
        const tween = gsap.fromTo(
          animTarget,
          rm ? { opacity: 0, y: 18 } : { opacity: 0, y: 34, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: rm ? 0.45 : 0.7,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 82%',
              toggleActions: 'play none play reverse',
            },
          },
        );
        if (cardTops[i] <= vh * 0.82) {
          tween.progress(1);
        }
      });
    }, root);

    let refreshTimer = 0;
    let lastRootH = 0;
    const scheduleRefresh = () => {
      if (refreshTimer) window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        refreshTimer = 0;
        const rh = root.offsetHeight;
        if (rh === lastRootH) return;
        lastRootH = rh;
        ScrollTrigger.refresh();
        recalculateEmpireStage();
      }, 120);
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleRefresh) : null;
    ro?.observe(root);
    window.addEventListener('load', scheduleRefresh, { once: true });
    document.fonts?.ready.then(scheduleRefresh).catch(() => {});

    return () => {
      if (refreshTimer) window.clearTimeout(refreshTimer);
      ro?.disconnect();
      window.removeEventListener('load', scheduleRefresh);
      ctx.revert();
      unsub();
    };
  }, []);

  return (
    <section
      id="journey"
      ref={sectionRef}
      aria-label="The Business Empire — Seven-Stage Journey"
      className="relative z-10 hidden overflow-x-clip bg-transparent pb-12 pt-20 md:pb-12 md:pt-28 lg:block"
    >
      {/* Legibility scrim: gentle vertical backdrop on mobile, left-column gradient on desktop so 3D Empire blends seamlessly right */}
      <div
        className="pointer-events-none absolute inset-0 lg:hidden"
        style={{ background: 'var(--theme-journey-scrim-mobile)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 hidden lg:block"
        style={{ background: 'var(--theme-journey-scrim-desktop)' }}
        aria-hidden="true"
      />

      <div className="relative mx-auto w-full px-5 md:px-8 lg:pl-[max(4rem,calc(50vw-606px))] lg:pr-[clamp(1.75rem,4vw,4.5rem)]">
        {/* Section Intro */}
        <div className="max-w-2xl">
          <p className="eyebrow eyebrow-light inline-flex items-center gap-2.5">
            <span className="h-px w-8 bg-champagne" aria-hidden="true" />
            The Business Empire
          </p>
          <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.06] tracking-tight text-ivory sm:text-5xl lg:text-6xl">
            From first spark to{' '}
            <span className="font-serif text-[1.12em] italic font-bold text-gold-bright">
              sovereign scale.
            </span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-light md:text-lg">
            Scroll through the seven stages of the business lifecycle. As you move forward, our 3D architectural world shifts to spotlight every pillar of your venture.
          </p>
        </div>

        {/* Two-Column Editorial Timeline + Seamless Right Sticky 3D Stage */}
        <div className="mt-12 grid gap-10 lg:mt-20 lg:grid-cols-[clamp(416px,38vw,560px)_minmax(0,1fr)] lg:gap-10 xl:gap-14">
          {/* Left Column: 7 Clean Editorial Chapters */}
          <div className="relative min-w-0 lg:pb-36">
            {/* Vertical Spine */}
            <div className="absolute bottom-8 left-4 top-5 w-[2px] bg-ivory/15 md:left-5 lg:bottom-32" aria-hidden="true">
              <div
                ref={progressLineRef}
                className="h-full w-full bg-gradient-to-b from-champagne via-gold-bright to-champagne"
              />
            </div>

            <div className="space-y-12 md:space-y-20">
              {narrativeChapters.map((ch, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <article
                    key={ch.id}
                    data-journey-chapter={idx}
                    className="relative pl-12 md:pl-16"
                  >
                    <div data-journey-card-anim className="relative transition-opacity duration-300">
                      {/* Timeline Node */}
                      <div
                        className={`absolute -left-12 top-1 grid h-8 w-8 place-items-center rounded-full border font-mono text-[11px] font-bold transition-all duration-300 md:-left-16 md:h-10 md:w-10 md:text-xs ${
                          isActive
                            ? 'scale-110 border-champagne bg-champagne text-btn-primary-fg shadow-[0_0_20px_color-mix(in_srgb,var(--color-champagne)_55%,transparent)]'
                            : 'border-champagne/30 bg-midnight/90 text-champagne/80'
                        }`}
                        aria-hidden="true"
                      >
                        {ch.num}
                      </div>

                      {/* Clean Editorial Block */}
                      <div
                        className={`border-t pt-5 transition-colors duration-300 ${
                          isActive ? 'border-champagne/55' : 'border-ivory/15'
                        }`}
                      >
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-champagne">
                          {ch.kicker}
                        </p>

                        <h3 className="mt-2.5 font-display text-2xl font-bold leading-snug text-ivory md:text-[30px]">
                          {ch.title}
                        </h3>
                        <p className="mt-1 font-serif text-lg italic text-gold-bright/90">
                          {ch.subtitle}
                        </p>
                        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted-light">
                          {ch.copy}
                        </p>

                        {/* Action Links */}
                        <div className="mt-5 flex flex-wrap gap-2.5">
                          {ch.links.map((l) => (
                            <a
                              key={l.href + l.label}
                              href={l.href}
                              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-champagne/30 bg-midnight/60 px-3.5 py-1.5 text-xs font-semibold text-ivory transition-all hover:border-champagne hover:bg-champagne hover:text-btn-primary-fg"
                            >
                              <span>{l.label}</span>
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Right Column: Full-Width Interactive Sticky 360° Mouse-Drag Stage for Persistent 3D Icons */}
          <div className="hidden min-w-0 lg:block" aria-hidden="true">
            <div
              data-empire-drag-zone
              className="sticky top-[max(5.25rem,calc(50vh-440px))] flex h-[min(calc(100vh-6.5rem),880px)] cursor-grab select-none items-end justify-center pb-3 active:cursor-grabbing"
            >
              <span className="pointer-events-none inline-flex items-center gap-2 rounded-full border border-champagne/25 bg-midnight/65 px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted-light backdrop-blur-md">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-champagne">
                  <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                  <path d="M21 3v5h-5" />
                </svg>
                Drag to rotate 360°
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
