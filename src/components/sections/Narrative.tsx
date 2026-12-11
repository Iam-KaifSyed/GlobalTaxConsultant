import { useEffect, useRef } from 'react';
import { narrativeChapters } from '../../lib/config/content';

export default function Narrative() {
  const sectionRef = useRef<HTMLElement>(null);

  // Reveal chapters as they enter viewport; disabled for reduced motion (CSS handles).
  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const items = root.querySelectorAll<HTMLElement>('[data-chapter]');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('is-visible');
        });
      },
      { threshold: 0.35 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section ref={sectionRef} id="story" className="relative bg-midnight py-14 md:py-24 lg:py-32" aria-label="How we help — seven chapters">
      <style>{`
        [data-chapter] { opacity: 0; transform: translateY(24px); transition: opacity .6s ease, transform .6s ease; }
        [data-chapter].is-visible { opacity: 1; transform: none; }
        @media (prefers-reduced-motion: reduce) { [data-chapter] { opacity: 1 !important; transform: none !important; transition: none !important; } }
      `}</style>
      <div className="container-site">
        <div className="max-w-2xl">
          <p className="eyebrow eyebrow-light">Your journey</p>
          <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-ivory md:text-5xl">
            From complexity to confidence — in seven steps
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-light md:text-lg">
            Every business travels the same road: start, register, comply, licence, grow, sell online — with expert help at each turn.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:mt-16 md:grid-cols-2 lg:grid-cols-3">
          {narrativeChapters.map((ch, i) => (
            <article
              key={ch.id}
              data-chapter
              className={`group rounded-2xl border border-dark-border bg-royal-navy/60 p-6 transition-colors duration-200 hover:border-champagne/60 md:p-7 ${i === 6 ? 'md:col-span-2 lg:col-span-1' : ''}`}
              style={{ transitionDelay: `${(i % 3) * 80}ms` }}
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-champagne">{ch.kicker}</p>
              <h3 className="mt-3 font-display text-xl font-bold leading-snug text-ivory">{ch.title}</h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-muted-light">{ch.copy}</p>
              <span className="mt-5 block h-px w-10 bg-champagne/70 transition-all duration-300 group-hover:w-16" aria-hidden="true" />
            </article>
          ))}
          <article className="flex flex-col justify-between rounded-2xl bg-champagne p-6 md:p-7">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-btn-primary-fg/70">Next step</p>
              <h3 className="mt-3 font-display text-xl font-bold leading-snug text-btn-primary-fg">Not sure where you fit?</h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-btn-primary-fg/80">Tell us your goal in one line — we’ll point you to the right service.</p>
            </div>
            <a href="#enquiry" className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-btn-primary-fg px-5 py-3 text-sm font-bold text-ivory transition-transform duration-150 hover:scale-[0.98]">
              Start an enquiry
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
