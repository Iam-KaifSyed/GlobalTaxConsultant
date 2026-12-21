import { useMemo, useState } from 'react';
import { ArrowRight, CornerUpLeft, FileCheck2, RotateCcw, Search } from 'lucide-react';
import { categories, getServiceImagePath, services, type ServiceCategory } from '../../lib/services';
import { prefillEnquiry } from '../../lib/prefillEnquiry';
import { WhatsAppCardLink } from '../ui/WhatsAppIcon';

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
                            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-light-border bg-white p-1.5 shadow-subtle transition-transform duration-300 group-hover:scale-105 sm:h-16 sm:w-16"
                            aria-hidden="true"
                          >
                            <img
                              src={getServiceImagePath(s.slug)}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full select-none object-contain"
                            />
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

                        <h3 className="mt-4 font-display text-xl font-bold leading-snug text-heading transition-colors group-hover:text-dark-gold-text">
                          {s.title}
                        </h3>
                        <p className="mt-1 text-sm font-semibold text-ink/80">{s.tagline}</p>
                        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted-dark">
                          {s.description}
                        </p>
                      </div>

                      <div className="relative z-10 mt-4 flex items-center justify-between gap-2 border-t border-light-border/70 pt-4">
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
                            className="inline-flex min-h-[28px] items-center gap-1 py-1 text-sm font-bold text-heading hover:text-dark-gold-text hover:underline"
                          >
                            <span>Full guide</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </a>
                          <span className="sr-only">
                            {isFlipped
                              ? 'Showing document checklist. Press Enter to flip back.'
                              : 'Press Enter to flip for typical documents and quick enquiry.'}
                          </span>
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
