import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';
import { PROFILE } from '../data/portfolio';
import { prefersReducedMotion } from '../hooks/useScrollAnimations';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const PORTRAIT_SRC = '/assets/aistudio/WhatsApp_Image_2026-12-01_at_5.28.35_PM_c3269dc9.jpeg';

export function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const revealWrapperRef = useRef<HTMLDivElement>(null);
  const floatWrapperRef = useRef<HTMLDivElement>(null);
  const tiltCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      // 1. Scroll Reveal: Scale portrait from 0.8 -> 1 and fade in on scroll
      if (revealWrapperRef.current) {
        gsap.fromTo(
          revealWrapperRef.current,
          { scale: 0.8, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.95,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 78%',
              once: true,
            },
          }
        );
      }

      // 2. Continuous Holographic Floating Effect
      if (floatWrapperRef.current) {
        gsap.to(floatWrapperRef.current, {
          y: '-=15',
          duration: 3,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    }, sectionRef);

    // 3. Smooth Mouse 3D Parallax Tilt using gsap.quickTo
    const tiltEl = tiltCardRef.current;
    let cleanupListeners: (() => void) | undefined;

    if (tiltEl) {
      gsap.set(tiltEl, { transformPerspective: 900, transformStyle: 'preserve-3d' });
      const rotateXTo = gsap.quickTo(tiltEl, 'rotateX', {
        duration: 0.45,
        ease: 'power3.out',
      });
      const rotateYTo = gsap.quickTo(tiltEl, 'rotateY', {
        duration: 0.45,
        ease: 'power3.out',
      });

      const handlePointerMove = (e: PointerEvent) => {
        const rect = tiltEl.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        rotateYTo(nx * 18);
        rotateXTo(-ny * 18);
      };

      const handlePointerLeave = () => {
        rotateXTo(0);
        rotateYTo(0);
      };

      tiltEl.addEventListener('pointermove', handlePointerMove);
      tiltEl.addEventListener('pointerleave', handlePointerLeave);

      cleanupListeners = () => {
        tiltEl.removeEventListener('pointermove', handlePointerMove);
        tiltEl.removeEventListener('pointerleave', handlePointerLeave);
      };
    }

    return () => {
      cleanupListeners?.();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      data-section="about"
      aria-labelledby="about-heading"
      className="flex min-h-screen items-center bg-transparent py-24 sm:py-32"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="pointer-events-auto grid max-w-4xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left / Top on mobile: Holographic Floating Portrait */}
          <div ref={revealWrapperRef} className="mx-auto w-full max-w-[290px] lg:col-span-5 lg:max-w-none">
            <div ref={floatWrapperRef}>
              <div
                ref={tiltCardRef}
                data-cursor="pointer"
                className="relative overflow-hidden rounded-2xl border border-teal-500/30 bg-white/5 p-1 backdrop-blur-md shadow-[0_0_40px_rgba(20,184,166,0.2)]"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#050505]">
                  <img
                    src={PORTRAIT_SRC}
                    alt={`${PROFILE.name} portrait`}
                    className="h-full w-full object-cover object-top grayscale-[20%] contrast-[110%] brightness-[90%] [mask-image:radial-gradient(circle_at_50%_42%,black_44%,transparent_94%)] [-webkit-mask-image:radial-gradient(circle_at_50%_42%,black_44%,transparent_94%)]"
                  />
                  {/* Subtle teal holographic tint & edge vignette dissolving studio backdrop */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-teal-500/20 mix-blend-overlay"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,transparent_46%,rgba(5,5,5,0.88)_95%)]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Editorial Summary + Education & Languages */}
          <div className="lg:col-span-7">
            <p className="font-mono text-xs tracking-wider text-teal-700 uppercase dark:text-teal-400">
              Profile
            </p>
            <h2
              id="about-heading"
              data-reveal-title
              className="mt-2 font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-5xl"
            >
              About
            </h2>

            <div data-reveal-lines className="mt-6 space-y-5">
              <p
                data-reveal-line
                className="text-base leading-relaxed text-slate-700 dark:text-slate-300 md:text-lg"
              >
                {PROFILE.summary}
              </p>
            </div>

            <div data-reveal-cards className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div
                data-reveal-card
                className="rounded-2xl border border-slate-200/80 bg-white/75 p-6 shadow-2xl backdrop-blur-xl transition-all duration-300 hover:border-teal-500/50 hover:shadow-[0_0_30px_rgba(20,184,166,0.15)] dark:border-white/10 dark:bg-white/[0.03]"
              >
                <p className="font-mono text-xs text-teal-700 dark:text-teal-400">
                  Education
                </p>
                <h3 className="mt-2 font-display text-lg font-bold text-slate-950 dark:text-white">
                  {PROFILE.education.degree}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  {PROFILE.education.institution} ·{' '}
                  <span className="font-mono tabular-nums">{PROFILE.education.period}</span>
                </p>
              </div>

              <div
                data-reveal-card
                className="rounded-2xl border border-slate-200/80 bg-white/75 p-6 shadow-2xl backdrop-blur-xl transition-all duration-300 hover:border-teal-500/50 hover:shadow-[0_0_30px_rgba(20,184,166,0.15)] dark:border-white/10 dark:bg-white/[0.03]"
              >
                <p className="font-mono text-xs text-teal-700 dark:text-teal-400">
                  Languages
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-display text-base font-bold text-slate-950 dark:text-white">
                  <span>{PROFILE.languages[0]}</span>
                  <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
                    ·
                  </span>
                  <span>{PROFILE.languages[1]}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
