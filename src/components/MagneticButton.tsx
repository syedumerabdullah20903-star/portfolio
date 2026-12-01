import gsap from 'gsap';
import { useEffect, useRef, type ReactNode } from 'react';
import { prefersReducedMotion } from '../hooks/useScrollAnimations';

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Reusable GSAP magnetic wrapper that pulls toward the pointer on hover
 * and snaps back with an elastic spring when the pointer leaves.
 */
export function MagneticButton({
  children,
  className = '',
  strength = 0.38,
}: MagneticButtonProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof window === 'undefined' || prefersReducedMotion()) return;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });

    const onPointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      xTo(relX * strength);
      yTo(relY * strength);
    };

    const onPointerLeave = () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.75,
        ease: 'elastic.out(1, 0.3)',
        overwrite: 'auto',
      });
    };

    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerleave', onPointerLeave);

    return () => {
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [strength]);

  return (
    <div ref={wrapperRef} className={`inline-flex ${className}`}>
      {children}
    </div>
  );
}
