import { ArrowRight, ChevronDown, Mail } from 'lucide-react';
import { useRef } from 'react';
import { PROFILE } from '../data/portfolio';
import { useMagneticButton } from '../hooks/useScrollAnimations';

export function Hero() {
  const expBtnRef = useRef<HTMLAnchorElement>(null);
  const expTextRef = useRef<HTMLSpanElement>(null);
  const contactBtnRef = useRef<HTMLAnchorElement>(null);
  const contactTextRef = useRef<HTMLSpanElement>(null);

  useMagneticButton(expBtnRef, expTextRef, 0.3, 0.5);
  useMagneticButton(contactBtnRef, contactTextRef, 0.3, 0.5);

  return (
    <section
      id="hero"
      data-section="hero"
      aria-labelledby="hero-heading"
      className="relative flex min-h-[100dvh] flex-col justify-center bg-transparent pt-24 pb-12"
    >
      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left: High-contrast Typography & Magnetic CTAs */}
        <div
          data-hero-float
          className="pointer-events-auto relative z-20 rounded-2xl border border-slate-200/50 bg-white/65 p-5 backdrop-blur-sm dark:border-white/10 dark:bg-[#050505]/45 md:rounded-none md:border-0 md:bg-transparent md:p-0 md:py-10 md:backdrop-blur-none md:dark:bg-transparent lg:col-span-6"
        >
          <p
            data-hero-stagger
            className="font-mono text-xs tracking-wide text-teal-700 dark:text-teal-400 sm:text-sm"
          >
            {PROFILE.location} · {PROFILE.education.degree} ({PROFILE.education.period})
          </p>

          <h1
            id="hero-heading"
            data-hero-stagger
            className="mt-4 font-display text-4xl font-bold tracking-tighter text-slate-950 [text-wrap:balance] dark:text-white sm:text-6xl md:text-7xl lg:leading-[1.02]"
          >
            {PROFILE.name}
          </h1>

          <p
            data-hero-stagger
            className="mt-4 max-w-xl font-display text-lg font-semibold text-slate-800 dark:text-slate-100 sm:text-xl"
          >
            {PROFILE.title}
          </p>

          <p
            data-hero-stagger
            className="mt-3 font-mono text-xs tracking-widest text-teal-700/80 uppercase dark:text-teal-400/70 md:hidden"
          >
            Interactive 3D Core — Tap nodes to inspect
          </p>
          <p
            data-hero-stagger
            className="mt-3 hidden font-mono text-xs tracking-widest text-teal-700/80 uppercase dark:text-teal-400/70 md:block"
          >
            Interactive 3D Core — Hover nodes to inspect
          </p>

          <p
            data-hero-stagger
            className="mt-5 max-w-xl text-base leading-relaxed text-slate-700 dark:text-slate-300 md:text-lg"
          >
            {PROFILE.summary}
          </p>

          <div data-hero-stagger className="mt-8 flex flex-wrap items-center gap-4">
            <a
              ref={expBtnRef}
              href="#experience"
              className="inline-flex min-h-[48px] items-center rounded-full bg-teal-500 px-7 py-3 text-sm font-semibold text-black transition-colors duration-300 hover:bg-teal-400 hover:shadow-[0_0_28px_rgba(0,255,163,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 whitespace-nowrap shrink-0"
            >
              <span ref={expTextRef} className="inline-flex items-center gap-2 pointer-events-none">
                <span>View Experience</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </a>

            <a
              ref={contactBtnRef}
              href="#contact"
              className="inline-flex min-h-[48px] items-center rounded-full border border-slate-300 bg-white/70 px-7 py-3 text-sm font-semibold text-slate-900 backdrop-blur-md transition-colors duration-300 hover:bg-white/95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 dark:border-white/20 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/10 whitespace-nowrap shrink-0"
            >
              <span ref={contactTextRef} className="inline-flex items-center gap-2 pointer-events-none">
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Contact</span>
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* Bouncing Scroll-to-Explore Indicator */}
      <div className="pointer-events-auto relative z-20 mt-6 flex justify-center">
        <a
          href="#about"
          aria-label="Scroll to explore About section"
          className="inline-flex min-h-[44px] flex-col items-center justify-center gap-1 px-4 py-2 font-mono text-xs text-slate-600 transition-colors duration-300 hover:text-teal-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-400 dark:text-[#8892B0] dark:hover:text-[#00FFA3]"
        >
          <span>Scroll to explore</span>
          <ChevronDown data-scroll-bounce className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
