import { useMemo, useState } from 'react';
import { ArrowRight, CornerUpLeft, FileCheck2, RotateCcw, Search } from 'lucide-react';
import { categories, services, type ServiceCategory } from '../../lib/services';
import { prefillEnquiry } from '../../lib/prefillEnquiry';
import { WhatsAppCardLink } from '../ui/WhatsAppIcon';

const iconPaths: Record<string, string> = {
  FileText: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8',
  Receipt: 'M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z M8 7h8 M8 11h8 M8 15h5',
  Users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
  Building2: 'M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18 M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2 M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2 M10 6h4 M10 10h4 M10 14h4 M10 18h4',
  Briefcase: 'M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16 M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z',
  BadgeCheck: 'M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z M9 12l2 2 4-4',
  Award: 'M12 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12 M15.5 12.9 17 22l-5-3-5 3 1.5-9.1',
  UtensilsCrossed: 'm16 2-2.3 2.3a28.4 28.4 0 0 0-5.3 5.8 28.1 28.1 0 0 0-1.9 3.4L2 8 M5.8 2.5C4 4.2 4 7 5.8 8.5 m1.2 4.5-2.1-2.1a26.6 26.6 0 0 1 1.9-3.4L12 20.5a28.4 28.4 0 0 1 1 1.8',
  Store: 'm2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7 M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8 M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4 M2 7h20',
  HardHat: 'M10 10V6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4 M4 16a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z',
  ShieldCheck: 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z m-3 7 2 2 4-4',
  Globe2: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20 M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20 M2 12h20',
  Bike: 'M18.5 21a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7 M5.5 21a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7 M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2 M12 17.5V14l-3-3 4-3 2 3h2',
  MonitorSmartphone: 'M5 7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v12H5z M5 7h14 M9 21h6 M2 17v1a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-1',
  Usb: 'M10 7a1 1 0 1 0 0-2 1 1 0 0 0 0 2 M4 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2 M4.7 19.3 19 5 M21 3l-3 1 2 2Z M9.26 7.68 5 12l2 5 M10 14l5 2 3.5-3.5',
};

export default function ServicesExplorer() {
  const [active, setActive] = useState<ServiceCategory | 'All'>('All');
  const [query, setQuery] = useState('');
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((s) => {
      if (active !== 'All' && s.category !== active) return false;
      if (!q) return true;
      return [
        s.title,
        s.shortTitle,
        s.category,
        s.tagline,
        s.description,
        s.keywords.primary,
        s.keywords.supporting.join(' '),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [active, query]);

  const toggleFlip = (slug: string) => {
    setFlipped((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  return (
    <section
      id="services-explorer"
      className="section-pad relative z-20 bg-surface-alt"
      aria-label="Explore confirmed services"
    >
      <div className="container-site">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="eyebrow">Our Services</p>
            <h2
              data-reveal-heading
              className="mt-3 font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-heading sm:text-4xl md:text-5xl"
            >
              Every statutory pillar,{' '}
              <span className="font-serif text-[1.15em] italic font-bold text-dark-gold-text">
                clearly explained.
              </span>
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-dark md:text-lg">
              Click any card to flip for its document checklist, or open the complete service guide.
            </p>
          </div>
          <label className="relative w-full sm:w-80">
            <span className="sr-only">Search services</span>
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-dark"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Food, Labour, GST, MSME, Pvt Ltd, ISO…"
              className="min-h-[48px] w-full rounded-xl border border-light-border bg-surface pl-11 pr-4 py-3 text-[15px] text-ink shadow-subtle placeholder:text-muted-dark/60 focus:border-champagne focus:outline-none focus:ring-2 focus:ring-champagne/40"
            />
          </label>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Service categories">
          {(['All', ...categories] as const).map((cat) => {
            const count =
              cat === 'All' ? services.length : services.filter((s) => s.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active === cat}
                onClick={() => setActive(cat)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                  active === cat
                    ? 'bg-heading text-surface shadow-medium'
                    : 'border border-light-border bg-surface text-ink hover:border-champagne hover:text-dark-gold-text'
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
                    active === cat ? 'bg-surface/15 text-surface' : 'bg-surface-alt text-muted-dark'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {visible.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-light-border bg-surface p-8 text-center text-muted-dark" role="status">
            No service matches “{query}”. Try “GST”, “DSC”, “food” or “company” — or{' '}
            <a href="#enquiry" className="font-semibold text-dark-gold-text underline">
              ask us on the enquiry form
            </a>
            .
          </p>
        ) : (
          <ul className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Services">
            {visible.map((s) => {
              const isFlipped = !!flipped[s.slug];
              return (
                <li
                  key={s.slug}
                  className="[perspective:1200px]"
                  style={{ perspective: '1200px', WebkitPerspective: '1200px' }}
                >
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => toggleFlip(s.slug)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleFlip(s.slug);
                      }
                    }}
                    aria-label={`${s.title}. ${isFlipped ? 'Showing document checklist. Press Enter to flip back.' : 'Press Enter to flip for typical documents and quick enquiry.'}`}
                    className="flip-card-stage relative min-h-[365px] w-full cursor-pointer select-none transition-transform duration-700 [transform-style:preserve-3d]"
                    style={{
                      transformStyle: 'preserve-3d',
                      WebkitTransformStyle: 'preserve-3d',
                      transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                      WebkitTransform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                      transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
                    }}
                  >
                    {/* FRONT FACE */}
                    <div
                      data-active={!isFlipped ? 'true' : 'false'}
                      aria-hidden={isFlipped}
                      className="flip-card-face group absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-light-border bg-surface p-6 shadow-subtle hover:border-champagne hover:shadow-large"
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'rotateY(0deg) translateZ(1px)',
                        WebkitTransform: 'rotateY(0deg) translateZ(1px)',
                      }}
                    >
                      {/* Hover light shimmer */}
                      <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-champagne/10 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />

                      <div className="relative z-10">
                        <div className="flex items-start justify-between gap-3">
                          <span
                            className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-champagne/30 bg-midnight text-champagne transition-transform duration-300 group-hover:scale-110"
                            aria-hidden="true"
                          >
                            <svg
                              width="22"
                              height="22"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d={iconPaths[s.icon] ?? iconPaths.FileText} />
                            </svg>
                          </span>
                          <div className="flex flex-col items-end gap-1.5">
                            <span className="rounded-full border border-light-border bg-surface-alt px-3 py-1 text-right font-mono text-[10px] font-semibold uppercase leading-snug tracking-[0.12em] text-dark-gold-text">
                              {s.category}
                            </span>
                            {s.priority24h && (
                              <span className="badge-24h" title="24-hour* priority processing available">
                                <span className="badge-24h-dot" aria-hidden="true" />
                                <span>24 HOURS*</span>
                              </span>
                            )}
                          </div>
                        </div>

                        <h3 className="mt-5 font-display text-xl font-bold leading-snug text-heading transition-colors group-hover:text-dark-gold-text">
                          {s.title}
                        </h3>
                        <p className="mt-1 text-sm font-semibold text-ink/80">{s.tagline}</p>
                        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted-dark">
                          {s.description}
                        </p>
                      </div>

                      <div className="relative z-10 mt-5 flex items-center justify-between gap-2 border-t border-light-border/70 pt-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-alt px-3 py-1.5 text-xs font-semibold text-dark-gold-text transition-colors group-hover:bg-champagne/20">
                          <RotateCcw className="h-3.5 w-3.5 transition-transform duration-500 group-hover:rotate-180" aria-hidden="true" />
                          <span>Flip for docs</span>
                        </span>
                        <div className="flex items-center gap-2.5">
                          <WhatsAppCardLink
                            serviceName={s.title}
                            dataTrack={`whatsapp-card-${s.slug}`}
                            stopPropagation
                          />
                          <a
                            href={`/services/${s.slug}`}
                            onClick={(e) => e.stopPropagation()}
                            onKeyDown={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-sm font-bold text-heading hover:text-dark-gold-text hover:underline"
                          >
                            <span>Full guide</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </a>
                        </div>
                      </div>

                      {/* Bottom champagne line on hover */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-center scale-x-0 bg-gradient-to-r from-transparent via-champagne to-transparent transition-transform duration-500 group-hover:scale-x-100" />
                    </div>

                    {/* BACK FACE */}
                    <div
                      data-active={isFlipped ? 'true' : 'false'}
                      aria-hidden={!isFlipped}
                      className="flip-card-face absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-champagne/55 bg-midnight p-6 text-ivory shadow-large"
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg) translateZ(1px)',
                        WebkitTransform: 'rotateY(180deg) translateZ(1px)',
                      }}
                    >
                      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-champagne/15 blur-2xl" />

                      <div className="relative z-10">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-champagne">
                                Typical Documents
                              </p>
                              {s.priority24h && (
                                <span className="badge-24h badge-24h--dark badge-24h--compact">
                                  <span className="badge-24h-dot" aria-hidden="true" />
                                  <span>24 HOURS*</span>
                                </span>
                              )}
                            </div>
                            <p className="mt-1 font-display text-lg font-bold text-ivory">
                              {s.title}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFlip(s.slug);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-champagne/30 bg-royal-navy px-2.5 py-1.5 text-xs font-semibold text-gold-bright transition-colors hover:bg-champagne hover:text-btn-primary-fg"
                            aria-label="Flip back to summary"
                          >
                            <CornerUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Flip</span>
                          </button>
                        </div>

                        <ul className="mt-4 space-y-1.5">
                          {s.documents.slice(0, 4).map((doc) => (
                            <li key={doc} className="flex items-start gap-2 text-xs leading-relaxed text-muted-light">
                              <FileCheck2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-champagne" aria-hidden="true" />
                              <span>{doc}</span>
                            </li>
                          ))}
                        </ul>

                        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-light">
                          Indicative checklist — confirmed on consultation
                        </p>
                      </div>

                      <div className="relative z-10 mt-4 flex items-center gap-2 border-t border-dark-border pt-3.5">
                        <a
                          href={`/services/${s.slug}`}
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => e.stopPropagation()}
                          className="inline-flex min-h-[40px] flex-1 items-center justify-center rounded-xl border border-champagne/40 bg-royal-navy/80 px-3 py-2 text-xs font-bold text-ivory transition-colors hover:border-champagne hover:text-gold-bright"
                        >
                          Full Guide →
                        </a>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            prefillEnquiry(s.title, `I would like guidance on ${s.title}.`);
                          }}
                          className="inline-flex min-h-[40px] flex-1 items-center justify-center rounded-xl bg-champagne px-3 py-2 text-xs font-bold text-btn-primary-fg transition-colors hover:bg-gold-bright"
                        >
                          Enquire Now
                        </button>
                        <WhatsAppCardLink
                          serviceName={s.title}
                          variant="dark"
                          dataTrack={`whatsapp-card-back-${s.slug}`}
                          stopPropagation
                        />
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
