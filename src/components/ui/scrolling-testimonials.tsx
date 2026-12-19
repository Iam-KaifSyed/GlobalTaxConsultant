"use client";

import * as React from 'react';
import { Star } from 'lucide-react';
import { cn } from '../../lib/utils';

// ─── Types ────────────────────────────────────────────────────────────────────

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  role: string;
  company?: string;
  avatar?: string;
  rating?: number;
};

export interface ScrollingTestimonialsProps {
  testimonials: Testimonial[];
  /** Number of columns (clamped per breakpoint: 1 → mobile, 2 → tablet, 3 → desktop). */
  columns?: 1 | 2 | 3;
  /** Base animation duration in ms — acts as the speed for column 0. */
  speed?: number;
  /** Per-column durations; overrides `speed` for each index provided. */
  columnSpeeds?: number[];
  /** Per-column reverse flags. `true` = scroll upward (default direction reversed). */
  reverseColumns?: boolean[];
  /** Pause animation while the user hovers a column. */
  pauseOnHover?: boolean;
  /** Render the badge / title / subtitle header above the wall. */
  showHeader?: boolean;
  badge?: string;
  title?: string;
  subtitle?: string;
  /** Section background color. Defaults to `var(--color-midnight)`. */
  backgroundColor?: string;
  /** Card background. Defaults to a subtle theme-matched navy surface. */
  cardBackground?: string;
  /** Card border color. */
  borderColor?: string;
  /** Primary text color. */
  textColor?: string;
  /** Muted / secondary text color. */
  mutedTextColor?: string;
  /** Avatar diameter in px. */
  avatarSize?: number;
  /** Render star ratings when `testimonial.rating` is set. */
  showStars?: boolean;
  /** Gradient top/bottom fade masks. */
  fadeMask?: boolean;
  /** Optional section id for anchor links. */
  id?: string;
  className?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

function nameInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0] ?? '')
    .join('')
    .toUpperCase();
}

function nameHue(name: string): number {
  return name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360;
}

// ─── Star rating ──────────────────────────────────────────────────────────────

function StarRating({ rating }: { rating: number }) {
  const clamped = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <div className="flex gap-0.5" role="img" aria-label={`${clamped} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className="size-3.5"
          aria-hidden="true"
          style={{
            fill: i < clamped ? 'var(--color-champagne, #f59e0b)' : 'none',
            stroke:
              i < clamped
                ? 'var(--color-champagne, #f59e0b)'
                : 'color-mix(in srgb, var(--color-muted-light, #94a3b8) 38%, transparent)',
          }}
        />
      ))}
    </div>
  );
}

// ─── Avatar ───────────────────────────────────────────────────────────────────

function AvatarEl({ src, name, size }: { src?: string; name: string; size: number }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        loading="lazy"
        decoding="async"
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          objectFit: 'cover',
          flexShrink: 0,
        }}
      />
    );
  }

  const hue = nameHue(name);

  return (
    <div
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: `oklch(0.46 0.13 ${hue})`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: Math.round(size * 0.36),
        fontWeight: 600,
        color: '#fff',
        flexShrink: 0,
        letterSpacing: '-0.02em',
        userSelect: 'none',
      }}
    >
      {nameInitials(name)}
    </div>
  );
}

// ─── Testimonial card ─────────────────────────────────────────────────────────

function TestimonialCard({
  item,
  cardBackground,
  borderColor,
  textColor,
  mutedTextColor,
  avatarSize,
  showStars,
}: {
  item: Testimonial;
  cardBackground?: string;
  borderColor?: string;
  textColor?: string;
  mutedTextColor?: string;
  avatarSize: number;
  showStars: boolean;
}) {
  return (
    <article
      className="flex flex-col gap-3 rounded-2xl p-4 transition-colors duration-200 hover:border-champagne/45 sm:p-5"
      style={{
        background:
          cardBackground ??
          'color-mix(in srgb, var(--color-royal-navy, #111b2b) 82%, transparent)',
        border: `1px solid ${borderColor ?? 'var(--color-dark-border, rgba(255,255,255,0.08))'}`,
        boxShadow: '0 1px 10px rgba(0,0,0,0.22), 0 0 0 1px rgba(255,255,255,0.03) inset',
      }}
    >
      {showStars && typeof item.rating === 'number' && <StarRating rating={item.rating} />}

      <p
        className="text-sm leading-relaxed sm:text-[15px]"
        style={{ color: textColor ?? 'var(--color-ivory, #f7f4ed)' }}
      >
        &ldquo;{item.quote}&rdquo;
      </p>

      <div className="flex items-center gap-3 pt-0.5">
        <AvatarEl src={item.avatar} name={item.name} size={avatarSize} />
        <div className="min-w-0">
          <p
            className="truncate text-sm font-semibold leading-snug"
            style={{ color: textColor ?? 'var(--color-ivory, #f7f4ed)' }}
          >
            {item.name}
          </p>
          <p
            className="truncate text-xs leading-snug"
            style={{
              color:
                mutedTextColor ?? 'var(--color-muted-light, rgba(255,255,255,0.55))',
            }}
          >
            {item.role}
            {item.company ? ` · ${item.company}` : ''}
          </p>
        </div>
      </div>
    </article>
  );
}

// ─── Single scrolling column ──────────────────────────────────────────────────

function ScrollColumn({
  items,
  duration,
  reverse,
  pauseOnHover,
  active,
  cardBackground,
  borderColor,
  textColor,
  mutedTextColor,
  avatarSize,
  showStars,
}: {
  items: Testimonial[];
  duration: number;
  reverse: boolean;
  pauseOnHover: boolean;
  active: boolean;
  cardBackground?: string;
  borderColor?: string;
  textColor?: string;
  mutedTextColor?: string;
  avatarSize: number;
  showStars: boolean;
}) {
  const [hovered, setHovered] = React.useState(false);
  const reduced = usePrefersReducedMotion();

  // Ensure each half-track has at least 4 cards so the column never shows an
  // empty gap during translateY(-50%) when a column receives only 2–3 items.
  const doubled = React.useMemo(() => {
    if (items.length === 0) return [];
    const repeatFactor = items.length < 4 ? Math.ceil(4 / items.length) : 1;
    const halfTrack: Testimonial[] = [];
    for (let r = 0; r < repeatFactor; r++) {
      halfTrack.push(...items);
    }
    return [...halfTrack, ...halfTrack];
  }, [items]);

  if (doubled.length === 0) return null;

  return (
    <div
      className="h-full overflow-hidden"
      onMouseEnter={() => pauseOnHover && setHovered(true)}
      onMouseLeave={() => pauseOnHover && setHovered(false)}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          animation: reduced
            ? 'none'
            : `${reverse ? 'nexus-st-rev' : 'nexus-st-fwd'} ${duration}ms linear infinite`,
          animationPlayState: hovered || !active ? 'paused' : 'running',
          willChange: reduced || !active ? 'auto' : 'transform',
        }}
      >
        {doubled.map((item, i) => (
          <TestimonialCard
            key={`${item.id}-${i}`}
            item={item}
            cardBackground={cardBackground}
            borderColor={borderColor}
            textColor={textColor}
            mutedTextColor={mutedTextColor}
            avatarSize={avatarSize}
            showStars={showStars}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function ScrollingTestimonials({
  testimonials,
  columns = 3,
  speed = 35000,
  columnSpeeds,
  reverseColumns = [],
  pauseOnHover = true,
  showHeader = true,
  badge = 'Testimonials',
  title = 'Loved by teams worldwide',
  subtitle = 'Join thousands of teams shipping beautiful products faster.',
  backgroundColor,
  cardBackground,
  borderColor,
  textColor,
  mutedTextColor,
  avatarSize = 40,
  showStars = true,
  fadeMask = true,
  id = 'testimonials',
  className,
}: ScrollingTestimonialsProps) {
  // Pause scrolling columns whenever the section is offscreen or tab is hidden
  const sectionRef = React.useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = React.useState(false);
  const [tabVisible, setTabVisible] = React.useState(true);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    setTabVisible(!document.hidden);

    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return () => document.removeEventListener('visibilitychange', onVisibility);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsVisible(entry.isIntersecting);
      },
      { rootMargin: '120px 0px' },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const isActive = isVisible && tabVisible;

  // Round-robin distribution across columns
  const cols = React.useMemo<Testimonial[][]>(() => {
    const buckets: Testimonial[][] = Array.from({ length: columns }, () => []);
    testimonials.forEach((t, i) => buckets[i % columns].push(t));
    return buckets;
  }, [testimonials, columns]);

  if (testimonials.length === 0) return null;

  const bg = backgroundColor ?? 'var(--color-midnight, #080d16)';
  const headingId = id ? `${id}-heading` : undefined;

  return (
    <>
      {/* Keyframes injected once per mount — unique names prevent collisions. */}
      <style>{`
        @keyframes nexus-st-fwd {
          from { transform: translateY(0); }
          to   { transform: translateY(-50%); }
        }
        @keyframes nexus-st-rev {
          from { transform: translateY(-50%); }
          to   { transform: translateY(0); }
        }
      `}</style>

      <section
        ref={sectionRef}
        id={id}
        aria-labelledby={showHeader && title ? headingId : undefined}
        className={cn(
          'relative z-20 w-full overflow-hidden border-t border-champagne/20 py-20 md:py-24',
          className,
        )}
        style={{ background: bg }}
      >
        {/* ── Header ─────────────────────────────────────────────────────── */}
        {showHeader && (
          <div className="relative z-10 mx-auto mb-14 max-w-2xl px-4 text-center">
            {badge && (
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-champagne/30 bg-royal-navy/65 px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-bright">
                {badge}
              </span>
            )}
            {title && (
              <h2
                id={headingId}
                className="mt-3 text-balance font-display text-3xl font-extrabold tracking-tight text-ivory sm:text-4xl md:text-5xl"
                style={textColor ? { color: textColor } : undefined}
              >
                {title}
              </h2>
            )}
            {subtitle && (
              <p
                className="mt-4 text-balance text-base leading-relaxed"
                style={{
                  color: mutedTextColor ?? 'var(--color-muted-light, #aeb9c7)',
                }}
              >
                {subtitle}
              </p>
            )}
          </div>
        )}

        {/* ── Scrolling wall ──────────────────────────────────────────────── */}
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Gradient fade masks — overlay positioned divs matching bg color */}
          {fadeMask && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28"
                style={{
                  background: `linear-gradient(to bottom, ${bg} 0%, transparent 100%)`,
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28"
                style={{
                  background: `linear-gradient(to top, ${bg} 0%, transparent 100%)`,
                }}
              />
            </>
          )}

          {/* Column grid — clips overflow so only 620px of each column shows */}
          <div
            className={cn(
              'grid gap-4 overflow-hidden',
              columns === 1 && 'grid-cols-1',
              columns === 2 && 'grid-cols-1 md:grid-cols-2',
              columns === 3 && 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
            )}
            style={{ height: 620 }}
          >
            {cols.map((items, i) => (
              <div
                key={i}
                className={cn(
                  'h-full',
                  i === 1 && 'hidden md:block',
                  i === 2 && 'hidden lg:block',
                )}
              >
                <ScrollColumn
                  items={items}
                  duration={columnSpeeds?.[i] ?? speed * (1 + i * 0.22)}
                  reverse={reverseColumns[i] ?? false}
                  pauseOnHover={pauseOnHover}
                  active={isActive}
                  cardBackground={cardBackground}
                  borderColor={borderColor}
                  textColor={textColor}
                  mutedTextColor={mutedTextColor}
                  avatarSize={avatarSize}
                  showStars={showStars}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export default ScrollingTestimonials;
