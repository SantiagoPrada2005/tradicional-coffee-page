import React, { useEffect, useRef, useState } from 'react';

type AnimationType = 'fade-up' | 'fade-down' | 'fade-left' | 'fade-right' | 'zoom-in' | 'zoom-out';

interface ScrollRevealProps {
  children: React.ReactNode;
  animation?: AnimationType;
  delay?: number;
  duration?: number;
  className?: string;
  staggerChildren?: number;
  id?: string;
}

const hiddenTransforms: Record<AnimationType, string> = {
  'fade-up': 'translate3d(0, 24px, 0)',
  'fade-down': 'translate3d(0, -24px, 0)',
  'fade-left': 'translate3d(-24px, 0, 0)',
  'fade-right': 'translate3d(24px, 0, 0)',
  'zoom-in': 'scale(0.94)',
  'zoom-out': 'scale(1.06)',
};

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Lightweight IntersectionObserver + GPU-composited CSS reveal.
 * Avoids pulling GSAP + ScrollTrigger into the Home critical bundle.
 */
const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  animation = 'fade-up',
  delay = 0,
  duration = 0.7,
  className = '',
  id,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(
    () => prefersReducedMotion() || typeof IntersectionObserver === 'undefined'
  );

  useEffect(() => {
    if (isVisible) return;
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isVisible]);

  const style: React.CSSProperties = prefersReducedMotion()
    ? {}
    : {
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransforms[animation],
        transitionProperty: 'opacity, transform',
        transitionDuration: `${duration}s`,
        transitionDelay: `${delay}s`,
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      };

  return (
    <div id={id} ref={containerRef} className={className} style={style}>
      {children}
    </div>
  );
};

export default ScrollReveal;
