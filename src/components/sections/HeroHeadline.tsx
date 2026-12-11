import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Sparkles } from 'lucide-react';
import { heroContent } from '../../lib/config/content';

gsap.registerPlugin(ScrollTrigger);

interface Props {
  ctaHref: string;
  ctaExternal: boolean;
}

export default function HeroHeadline({ ctaHref, ctaExternal }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const subRef = useRef<HTMLDivElement>(null);
  const underlineRef = useRef<SVGPathElement>(null);
  const ctasRef = useRef<HTMLDivElement>(null);
  const trustRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      const tl = gsap.timeline({ delay: 0.12 });

      if (eyebrowRef.current) {
        tl.fromTo(
          eyebrowRef.current,
          rm ? { opacity: 0, y: -8 } : { opacity: 0, y: -16, filter: 'blur(6px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: rm ? 0.45 : 0.65, ease: 'power3.out' },
          0,
        );
      }

      mm.add(
        {
          isMobile: '(max-width: 767px)',
          isDesktop: '(min-width: 768px)',
        },
        (context) => {
          const { isDesktop } = context.conditions as { isDesktop: boolean };
          lineRefs.current.forEach((el, idx) => {
            if (!el) return;
            gsap.fromTo(
              el,
              rm
                ? { opacity: 0, y: 20 }
                : isDesktop
                  ? {
                      opacity: 0,
                      y: 72,
                      rotationX: -28,
                      filter: 'blur(8px)',
                      transformPerspective: 1000,
                      transformOrigin: 'center bottom',
                    }
                  : { opacity: 0, y: 34, filter: 'blur(5px)' },
              {
                opacity: 1,
                y: 0,
                rotationX: 0,
                filter: 'blur(0px)',
                duration: rm ? 0.5 : isDesktop ? 0.85 : 0.62,
                delay: 0.24 + idx * 0.14,
                ease: 'power3.out',
              },
            );
          });
        },
      );

      if (subRef.current) {
        tl.fromTo(
          subRef.current,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.75, ease: 'power2.out' },
          0.55,
        );
      }

      if (underlineRef.current) {
        const len = underlineRef.current.getTotalLength();
        gsap.set(underlineRef.current, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(underlineRef.current, { strokeDashoffset: 0, duration: 0.85, ease: 'power2.out' }, 0.78);
      }

      if (ctasRef.current) {
        tl.fromTo(
          ctasRef.current.children,
          { opacity: 0, y: 20, scale: 0.94 },
          { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.1, ease: 'back.out(1.4)' },
          0.75,
        );
      }

      if (trustRef.current) {
        tl.fromTo(
          trustRef.current.children,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.07, ease: 'power2.out' },
          0.95,
        );
      }

      // Smooth upward parallax drift as visitor scrolls past Hero
      if (wrapRef.current) {
        const heroTrigger = wrapRef.current.closest('#hero') ?? document.getElementById('hero');
        if (heroTrigger) {
          gsap.to(wrapRef.current, {
            y: 56,
            opacity: 0.35,
            ease: 'none',
            scrollTrigger: {
              trigger: heroTrigger,
              start: 'top top',
              end: 'bottom top',
              scrub: 1.2,
            },
          });
        }
      }
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapRef} className="relative z-10 mx-auto max-w-6xl text-center">
      {/* Eyebrow Badge */}
      <div
        ref={eyebrowRef}
        className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-champagne/35 bg-midnight/65 px-4 py-1.5 backdrop-blur-md md:mb-5 md:px-5 md:py-2"
      >
        <span className="h-2 w-2 animate-pulse rounded-full bg-champagne" aria-hidden="true" />
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-bright md:text-xs">
          {heroContent.eyebrow}
        </span>
      </div>

      {/* Monumental Full-Width Display Typography */}
      <h1 className="font-display font-extrabold tracking-[-0.035em] leading-[0.89] select-none">
        {heroContent.headlineLines.map((word, idx) => (
          <span key={word} className="block overflow-hidden px-1 py-0.5 md:py-1">
            <span
              ref={(el) => {
                lineRefs.current[idx] = el;
              }}
              className={`inline-block text-[clamp(2.2rem,10.2vw,3.5rem)] sm:text-[clamp(3.6rem,10.4vw,6.2rem)] lg:text-[clamp(5.2rem,9.8vw,8.4rem)] ${
                idx === 1 ? 'text-gold-gradient' : idx === 2 ? 'text-ivory/95' : 'text-ivory'
              }`}
              style={{ textShadow: 'var(--theme-hero-text-shadow)' }}
            >
              {word}
            </span>
          </span>
        ))}
      </h1>

      {/* Editorial Supporting Headline */}
      <div ref={subRef} className="mt-4 md:mt-5">
        <p className="text-xl font-semibold tracking-tight text-ivory/95 sm:text-2xl md:text-[34px]">
          {heroContent.supportingLead}{' '}
          <span className="relative inline-block font-serif text-[1.22em] italic font-bold text-gold-bright">
            {heroContent.supportingAccent}
            <svg
              className="absolute -bottom-1.5 left-0 h-2.5 w-full text-champagne"
              viewBox="0 0 140 12"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                ref={underlineRef}
                d="M2,9 Q70,1 138,8"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </span>
        </p>
        <p className="mx-auto mt-3 max-w-2xl px-2 text-sm leading-relaxed text-ivory/85 sm:text-base md:text-lg">
          {heroContent.subcopy}
        </p>
      </div>

      {/* Clear Conversion CTAs */}
      <div ref={ctasRef} className="mt-6 flex flex-col items-center justify-center gap-3.5 px-2 sm:flex-row md:mt-7 md:gap-4">
        <a
          href={ctaHref}
          {...(ctaExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className="btn-primary btn-shimmer w-full sm:w-auto sm:min-w-[235px] text-base"
          data-track="whatsapp-hero"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>{heroContent.primaryCta.label}</span>
        </a>
        <a
          href={heroContent.secondaryCta.href}
          className="btn-secondary group w-full sm:w-auto sm:min-w-[215px] text-base"
        >
          <span>{heroContent.secondaryCta.label}</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
        </a>
      </div>

      {/* Trust Micro-Principles */}
      <ul
        ref={trustRef}
        aria-label="Service principles"
        className="mx-auto mt-6 grid max-w-4xl grid-cols-1 gap-x-5 gap-y-2 rounded-2xl border border-champagne/20 bg-midnight/60 px-5 py-3 text-xs font-medium text-ivory/85 backdrop-blur-md sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center lg:justify-center lg:gap-x-7"
      >
        {heroContent.trustPoints.map((pt) => (
          <li key={pt} className="flex items-center justify-center gap-2 whitespace-nowrap">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-champagne" aria-hidden="true" />
            <span>{pt}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
