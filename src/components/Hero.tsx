import { ArrowRight, ChevronDown, Mail } from 'lucide-react';
import { useRef } from 'react';
import { PROFILE } from '../data/portfolio';
import { useMagneticButton } from '../hooks/useScrollAnimations';

export function Hero() {
  const expBtnRef = useRef<HTMLAnchorElement>(null);
  const expTextRef = useRef<HTMLSpanElement>(null);
  const contactBtnRef = useRef<HTMLAnchorElement>(null);
  const contactTextRef = useRef<HTMLSpanElement>(null);

  useMagneticButton(expBtnRef, expTextRef, 0.32, 0.55);
  useMagneticButton(contactBtnRef, contactTextRef, 0.32, 0.55);

  return (
    <section
      id="hero"
      data-section="hero"
      aria-labelledby="hero-heading"
      className="relative flex min-h-screen flex-col justify-center bg-transparent pt-24 pb-12"
    >
      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left: Massive Kinetic Typography & Magnetic CTAs */}
        <div
          data-hero-float
          className="pointer-events-auto z-10 py-6 lg:col-span-7 lg:py-10"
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
            className="mt-4 font-display text-5xl font-bold tracking-tighter text-slate-950 [text-wrap:balance] dark:text-white sm:text-6xl md:text-7xl xl:text-8xl lg:leading-[0.98]"
          >
            {PROFILE.name}
          </h1>

          <p
            data-hero-stagger
            className="mt-5 max-w-xl font-display text-lg font-semibold text-slate-700 dark:text-slate-200 sm:text-xl"
          >
            {PROFILE.title}
          </p>

          <p
            data-hero-stagger
            className="mt-3 font-mono text-xs tracking-widest text-teal-700/75 uppercase dark:text-teal-400/70"
          >
            Interactive 3D Core — Hover nodes to inspect
          </p>

          <p
            data-hero-stagger
            className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 md:text-lg"
          >
            {PROFILE.summary}
          </p>

          <div data-hero-stagger className="mt-9 flex flex-wrap items-center gap-4">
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
              className="inline-flex min-h-[48px] items-center rounded-full border border-slate-300 bg-white/60 px-7 py-3 text-sm font-semibold text-slate-900 backdrop-blur-md transition-colors duration-300 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 dark:border-white/20 dark:bg-white/[0.03] dark:text-white dark:hover:bg-white/10 whitespace-nowrap shrink-0"
            >
              <span ref={contactTextRef} className="inline-flex items-center gap-2 pointer-events-none">
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Contact</span>
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* Bouncing GSAP Scroll-to-Explore Indicator */}
      <div className="pointer-events-auto relative z-10 mt-6 flex justify-center">
        <a
          href="#about"
          aria-label="Scroll to explore About section"
          className="inline-flex flex-col items-center gap-1 font-mono text-xs text-slate-500 transition-colors duration-300 hover:text-teal-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-400 dark:text-[#8892B0] dark:hover:text-[#00FFA3]"
        >
          <span>Scroll to explore</span>
          <ChevronDown data-scroll-bounce className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
