import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { narrativeChapters } from '../../lib/config/content';

gsap.registerPlugin(ScrollTrigger);

export default function BusinessJourney() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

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

      const cards = root.querySelectorAll<HTMLElement>('[data-journey-chapter]');
      cards.forEach((card, idx) => {
        ScrollTrigger.create({
          trigger: card,
          start: 'top 58%',
          end: 'bottom 42%',
          onEnter: () => setActiveIndex(idx),
          onEnterBack: () => setActiveIndex(idx),
          onRefresh: (self) => {
            if (self.isActive) setActiveIndex(idx);
          },
        });

        gsap.fromTo(
          card,
          rm ? { opacity: 0.45, y: 18 } : { opacity: 0.32, y: 38, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: rm ? 0.45 : 0.7,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      });
    }, root);

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad, { once: true });

    return () => {
      window.removeEventListener('load', onLoad);
      ctx.revert();
    };
  }, []);

  const jumpToChapter = (idx: number) => {
    const el = sectionRef.current?.querySelectorAll<HTMLElement>('[data-journey-chapter]')[idx];
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const activeChapter = narrativeChapters[activeIndex] ?? narrativeChapters[0];

  return (
    <section
      id="journey"
      ref={sectionRef}
      aria-label="The Business Empire — Seven-Stage Journey"
      className="relative z-10 overflow-x-clip bg-transparent py-20 md:py-32"
    >
      {/* Subtle vertical gradient scrim on left side so text reads effortlessly while 3D Empire shines right */}
      <div
        className="pointer-events-none absolute inset-0 hidden lg:block"
        style={{
          background:
            'linear-gradient(90deg, rgba(7,17,31,0.88) 0%, rgba(7,17,31,0.72) 44%, rgba(7,17,31,0.12) 72%, rgba(7,17,31,0.0) 100%)',
        }}
        aria-hidden="true"
      />

      <div className="container-site relative">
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

        {/* Two-Column Cinematic Stage: Left Editorial Timeline + Right Live 3D Frame */}
        <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-12">
          {/* Left 6 Cols: 7 Scrubbed Chapters */}
          <div className="relative lg:col-span-6">
            {/* Vertical Spine */}
            <div className="absolute bottom-8 left-4 top-6 w-[2px] bg-white/10 md:left-5" aria-hidden="true">
              <div
                ref={progressLineRef}
                className="h-full w-full bg-gradient-to-b from-champagne via-gold-bright to-champagne"
              />
            </div>

            <div className="space-y-10 md:space-y-16">
              {narrativeChapters.map((ch, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <article
                    key={ch.id}
                    data-journey-chapter={idx}
                    className={`relative pl-12 transition-all duration-300 md:pl-14`}
                  >
                    {/* Glowing Timeline Node */}
                    <div
                      className={`absolute left-0 top-6 grid h-8 w-8 place-items-center rounded-full border font-mono text-[11px] font-bold transition-all duration-300 md:h-10 md:w-10 md:text-xs ${
                        isActive
                          ? 'scale-110 border-champagne bg-champagne text-midnight shadow-[0_0_24px_rgba(201,166,107,0.7)]'
                          : 'border-champagne/35 bg-midnight text-champagne'
                      }`}
                      aria-hidden="true"
                    >
                      {ch.num}
                    </div>

                    {/* Chapter Card */}
                    <div
                      className={`group rounded-3xl border p-6 backdrop-blur-md transition-all duration-300 md:p-8 ${
                        isActive
                          ? 'border-champagne/60 bg-midnight/85 shadow-[0_20px_60px_-15px_rgba(201,166,107,0.22)]'
                          : 'border-white/10 bg-midnight/70 hover:border-champagne/35'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-champagne">
                          {ch.kicker}
                        </p>
                        <span className="rounded-full border border-champagne/25 bg-champagne/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-gold-bright">
                          {ch.focusLabel}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-2xl font-bold leading-snug text-ivory md:text-3xl">
                        {ch.title}
                      </h3>
                      <p className="mt-1 font-serif text-lg italic text-gold-bright/90">
                        {ch.subtitle}
                      </p>
                      <p className="mt-3 text-[15px] leading-relaxed text-muted-light">
                        {ch.copy}
                      </p>

                      {/* Action Links */}
                      <div className="mt-5 flex flex-wrap gap-2.5">
                        {ch.links.map((l) => (
                          <a
                            key={l.href + l.label}
                            href={l.href}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-champagne/30 bg-royal-navy/60 px-3.5 py-1.5 text-xs font-semibold text-ivory transition-all hover:border-champagne hover:bg-champagne hover:text-midnight"
                          >
                            <span>{l.label}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Right 6 Cols: Sticky Open Viewport HUD framing the persistent 3D WebGL scene */}
          <div className="hidden lg:col-span-6 lg:block">
            <div className="sticky top-28 flex h-[calc(100vh-9rem)] flex-col justify-between rounded-3xl border border-champagne/20 bg-transparent p-7">
              {/* Top Corner Telemetry */}
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 rounded-full border border-champagne/30 bg-midnight/75 px-3.5 py-1.5 backdrop-blur-md">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-champagne" aria-hidden="true" />
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-bright">
                    Stage {activeChapter.num} / 07
                  </span>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-light">
                  Live 3D Stage
                </span>
              </div>

              {/* Bottom Stage Readout + Quick Chapter Jump Pills */}
              <div className="rounded-2xl border border-champagne/25 bg-midnight/85 px-5 py-4 backdrop-blur-xl">
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-champagne">
                      Active Pillar
                    </p>
                    <p className="mt-0.5 truncate font-display text-base font-bold text-ivory">
                      {activeChapter.focusLabel}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5" role="group" aria-label="Jump to stage">
                    {narrativeChapters.map((c, idx) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => jumpToChapter(idx)}
                        className={`h-7 rounded-lg px-2 font-mono text-[11px] font-bold transition-all ${
                          idx === activeIndex
                            ? 'bg-champagne text-midnight shadow-[0_0_16px_rgba(201,166,107,0.5)]'
                            : 'bg-white/5 text-muted-light hover:bg-white/15 hover:text-ivory'
                        }`}
                        aria-label={`Jump to ${c.kicker}`}
                        aria-current={idx === activeIndex ? 'step' : undefined}
                      >
                        {c.num}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
