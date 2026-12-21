import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ArrowRight, Clock, Sparkles } from 'lucide-react';
import { heroContent } from '../../lib/config/content';

interface Props {
  ctaHref: string;
  ctaExternal: boolean;
}

export default function HeroHeadline({ ctaHref, ctaExternal }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const questionRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const taglineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const underlineRef = useRef<SVGPathElement>(null);
  const priorityRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLParagraphElement>(null);
  const ctasRef = useRef<HTMLDivElement>(null);
  const [motionKey, setMotionKey] = useState(0);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => setMotionKey((k) => k + 1);
    mediaQuery.addEventListener('change', onMotionChange);

    const rm = mediaQuery.matches;

    const ctx = gsap.context(() => {
      const questionEls = questionRefs.current.filter((el): el is HTMLSpanElement => Boolean(el));
      const taglineEls = taglineRefs.current.filter((el): el is HTMLSpanElement => Boolean(el));

      if (rm) {
        if (questionEls.length) {
          gsap.set(questionEls[0], { autoAlpha: 1, yPercent: 0, rotateX: 0, clearProps: 'transform' });
          if (questionEls.length > 1) {
            gsap.set(questionEls.slice(1), { autoAlpha: 0, yPercent: 0, rotateX: 0, clearProps: 'transform' });
          }
        }
        if (taglineEls.length) {
          gsap.set(taglineEls[0], { autoAlpha: 1, y: 0, clearProps: 'transform' });
          if (taglineEls.length > 1) {
            gsap.set(taglineEls.slice(1), { autoAlpha: 0, y: 0, clearProps: 'transform' });
          }
        }
        if (underlineRef.current) {
          gsap.set(underlineRef.current, { strokeDasharray: 'none', strokeDashoffset: 0 });
        }
        return;
      }

      // Smooth GSAP 3D rotateX masked reveal cycling through the 8 questions every 3 seconds
      let carouselTl: gsap.core.Timeline | undefined;
      if (questionEls.length > 1) {
        const slideInterval = 3.0;
        const transitionDuration = 0.78;
        const holdDuration = slideInterval - transitionDuration;

        gsap.set(questionEls[0], {
          autoAlpha: 1,
          yPercent: 0,
          rotateX: 0,
          transformPerspective: 1000,
          transformOrigin: '50% 50%',
        });
        gsap.set(questionEls.slice(1), {
          autoAlpha: 0,
          yPercent: 108,
          rotateX: -76,
          transformPerspective: 1000,
          transformOrigin: '50% 50%',
        });

        if (taglineEls.length) {
          gsap.set(taglineEls[0], { autoAlpha: 1, y: 0 });
          if (taglineEls.length > 1) {
            gsap.set(taglineEls.slice(1), { autoAlpha: 0, y: 10 });
          }
        }

        carouselTl = gsap.timeline({ repeat: -1 });

        questionEls.forEach((currentEl, idx) => {
          const nextEl = questionEls[(idx + 1) % questionEls.length];
          const at = idx * slideInterval + holdDuration;

          carouselTl!.set(
            nextEl,
            {
              autoAlpha: 0,
              yPercent: 108,
              rotateX: -76,
              transformPerspective: 1000,
              transformOrigin: '50% 50%',
            },
            at,
          );
          carouselTl!.to(
            currentEl,
            {
              yPercent: -108,
              rotateX: 76,
              duration: transitionDuration,
              ease: 'power3.inOut',
            },
            at,
          );
          carouselTl!.to(
            currentEl,
            {
              autoAlpha: 0,
              duration: transitionDuration * 0.68,
              ease: 'power2.in',
            },
            at,
          );
          carouselTl!.to(
            nextEl,
            {
              yPercent: 0,
              rotateX: 0,
              duration: transitionDuration,
              ease: 'power3.inOut',
            },
            at,
          );
          carouselTl!.to(
            nextEl,
            {
              autoAlpha: 1,
              duration: transitionDuration * 0.76,
              ease: 'power2.out',
            },
            at + transitionDuration * 0.16,
          );

          const currentTagline = taglineEls[idx];
          const nextTagline =
            taglineEls.length > 1 ? taglineEls[(idx + 1) % taglineEls.length] : undefined;
          if (currentTagline && nextTagline && currentTagline !== nextTagline) {
            carouselTl!.set(nextTagline, { autoAlpha: 0, y: 10 }, at);
            carouselTl!.to(
              currentTagline,
              {
                y: -6,
                autoAlpha: 0,
                duration: transitionDuration * 0.45,
                ease: 'power2.in',
              },
              at,
            );
            carouselTl!.to(
              nextTagline,
              {
                y: 0,
                autoAlpha: 1,
                duration: transitionDuration * 0.68,
                ease: 'power3.out',
              },
              at + transitionDuration * 0.22,
            );
          }
        });
      }

      // Pause continuous hero question rotation when offscreen or tab is hidden
      let heroVisible = true;
      const syncCarouselPlayback = () => {
        if (!carouselTl) return;
        if (heroVisible && !document.hidden) carouselTl.play();
        else carouselTl.pause();
      };
      const heroElForVis = wrapRef.current?.closest('#hero') ?? wrapRef.current;
      let heroIo: IntersectionObserver | undefined;
      if (carouselTl && heroElForVis && typeof IntersectionObserver !== 'undefined') {
        heroIo = new IntersectionObserver(
          (entries) => {
            if (entries[0]) {
              heroVisible = entries[0].isIntersecting;
              syncCarouselPlayback();
            }
          },
          { rootMargin: '80px 0px' },
        );
        heroIo.observe(heroElForVis);
      }
      document.addEventListener('visibilitychange', syncCarouselPlayback);

      // Gentle entrance motion without opacity: 0 traps so headline & CTAs remain immediately visible
      const tl = gsap.timeline({ delay: 0.06 });

      if (eyebrowRef.current) {
        tl.fromTo(
          eyebrowRef.current,
          { y: 8 },
          { y: 0, duration: 0.48, ease: 'power3.out' },
          0,
        );
      }

      if (underlineRef.current) {
        const len = underlineRef.current.getTotalLength();
        gsap.set(underlineRef.current, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(underlineRef.current, { strokeDashoffset: 0, duration: 0.78, ease: 'power2.out' }, 0.25);
      }

      if (priorityRef.current) {
        tl.fromTo(
          priorityRef.current,
          { y: 10 },
          { y: 0, duration: 0.52, ease: 'power3.out' },
          0.16,
        );
      }

      if (copyRef.current) {
        tl.fromTo(
          copyRef.current,
          { y: 10 },
          { y: 0, duration: 0.5, ease: 'power3.out' },
          0.24,
        );
      }

      if (ctasRef.current) {
        tl.fromTo(
          ctasRef.current.children,
          { y: 10 },
          {
            y: 0,
            duration: 0.48,
            stagger: 0.07,
            ease: 'power3.out',
          },
          0.32,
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
            y: -24,
            opacity: 0.4,
            ease: 'none',
            scrollTrigger: {
              trigger: heroTrigger,
              start: 'top top',
              end: 'bottom top',
              scrub: 1.2,
            },
          });
          parallaxTween.scrollTrigger?.refresh();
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
        heroIo?.disconnect();
        document.removeEventListener('visibilitychange', syncCarouselPlayback);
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
        className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-champagne/35 bg-midnight/65 px-3 py-1 backdrop-blur-md lg:mb-[clamp(0.7rem,0.95vw,1.6rem)] lg:gap-2.5 lg:px-[clamp(0.9rem,0.9vw,1.55rem)] lg:py-[clamp(0.34rem,0.38vw,0.68rem)]"
      >
        <span
          className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-champagne lg:h-[clamp(0.45rem,0.45vw,0.8rem)] lg:w-[clamp(0.45rem,0.45vw,0.8rem)]"
          aria-hidden="true"
        />
        <span className="font-mono text-[9.5px] font-semibold uppercase leading-tight tracking-[0.1em] text-gold-bright sm:text-[10px] sm:tracking-[0.14em] lg:text-[clamp(0.65rem,0.65vw,1.15rem)] lg:tracking-[0.16em]">
          {heroContent.eyebrow}
        </span>
      </div>

      {/* Compact Fixed-Height Rotating Question Hero Headline + Permanent Response */}
      <h1
        className="font-hero-serif font-bold tracking-normal text-ivory lg:font-display lg:font-extrabold lg:tracking-[-0.03em]"
        style={{ textShadow: 'var(--theme-hero-text-shadow)' }}
      >
        {/* Static SEO-friendly & screen-reader accessible primary topic */}
        <span className="sr-only">{heroContent.seoHeadline} </span>

        {/* Fixed-height masked 3D rotateX question stage (prevents layout shifts across all 8 questions) */}
        <span
          className="grid min-h-[3.75em] items-center justify-items-center overflow-y-clip py-[0.12em] text-[clamp(2.25rem,9vw,3rem)] font-bold leading-[1.16] tracking-normal [perspective:1000px] sm:min-h-[2.6em] lg:min-h-[3.42em] lg:justify-items-start lg:text-[clamp(1.95rem,2.65vw,4.15rem)] lg:font-extrabold lg:leading-[1.14] lg:tracking-[-0.03em]"
          aria-hidden="true"
        >
          {heroContent.rotatingQuestions.map((question, idx) => (
            <span
              key={question}
              ref={(el) => {
                questionRefs.current[idx] = el;
              }}
              style={{ gridArea: '1 / 1' }}
              className={`hero-question-text inline-block max-w-full text-balance will-change-transform ${
                idx === 0 ? '' : 'invisible opacity-0'
              }`}
            >
              {question}
            </span>
          ))}
        </span>

        {/* Permanent Response Below */}
        <span className="mt-1 block text-[clamp(1.375rem,5.6vw,1.625rem)] font-normal leading-[1.28] tracking-normal text-ivory/95 lg:mt-[0.18em] lg:text-[clamp(1.48rem,1.95vw,3.05rem)] lg:font-extrabold lg:leading-[1.15] lg:tracking-[-0.03em]">
          <span>{heroContent.headlineTailLead} </span>
          <span className="relative inline-block align-baseline">
            <span className="hero-champagne-accent inline-block pr-[0.06em] font-hero-serif text-[1.06em] italic font-normal tracking-normal lg:pr-0 lg:font-serif lg:text-[1.16em] lg:font-bold">
              {heroContent.headlineAccent}
            </span>
            <svg
              className="pointer-events-none absolute -bottom-1 left-0 h-2 w-full text-champagne/85 lg:-bottom-[0.14em] lg:h-[0.24em] lg:text-champagne"
              viewBox="0 0 140 12"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                ref={underlineRef}
                d="M2,9 Q70,1 138,8"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </span>
        </span>
      </h1>

      {/* Compact 24 HOURS* Priority Processing Highlight */}
      <div
        ref={priorityRef}
        className="mx-auto mt-2.5 max-w-md rounded-xl border border-champagne/35 bg-midnight/75 px-3 py-2 text-center shadow-medium backdrop-blur-md sm:max-w-lg lg:mx-0 lg:mt-[clamp(0.8rem,1vw,1.75rem)] lg:max-w-[52ch] lg:rounded-2xl lg:border-champagne/40 lg:p-3.5 lg:text-left"
      >
        {/* Mobile (<1024px): Compact 50%-height layout */}
        <div className="lg:hidden">
          <div className="flex flex-nowrap items-center justify-center gap-1 min-[360px]:gap-1.5">
            <span className="badge-24h badge-24h--dark shrink-0 !px-1.5 !py-0.5 !text-[9px] min-[360px]:!px-2 min-[360px]:!text-[9.5px] sm:!text-[10px]">
              <span className="badge-24h-dot" aria-hidden="true" />
              <Clock className="h-3 w-3 shrink-0 text-gold-bright" aria-hidden="true" />
              <span>{heroContent.priorityDuration}</span>
            </span>
            <span className="whitespace-nowrap font-mono text-[8px] font-semibold uppercase tracking-[0.01em] text-ivory/95 min-[360px]:text-[9.5px] min-[360px]:tracking-[0.04em] min-[390px]:text-[10px] min-[390px]:tracking-[0.07em]">
              {heroContent.priorityTagline}
            </span>
          </div>

          <nav
            className="mt-1 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-xs font-medium text-ivory/95"
            aria-label="24-hour priority processing services"
          >
            {heroContent.priorityServices.map((item, idx) => (
              <span key={item.href} className="inline-flex items-center gap-1.5">
                {idx > 0 && (
                  <span className="text-champagne/65" aria-hidden="true">
                    ·
                  </span>
                )}
                <a
                  href={item.href}
                  className="py-0.5 underline-offset-2 transition-colors hover:text-gold-bright hover:underline"
                >
                  {item.label.replace(/\s+(Licence|Registration)$/i, '')}
                </a>
              </span>
            ))}
          </nav>

          <p className="mt-1 text-center text-[11px] leading-snug text-muted-light">
            {heroContent.priorityFootnote}
          </p>
        </div>

        {/* Desktop (>=1024px): Preserved original priority card layout */}
        <div className="hidden lg:block">
          <div className="flex flex-wrap items-center justify-start gap-2">
            <span className="badge-24h badge-24h--dark !px-2.5 !py-1 !text-[11px]">
              <span className="badge-24h-dot" aria-hidden="true" />
              <Clock className="h-3.5 w-3.5 shrink-0 text-gold-bright" aria-hidden="true" />
              <span>{heroContent.priorityDuration}</span>
            </span>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ivory/95">
              {heroContent.priorityTagline}
            </span>
          </div>

          <ul
            className="mt-2 flex flex-wrap items-center justify-start gap-1.5"
            aria-label="24-hour priority processing services"
          >
            {heroContent.priorityServices.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="inline-flex min-h-[30px] items-center gap-1.5 rounded-lg border border-champagne/30 bg-royal-navy/80 px-2.5 py-1 text-xs font-semibold text-ivory transition-all duration-200 hover:border-champagne hover:bg-champagne hover:text-btn-primary-fg"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-champagne" aria-hidden="true" />
                  <span>{item.label}</span>
                </a>
              </li>
            ))}
          </ul>

          <p className="mt-1.5 text-left text-[11px] leading-snug text-muted-light">
            {heroContent.priorityFootnote}
          </p>
        </div>
      </div>

      {/* Supporting Dynamic Taglines (synchronized with rotating hero questions) */}
      <p
        ref={copyRef}
        className="mx-auto mt-2.5 grid min-h-[5.0em] max-w-xl items-start justify-items-center px-1 text-[13.5px] leading-relaxed text-ivory/85 sm:min-h-[3.4em] sm:text-[15px] lg:mx-0 lg:mt-[clamp(0.65rem,0.8vw,1.35rem)] lg:min-h-[4.9em] lg:max-w-[46ch] lg:justify-items-start lg:px-0 lg:text-[clamp(0.9rem,0.88vw,1.7rem)]"
      >
        {heroContent.rotatingTaglines.map((tagline, idx) => (
          <span
            key={tagline}
            ref={(el) => {
              taglineRefs.current[idx] = el;
            }}
            style={{ gridArea: '1 / 1' }}
            className={`inline-block max-w-full will-change-transform ${
              idx === 0 ? '' : 'invisible opacity-0'
            }`}
          >
            {tagline}
          </span>
        ))}
      </p>

      {/* Clear Conversion CTAs */}
      <div
        ref={ctasRef}
        className="mt-3 flex flex-col items-center justify-center gap-2 px-1 sm:flex-row lg:mt-[clamp(0.95rem,1.15vw,2rem)] lg:flex-wrap lg:items-stretch lg:justify-start lg:gap-[clamp(0.7rem,0.8vw,1.35rem)] lg:px-0"
      >
        <a
          href={ctaHref}
          {...(ctaExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className="btn-primary btn-shimmer w-full sm:w-auto sm:min-w-[210px] lg:min-h-[clamp(46px,2.85vw,76px)] lg:min-w-0 lg:rounded-[clamp(0.75rem,0.7vw,1.35rem)] lg:px-[clamp(1.2rem,1.35vw,2.5rem)] lg:py-[clamp(0.7rem,0.75vw,1.4rem)] text-[15px] lg:text-[clamp(0.88rem,0.84vw,1.6rem)]"
          data-track="whatsapp-hero"
        >
          <Sparkles className="h-4 w-4 shrink-0 lg:h-[clamp(1rem,1vw,1.65rem)] lg:w-[clamp(1rem,1vw,1.65rem)]" aria-hidden="true" />
          <span>{heroContent.primaryCta.label}</span>
        </a>
        <a
          href={heroContent.secondaryCta.href}
          className="btn-secondary group w-full sm:w-auto sm:min-w-[190px] lg:min-h-[clamp(46px,2.85vw,76px)] lg:min-w-0 lg:rounded-[clamp(0.75rem,0.7vw,1.35rem)] lg:px-[clamp(1.1rem,1.25vw,2.3rem)] lg:py-[clamp(0.7rem,0.75vw,1.4rem)] text-[15px] lg:text-[clamp(0.88rem,0.84vw,1.6rem)]"
        >
          <span>{heroContent.secondaryCta.label}</span>
          <ArrowRight
            className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1 lg:h-[clamp(1rem,1vw,1.65rem)] lg:w-[clamp(1rem,1vw,1.65rem)]"
            aria-hidden="true"
          />
        </a>
      </div>
    </div>
  );
}
