import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ArrowRight, Sparkles } from 'lucide-react';
import { heroContent } from '../../lib/config/content';

interface Props {
  ctaHref: string;
  ctaExternal: boolean;
}

export default function HeroHeadline({ ctaHref, ctaExternal }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const carouselWordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const subWordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const underlineRef = useRef<SVGPathElement>(null);
  const copyRef = useRef<HTMLParagraphElement>(null);
  const ctasRef = useRef<HTMLDivElement>(null);
  const trustRef = useRef<HTMLUListElement>(null);
  const [motionKey, setMotionKey] = useState(0);

  const supportingWords = heroContent.supportingLead.split(' ');

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => setMotionKey((k) => k + 1);
    mediaQuery.addEventListener('change', onMotionChange);

    const rm = mediaQuery.matches;

    const ctx = gsap.context(() => {
      const carouselEls = carouselWordRefs.current.filter((el): el is HTMLSpanElement => Boolean(el));
      const subWords = subWordRefs.current.filter((el): el is HTMLSpanElement => Boolean(el));

      if (rm) {
        // Reduced motion: keep BUILD. & GROW. fixed, hold COMPLY. static, calm opacity-only reveal for supporting copy
        if (carouselEls.length) {
          gsap.set(carouselEls[0], { autoAlpha: 1, yPercent: 0, rotateX: 0, clearProps: 'transform' });
          if (carouselEls.length > 1) {
            gsap.set(carouselEls.slice(1), { autoAlpha: 0, yPercent: 0, rotateX: 0, clearProps: 'transform' });
          }
        }

        const tl = gsap.timeline({ defaults: { ease: 'power1.out' } });

        if (eyebrowRef.current) {
          tl.fromTo(eyebrowRef.current, { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0);
        }
        if (subWords.length) {
          tl.fromTo(subWords, { opacity: 0 }, { opacity: 1, duration: 0.35, stagger: 0.03 }, 0.16);
        }
        if (underlineRef.current) {
          gsap.set(underlineRef.current, { strokeDasharray: 'none', strokeDashoffset: 0 });
        }
        if (copyRef.current) {
          tl.fromTo(copyRef.current, { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.24);
        }
        if (ctasRef.current) {
          tl.fromTo(
            ctasRef.current.children,
            { opacity: 0 },
            { opacity: 1, duration: 0.35, stagger: 0.05 },
            0.3,
          );
        }
        if (trustRef.current) {
          tl.fromTo(
            trustRef.current.children,
            { opacity: 0 },
            { opacity: 1, duration: 0.3, stagger: 0.03 },
            0.36,
          );
        }
        return;
      }

      // Continuous 3D vertical rotating word carousel on the middle accent word (every 2.5s)
      if (carouselEls.length > 1) {
        const wordInterval = 2.5;
        const transitionDuration = 0.72;
        const holdDuration = wordInterval - transitionDuration;

        gsap.set(carouselEls[0], {
          autoAlpha: 1,
          yPercent: 0,
          rotateX: 0,
          transformPerspective: 900,
          transformOrigin: '50% 50%',
        });
        gsap.set(carouselEls.slice(1), {
          autoAlpha: 0,
          yPercent: 108,
          rotateX: -78,
          transformPerspective: 900,
          transformOrigin: '50% 50%',
        });

        const carouselTl = gsap.timeline({ repeat: -1 });

        carouselEls.forEach((currentEl, idx) => {
          const nextEl = carouselEls[(idx + 1) % carouselEls.length];
          const at = idx * wordInterval + holdDuration;

          carouselTl.set(
            nextEl,
            {
              autoAlpha: 0,
              yPercent: 108,
              rotateX: -78,
              transformPerspective: 900,
              transformOrigin: '50% 50%',
            },
            at,
          );
          carouselTl.to(
            currentEl,
            {
              yPercent: -108,
              rotateX: 78,
              duration: transitionDuration,
              ease: 'power3.inOut',
            },
            at,
          );
          carouselTl.to(
            currentEl,
            {
              autoAlpha: 0,
              duration: transitionDuration * 0.72,
              ease: 'power2.in',
            },
            at,
          );
          carouselTl.to(
            nextEl,
            {
              yPercent: 0,
              rotateX: 0,
              duration: transitionDuration,
              ease: 'power3.inOut',
            },
            at,
          );
          carouselTl.to(
            nextEl,
            {
              autoAlpha: 1,
              duration: transitionDuration * 0.78,
              ease: 'power2.out',
            },
            at + transitionDuration * 0.18,
          );
        });
      }

      const tl = gsap.timeline({ delay: 0.08 });

      if (eyebrowRef.current) {
        tl.fromTo(
          eyebrowRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' },
          0,
        );
      }

      // Staggered masked word reveal for supporting headline
      if (subWords.length) {
        tl.fromTo(
          subWords,
          { opacity: 0, yPercent: 110 },
          {
            opacity: 1,
            yPercent: 0,
            duration: 0.62,
            stagger: 0.055,
            ease: 'power3.out',
          },
          0.46,
        );
      }

      if (underlineRef.current) {
        const len = underlineRef.current.getTotalLength();
        gsap.set(underlineRef.current, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(underlineRef.current, { strokeDashoffset: 0, duration: 0.72, ease: 'power2.out' }, 0.72);
      }

      if (copyRef.current) {
        tl.fromTo(
          copyRef.current,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' },
          0.66,
        );
      }

      if (ctasRef.current) {
        tl.fromTo(
          ctasRef.current.children,
          { opacity: 0, y: 18, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.58,
            stagger: 0.1,
            ease: 'power3.out',
          },
          0.82,
        );
      }

      if (trustRef.current) {
        tl.fromTo(
          trustRef.current.children,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.48,
            stagger: 0.06,
            ease: 'power2.out',
          },
          0.98,
        );
      }

      // Defer ScrollTrigger import so it doesn't block critical hero hydration
      let parallaxCancelled = false;
      let parallaxTween: gsap.core.Tween | undefined;
      const bindParallax = () => {
        if (parallaxCancelled || !wrapRef.current) return;
        const heroTrigger = wrapRef.current.closest('#hero') ?? document.getElementById('hero');
        if (!heroTrigger) return;
        import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => {
          if (parallaxCancelled || !wrapRef.current) return;
          gsap.registerPlugin(ScrollTrigger);
          parallaxTween = gsap.to(wrapRef.current, {
            y: -28,
            opacity: 0.35,
            ease: 'none',
            scrollTrigger: {
              trigger: heroTrigger,
              start: 'top top',
              end: 'bottom top',
              scrub: 1.2,
            },
          });
          ScrollTrigger.refresh();
        });
      };

      const w = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      let idleId: number | undefined;
      let timeoutId: number | undefined;
      if (w.requestIdleCallback) {
        idleId = w.requestIdleCallback(bindParallax, { timeout: 1200 });
      } else {
        timeoutId = window.setTimeout(bindParallax, 400);
      }

      return () => {
        parallaxCancelled = true;
        if (idleId !== undefined && w.cancelIdleCallback) w.cancelIdleCallback(idleId);
        if (timeoutId !== undefined) window.clearTimeout(timeoutId);
        parallaxTween?.scrollTrigger?.kill();
        parallaxTween?.kill();
      };
    }, wrapRef);

    return () => {
      mediaQuery.removeEventListener('change', onMotionChange);
      ctx.revert();
    };
  }, [motionKey]);

  return (
    <div ref={wrapRef} className="relative z-10 mx-auto max-w-2xl text-center lg:mx-0 lg:max-w-none lg:text-left">
      {/* Eyebrow Badge */}
      <div
        ref={eyebrowRef}
        className="mb-4 inline-flex items-center gap-2 rounded-full border border-champagne/35 bg-midnight/65 px-3.5 py-1.5 backdrop-blur-md lg:mb-[clamp(1rem,1.25vw,2.25rem)] lg:gap-2.5 lg:px-[clamp(1rem,1vw,1.75rem)] lg:py-[clamp(0.4rem,0.45vw,0.8rem)]"
      >
        <span
          className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-champagne lg:h-[clamp(0.45rem,0.45vw,0.85rem)] lg:w-[clamp(0.45rem,0.45vw,0.85rem)]"
          aria-hidden="true"
        />
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-bright lg:text-[clamp(0.6875rem,0.68vw,1.35rem)]">
          {heroContent.eyebrow}
        </span>
      </div>

      {/* Monumental Display Typography */}
      <h1 className="font-display font-extrabold tracking-[-0.04em] leading-[0.94] select-none">
        <span className="block py-[0.06em]">
          <span
            className="inline-block whitespace-nowrap text-[clamp(1.85rem,9.1vw,4.35rem)] text-ivory lg:text-[clamp(2.65rem,4.25vw,10.25rem)]"
            style={{ textShadow: 'var(--theme-hero-text-shadow)' }}
          >
            {heroContent.headlinePrefix}
          </span>
        </span>
        <span className="block overflow-y-clip py-[0.06em]" aria-live="off">
          <span className="grid justify-items-center lg:justify-items-start">
            {heroContent.headlineAccentWords.map((word, idx) => (
              <span
                key={word}
                ref={(el) => {
                  carouselWordRefs.current[idx] = el;
                }}
                style={{
                  gridArea: '1 / 1',
                  ...(idx === 0 ? {} : { opacity: 0, visibility: 'hidden' }),
                }}
                className="hero-accent-gradient inline-block whitespace-nowrap text-[clamp(1.85rem,9.1vw,4.35rem)] will-change-transform lg:text-[clamp(2.65rem,4.25vw,10.25rem)]"
              >
                {word}
              </span>
            ))}
          </span>
        </span>
        <span className="block py-[0.06em]">
          <span
            className="inline-block whitespace-nowrap text-[clamp(1.85rem,9.1vw,4.35rem)] text-ivory/95 lg:text-[clamp(2.65rem,4.25vw,10.25rem)]"
            style={{ textShadow: 'var(--theme-hero-text-shadow)' }}
          >
            {heroContent.headlineSuffix}
          </span>
        </span>
      </h1>

      {/* Editorial Supporting Headline & Subcopy */}
      <div className="mt-4 lg:mt-[clamp(1rem,1.35vw,2.5rem)]">
        <p className="text-[clamp(1.15rem,4.8vw,1.65rem)] font-semibold tracking-tight text-ivory/95 lg:text-[clamp(1.35rem,1.45vw,3.35rem)]">
          {supportingWords.map((word, idx) => (
            <span key={word} className="mr-[0.26em] inline-block overflow-y-clip py-[0.04em] align-bottom">
              <span
                ref={(el) => {
                  subWordRefs.current[idx] = el;
                }}
                className="inline-block"
              >
                {word}
              </span>
            </span>
          ))}
          <span className="relative inline-block align-bottom">
            <span className="inline-block overflow-y-clip py-[0.04em] align-bottom">
              <span
                ref={(el) => {
                  subWordRefs.current[supportingWords.length] = el;
                }}
                className="inline-block font-serif text-[1.22em] italic font-bold text-gold-bright"
              >
                {heroContent.supportingAccent}
              </span>
            </span>
            <svg
              className="pointer-events-none absolute -bottom-1.5 left-0 h-2.5 w-full text-champagne lg:-bottom-[0.18em] lg:h-[0.28em]"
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
        <p
          ref={copyRef}
          className="mx-auto mt-3 max-w-xl px-1 text-sm leading-relaxed text-ivory/85 sm:text-base lg:mx-0 lg:mt-[clamp(0.75rem,0.9vw,1.75rem)] lg:max-w-[44ch] lg:px-0 lg:text-[clamp(0.95rem,0.92vw,2rem)]"
        >
          {heroContent.subcopy}
        </p>
      </div>

      {/* Clear Conversion CTAs */}
      <div
        ref={ctasRef}
        className="mt-5 flex flex-col items-center justify-center gap-3 px-1 sm:flex-row lg:mt-[clamp(1.35rem,1.65vw,3rem)] lg:flex-wrap lg:items-stretch lg:justify-start lg:gap-[clamp(0.75rem,0.85vw,1.5rem)] lg:px-0"
      >
        <a
          href={ctaHref}
          {...(ctaExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className="btn-primary btn-shimmer w-full sm:w-auto sm:min-w-[215px] lg:min-h-[clamp(48px,3vw,84px)] lg:min-w-0 lg:rounded-[clamp(0.75rem,0.7vw,1.35rem)] lg:px-[clamp(1.25rem,1.4vw,2.75rem)] lg:py-[clamp(0.75rem,0.8vw,1.6rem)] text-[15px] lg:text-[clamp(0.9rem,0.85vw,1.75rem)]"
          data-track="whatsapp-hero"
        >
          <Sparkles className="h-4 w-4 shrink-0 lg:h-[clamp(1rem,1vw,1.75rem)] lg:w-[clamp(1rem,1vw,1.75rem)]" aria-hidden="true" />
          <span>{heroContent.primaryCta.label}</span>
        </a>
        <a
          href={heroContent.secondaryCta.href}
          className="btn-secondary group w-full sm:w-auto sm:min-w-[195px] lg:min-h-[clamp(48px,3vw,84px)] lg:min-w-0 lg:rounded-[clamp(0.75rem,0.7vw,1.35rem)] lg:px-[clamp(1.15rem,1.3vw,2.5rem)] lg:py-[clamp(0.75rem,0.8vw,1.6rem)] text-[15px] lg:text-[clamp(0.9rem,0.85vw,1.75rem)]"
        >
          <span>{heroContent.secondaryCta.label}</span>
          <ArrowRight
            className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1 lg:h-[clamp(1rem,1vw,1.75rem)] lg:w-[clamp(1rem,1vw,1.75rem)]"
            aria-hidden="true"
          />
        </a>
      </div>

      {/* Trust Micro-Principles */}
      <ul
        ref={trustRef}
        aria-label="Service principles"
        className="mx-auto mt-5 grid max-w-xl grid-cols-1 gap-x-4 gap-y-1.5 rounded-2xl border border-champagne/20 bg-midnight/60 px-4 py-2.5 text-xs font-medium text-ivory/85 backdrop-blur-md sm:grid-cols-2 lg:mx-0 lg:mt-[clamp(1.35rem,1.65vw,3rem)] lg:max-w-none lg:gap-x-[clamp(1rem,1.1vw,2rem)] lg:gap-y-[clamp(0.45rem,0.5vw,1rem)] lg:rounded-[clamp(1rem,0.9vw,1.75rem)] lg:px-[clamp(1rem,1.1vw,2.2rem)] lg:py-[clamp(0.7rem,0.75vw,1.5rem)] lg:text-[clamp(0.75rem,0.72vw,1.45rem)]"
      >
        {heroContent.trustPoints.map((pt) => (
          <li key={pt} className="flex items-center justify-center gap-2 lg:justify-start lg:gap-[clamp(0.5rem,0.55vw,1rem)]">
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-champagne lg:h-[clamp(0.375rem,0.38vw,0.75rem)] lg:w-[clamp(0.375rem,0.38vw,0.75rem)]"
              aria-hidden="true"
            />
            <span>{pt}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
