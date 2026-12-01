/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { About } from './components/About';
import { Certifications } from './components/Certifications';
import { Contact } from './components/Contact';
import { CustomCursor } from './components/CustomCursor';
import { Experience } from './components/Experience';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Skills } from './components/Skills';
import { WelcomeToast } from './components/WelcomeToast';
import { PROFILE, type SectionId } from './data/portfolio';
import { usePortfolioStorage } from './hooks/useLocalStorage';
import { useScrollAnimations, type Scroll3DState } from './hooks/useScrollAnimations';

const LazyHeroCanvas = lazy(() => import('./components/HeroCanvas'));

const SECTION_IDS: readonly SectionId[] = [
  'hero',
  'about',
  'experience',
  'certifications',
  'skills',
  'contact',
];

export default function App() {
  const appRef = useRef<HTMLDivElement>(null);
  const [is3DNodeHovered, setIs3DNodeHovered] = useState(false);

  const scroll3DRef = useRef<Scroll3DState>({
    offsetX: 0,
    scale: 1,
    cameraZ: 5,
    rotationBoost: 0,
  });

  const {
    theme,
    toggleTheme,
    visited,
    markSectionVisited,
    showWelcomeBack,
    dismissWelcomeBack,
  } = usePortfolioStorage();

  useScrollAnimations(appRef, scroll3DRef);

  // Track section visibility with IntersectionObserver and persist to portfolio_visited
  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-section') as SectionId | null;
            if (id && SECTION_IDS.includes(id)) {
              markSectionVisited(id);
            }
          }
        }
      },
      {
        threshold: 0.2,
        rootMargin: '0px 0px -10% 0px',
      }
    );

    const elements = document.querySelectorAll<HTMLElement>('[data-section]');
    elements.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, [markSectionVisited]);

  const currentYear = new Date().getFullYear();

  return (
    <div
      ref={appRef}
      className="relative min-h-screen text-[#0F172A] transition-colors duration-300 dark:text-slate-100"
    >
      {/* Persistent Sticky/Fixed Full-Viewport 3D Constellation Background */}
      <Suspense
        fallback={
          <div
            aria-hidden="true"
            className="fixed inset-0 z-0 h-screen w-full bg-[#F8FAFC] dark:bg-[#050505]"
          />
        }
      >
        <LazyHeroCanvas
          scroll3DRef={scroll3DRef}
          theme={theme}
          onNodeHoverChange={setIs3DNodeHovered}
        />
      </Suspense>

      {/* Custom GSAP Circular Cursor (Desktop fine-pointer only) */}
      <CustomCursor is3DNodeHovered={is3DNodeHovered} />

      {/* 1. Fixed Glassmorphism Header */}
      <Header theme={theme} onToggleTheme={toggleTheme} visited={visited} />

      {/* 2–7. Transparent 2D Content Scrolling Over the 3D Scene */}
      <main className="pointer-events-none relative z-10">
        <Hero />
        <About />
        <Experience />
        <Certifications />
        <Skills />
        <Contact />
      </main>

      {/* 8. Minimalist Footer */}
      <footer className="relative z-10 border-t border-slate-200/80 bg-white/40 py-8 backdrop-blur-md dark:border-white/10 dark:bg-[#050505]/40">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-sm text-slate-600 dark:text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <span className="font-display font-semibold text-slate-900 dark:text-white">
            {PROFILE.name}
          </span>
          <span className="font-mono text-xs tabular-nums">&copy; {currentYear}</span>
        </div>
      </footer>

      <WelcomeToast visible={showWelcomeBack} onDismiss={dismissWelcomeBack} />
    </div>
  );
}
