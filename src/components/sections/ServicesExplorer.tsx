import { useMemo, useState } from 'react';
import { categories, services, type ServiceCategory } from '../../lib/services';

const iconPaths: Record<string, string> = {
  FileText: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8',
  Receipt: 'M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z M8 7h8 M8 11h8 M8 15h5',
  Users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
  Building2: 'M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18 M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2 M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2 M10 6h4 M10 10h4 M10 14h4 M10 18h4',
  Award: 'M12 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12 M15.5 12.9 17 22l-5-3-5 3 1.5-9.1',
  UtensilsCrossed: 'm16 2-2.3 2.3a28.4 28.4 0 0 0-5.3 5.8 28.1 28.1 0 0 0-1.9 3.4L2 8 M5.8 2.5C4 4.2 4 7 5.8 8.5 m1.2 4.5-2.1-2.1a26.6 26.6 0 0 1 1.9-3.4L12 20.5a28.4 28.4 0 0 1 1 1.8',
  Store: 'm2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7 M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8 M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4 M2 7h20',
  HardHat: 'M10 10V6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4 M4 16a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z',
  ShieldCheck: 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z m-3 7 2 2 4-4',
  Globe2: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20 M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20 M2 12h20',
  Bike: 'M18.5 21a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7 M5.5 21a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7 M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2 M12 17.5V14l-3-3 4-3 2 3h2',
  MonitorSmartphone: 'M5 7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v12H5z M5 7h14 M9 21h6 M2 17v1a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-1',
};

export default function ServicesExplorer() {
  const [active, setActive] = useState<ServiceCategory | 'All'>('All');
  const [query, setQuery] = useState('');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((s) => {
      if (active !== 'All' && s.category !== active) return false;
      if (!q) return true;
      return `${s.title} ${s.tagline} ${s.description}`.toLowerCase().includes(q);
    });
  }, [active, query]);

  return (
    <section id="services-explorer" className="section-pad bg-ivory" aria-label="Explore services">
      <div className="container-site">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="eyebrow">What we do</p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-midnight md:text-[42px]" style={{ textWrap: 'balance' }}>
              Services, explained plainly
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-dark md:text-lg">
              Twelve confirmed services. Pick a category or search — every card opens a full guide with eligibility, documents and process.
            </p>
          </div>
          <label className="w-full sm:w-72">
            <span className="sr-only">Search services</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search services…"
              className="min-h-[48px] w-full rounded-lg border border-light-border bg-white px-4 py-3 text-[15px] text-ink placeholder:text-muted-dark/60 focus:border-champagne focus:outline-none focus:ring-2 focus:ring-champagne/40"
            />
          </label>
        </div>

        <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Service categories">
          {(['All', ...categories] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active === cat}
              onClick={() => setActive(cat)}
              className={`min-h-[44px] rounded-lg px-4 py-2.5 text-sm font-semibold transition-all duration-150 ${active === cat ? 'bg-midnight text-ivory shadow-subtle' : 'border border-light-border bg-white text-ink hover:border-midnight'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-light-border bg-white p-8 text-center text-muted-dark" role="status">
            No service matches “{query}”. Try “GST”, “food” or “company” — or{' '}
            <a href="#enquiry" className="font-semibold text-dark-gold-text underline">ask us on the enquiry form</a>.
          </p>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Services">
            {visible.map((s) => (
              <li key={s.slug}>
                <a
                  href={`/services/${s.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-light-border bg-white p-6 transition-all duration-150 hover:-translate-y-0.5 hover:border-champagne hover:shadow-medium"
                >
                  <span className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-ivory text-dark-gold-text transition-colors group-hover:bg-champagne group-hover:text-midnight" aria-hidden="true">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d={iconPaths[s.icon] ?? iconPaths.FileText} />
                    </svg>
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-dark-gold-text">{s.category}</span>
                  <span className="mt-1.5 font-display text-lg font-bold leading-snug text-ink">{s.title}</span>
                  <span className="mt-1 text-sm font-medium text-muted-dark">{s.tagline}</span>
                  <span className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-dark">{s.description}</span>
                  <span className="mt-4 pt-1 text-sm font-bold text-dark-gold-text group-hover:underline">View guide →</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
