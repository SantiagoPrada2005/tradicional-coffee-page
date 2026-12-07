import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { accordionItems } from '../../../data/accordion-items';
import type { AccordionItemData } from '../../../types';

interface AccordionItemProps {
  item: AccordionItemData;
  isActive: boolean;
  onActivate: () => void;
}

const toBasePath = (src: string) => src.replace(/\.(webp|avif|jpe?g|png)$/i, '');

const AccordionItem: React.FC<AccordionItemProps> = ({ item, isActive, onActivate }) => {
  const basePath = toBasePath(item.imageUrl);

  return (
    <div
      className={`
        relative h-[360px] md:h-[450px] rounded-2xl overflow-hidden cursor-pointer shrink-0
        transition-[width,flex-grow] duration-500 ease-out
        ${isActive ? 'w-[240px] sm:w-[320px] md:w-[400px]' : 'w-[52px] sm:w-[60px]'}
      `}
      onMouseEnter={onActivate}
      onClick={onActivate}
    >
      <picture>
        <source
          type="image/avif"
          srcSet={`${basePath}-400w.avif 400w, ${basePath}-800w.avif 800w`}
          sizes="(max-width: 767px) 240px, 400px"
        />
        <source
          type="image/webp"
          srcSet={`${basePath}-400w.webp 400w, ${basePath}-800w.webp 800w`}
          sizes="(max-width: 767px) 240px, 400px"
        />
        <img
          src={item.imageUrl}
          alt={item.title}
          width={800}
          height={1067}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover"
        />
      </picture>

      {/* Dark overlay for text readability */}
      <div className="absolute inset-0 bg-black/40" />

      {/* Caption Text — uses GPU-composited transform instead of animating layout `bottom` */}
      <span
        className={`
          absolute bottom-6 left-1/2 text-white text-lg md:text-xl font-display italic font-bold whitespace-nowrap tracking-wide
          transition-transform duration-300 ease-out will-change-transform
          ${isActive
            ? '-translate-x-1/2 translate-y-0 rotate-0'
            : '-translate-x-1/2 -translate-y-[72px] rotate-90'
          }
        `}
      >
        {item.title}
      </span>
    </div>
  );
};

export function LandingAccordionItem() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isInView, setIsInView] = useState(() => typeof IntersectionObserver === 'undefined');
  const sectionRef = useRef<HTMLDivElement>(null);

  const filteredItems = accordionItems.filter((item) => item.id >= 1 && item.id <= 5);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isInView) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setActiveIndex((current) => (current + 1) % filteredItems.length);
      }
    }, 2500);

    return () => window.clearInterval(interval);
  }, [isInView, filteredItems.length]);

  return (
    <div ref={sectionRef} className="bg-[#D2B48C] font-body min-h-100dvh flex flex-col justify-center">
      <section className="container mx-auto px-4 py-8 md:py-12 w-full max-w-6xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-12">
          {/* Left Side: Text Content */}
          <div className="w-full md:w-1/2 text-center md:text-left">
            <h2 className="font-display italic text-5xl md:text-6xl lg:text-[4rem] font-extrabold text-white leading-tight">
              Los más <span className="text-coffee-dark">pedidos</span>
            </h2>
            <p className="mt-6 text-lg font-body text-white/90 max-w-xl mx-auto md:mx-0">
              Disfruta de nuestros productos más populares, elaborados con pasión y los mejores ingredientes para brindarte una experiencia inolvidable.
            </p>
            <div className="mt-8">
              <Link
                to="/menu"
                className="inline-block bg-coffee-dark text-coffee-gold font-modern text-[11px] font-bold tracking-[0.2em] uppercase px-8 py-4 rounded-full shadow-lg hover:bg-white hover:text-coffee-dark transition-colors duration-300"
              >
                Ver Menú
              </Link>
            </div>
          </div>

          {/* Right Side: Image Accordion */}
          <div className="w-full md:w-1/2 flex justify-center">
            <div className="flex flex-row items-center justify-start md:justify-center gap-3 md:gap-4 overflow-x-auto no-scrollbar p-4 max-w-full">
              {filteredItems.map((item, index) => (
                <AccordionItem
                  key={item.id}
                  item={item}
                  isActive={index === activeIndex}
                  onActivate={() => setActiveIndex(index)}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
