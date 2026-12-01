import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, type RefObject } from 'react';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export interface Scroll3DState {
  offsetX: number;
  scale: number;
  cameraZ: number;
  rotationBoost: number;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Orchestrates all GSAP & ScrollTrigger animations across the portfolio:
 * 1. Hero entrance timeline + continuous subtle float + bouncing scroll cue
 * 2. Persistent 3D Constellation ScrollTrigger (shifts right, scales down, zooms camera out on scroll)
 * 3. Clip-path title reveals
 * 4. Staggered paragraph line reveals
 * 5. 3D perspective card pop-in reveals (rotateX: 20 -> 0, y: 100 -> 0)
 */
export function useScrollAnimations(
  containerRef: RefObject<HTMLElement | null>,
  scroll3DRef: React.MutableRefObject<Scroll3DState>
) {
  useEffect(() => {
    if (typeof window === 'undefined' || !containerRef.current) return;
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      // 1. Hero Entrance Timeline
      gsap.from('[data-hero-stagger]', {
        y: 60,
        opacity: 0,
        duration: 1.0,
        stagger: 0.12,
        ease: 'power4.out',
        clearProps: 'transform,opacity',
      });

      gsap.to('[data-hero-float]', {
        y: '-=8',
        duration: 3.0,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 1.1,
      });

      gsap.to('[data-scroll-bounce]', {
        y: 7,
        duration: 1.05,
        repeat: -1,
        yoyo: true,
        ease: 'power1.inOut',
      });

      // 2. ScrollTrigger driving the persistent 3D Constellation from Hero -> About/Experience
      const isDesktop = window.innerWidth >= 1024;
      const targetOffsetX = isDesktop ? 2.4 : 0.6;

      gsap.to(scroll3DRef.current, {
        offsetX: targetOffsetX,
        scale: 0.78,
        cameraZ: 6.75,
        rotationBoost: Math.PI * 0.45,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          endTrigger: '#experience',
          end: 'center center',
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });

      // 3. Section Titles: Clip-Path + upward slide reveal
      const titles = gsap.utils.toArray<HTMLElement>('[data-reveal-title]');
      titles.forEach((title) => {
        gsap.fromTo(
          title,
          {
            clipPath: 'inset(0 100% 0 0)',
            y: 36,
            opacity: 0,
          },
          {
            clipPath: 'inset(0 0% 0 0)',
            y: 0,
            opacity: 1,
            duration: 0.95,
            ease: 'power4.out',
            clearProps: 'clipPath,transform',
            scrollTrigger: {
              trigger: title,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      // 4. Staggered Paragraph / List Line Reveals
      const lineGroups = gsap.utils.toArray<HTMLElement>('[data-reveal-lines]');
      lineGroups.forEach((group) => {
        const lines = group.querySelectorAll<HTMLElement>('[data-reveal-line]');
        const targets = lines.length > 0 ? lines : [group];
        gsap.fromTo(
          targets,
          {
            y: 38,
            opacity: 0,
          },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.1,
            ease: 'power4.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: group,
              start: 'top 85%',
              once: true,
            },
          }
        );
      });

      // 5. Glassmorphism Cards: 3D pop-in (y: 100, rotateX: 20 -> 0)
      const cardGroups = gsap.utils.toArray<HTMLElement>('[data-reveal-cards]');
      cardGroups.forEach((group) => {
        const cards = group.querySelectorAll<HTMLElement>('[data-reveal-card]');
        const targets = cards.length > 0 ? cards : [group];
        gsap.fromTo(
          targets,
          {
            y: 90,
            opacity: 0,
            rotateX: 18,
            transformPerspective: 1000,
            transformOrigin: 'top center',
          },
          {
            y: 0,
            opacity: 1,
            rotateX: 0,
            duration: 0.9,
            stagger: 0.14,
            ease: 'power4.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: group,
              start: 'top 85%',
              once: true,
            },
          }
        );
      });
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, [containerRef, scroll3DRef]);
}

/**
 * Attaches a GSAP magnetic pull effect to a button/link, with optional
 * differential parallax motion on an inner text/icon element.
 */
export function useMagneticButton(
  buttonRef: RefObject<HTMLElement | null>,
  innerRef?: RefObject<HTMLElement | null>,
  outerStrength = 0.32,
  innerStrength = 0.52
) {
  useEffect(() => {
    const el = buttonRef.current;
    if (!el || typeof window === 'undefined' || prefersReducedMotion()) return;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'expo.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'expo.out' });

    const innerEl = innerRef?.current ?? null;
    const innerXTo = innerEl
      ? gsap.quickTo(innerEl, 'x', { duration: 0.4, ease: 'expo.out' })
      : null;
    const innerYTo = innerEl
      ? gsap.quickTo(innerEl, 'y', { duration: 0.4, ease: 'expo.out' })
      : null;

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      xTo(relX * outerStrength);
      yTo(relY * outerStrength);
      if (innerXTo && innerYTo) {
        innerXTo(relX * (innerStrength - outerStrength));
        innerYTo(relY * (innerStrength - outerStrength));
      }
    };

    const onLeave = () => {
      xTo(0);
      yTo(0);
      if (innerXTo && innerYTo) {
        innerXTo(0);
        innerYTo(0);
      }
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);

    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [buttonRef, innerRef, outerStrength, innerStrength]);
}
