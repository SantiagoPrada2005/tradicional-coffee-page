import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

// Define the props interface for type safety and reusability
interface MinimalistHeroProps {
  logoText: string;
  navLinks: { label: string; href: string }[];
  mainText: string;
  readMoreLink: string;
  imageSrc: string;
  imageAlt: string;
  bgImageSrc: string;
  overlayText: {
    part1: string;
    part2: string;
  };
  locationText: string;
  className?: string;
}

// Helper component for navigation links
const NavLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link
    to={href}
    className="font-modern text-xs font-bold tracking-[0.2em] uppercase text-white/50 transition-colors hover:text-coffee-gold"
  >
    {children}
  </Link>
);

const toBasePath = (src: string) => src.replace(/\.(webp|avif|jpe?g|png)$/i, '');

export const MinimalistHero = ({
  logoText,
  navLinks,
  mainText,
  readMoreLink,
  imageSrc,
  imageAlt,
  bgImageSrc,
  overlayText,
  locationText,
  className,
}: MinimalistHeroProps) => {
  const [heroImageError, setHeroImageError] = useState(false);
  const heroBase = toBasePath(imageSrc);
  const bgBase = toBasePath(bgImageSrc);

  return (
    <div
      className={cn(
        'relative flex h-dvh w-full flex-col items-center justify-between overflow-hidden bg-coffee-dark px-5 py-6 md:p-12 font-body',
        className
      )}
    >
      {/* Responsive Background Image (low priority so hero product & copy win bandwidth) */}
      <picture aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 h-full w-full">
        <source
          type="image/avif"
          srcSet={`${bgBase}-768w.avif 768w, ${bgBase}-1536w.avif 1536w`}
          sizes="100vw"
        />
        <source
          type="image/webp"
          srcSet={`${bgBase}-768w.webp 768w, ${bgBase}-1536w.webp 1536w`}
          sizes="100vw"
        />
        <img
          src={bgImageSrc}
          alt=""
          width={1536}
          height={1024}
          decoding="async"
          fetchPriority="low"
          className="h-full w-full object-cover"
          style={{ filter: 'grayscale(20%) brightness(0.5)' }}
        />
      </picture>
      <div className="absolute inset-0 bg-linear-to-t from-coffee-dark via-coffee-dark/40 to-coffee-dark/80 z-0" />

      {/* Header */}
      <header className="z-30 flex w-full max-w-7xl items-center justify-between">
        <div className="text-lg md:text-2xl font-bold tracking-widest font-logo text-white uppercase">
          {logoText}
        </div>

        <nav aria-label="Navegación principal" className="hidden md:flex items-center space-x-10">
          {navLinks.map((link) => (
            <NavLink key={link.label} href={link.href}>
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>

      {/* Main Content Area — visible immediately at opacity: 1 for 0ms LCP render delay */}
      <div className="relative z-20 grid w-full max-w-7xl grow grid-cols-1 md:grid-cols-3 items-center gap-8 md:gap-0">
        {/* Left Text Content */}
        <div className="left-content text-center md:text-left order-2 md:order-1">
          <div className="mb-3 flex items-center gap-3 justify-center md:justify-start">
            <div className="w-8 h-px bg-coffee-gold" />
            <span className="font-modern text-xs font-bold uppercase tracking-[0.25em] text-coffee-gold">Roldanillo · Pueblo Mágico</span>
          </div>
          <h1 className="font-display italic text-2xl md:text-3xl text-white leading-snug mb-3">
            Cafetería y frappés en Roldanillo
          </h1>
          <p className="max-w-xs mx-auto md:mx-0 text-sm leading-relaxed text-white/80 font-body">{mainText}</p>
          <Link to={readMoreLink} className="mt-6 inline-block font-modern text-[10px] font-bold text-white uppercase tracking-[0.2em] underline decoration-coffee-gold underline-offset-4 hover:text-coffee-gold transition-colors">
            Descubrir Más
          </Link>
        </div>

        {/* Center Image */}
        <div className="group/hero relative flex justify-center items-center h-full order-1 md:order-2">
          {/* Subtle Glow Behind Image */}
          <div
            className="absolute z-0 h-[280px] w-[280px] md:h-[550px] md:w-[550px] rounded-full bg-coffee-gold/20 blur-[50px] opacity-80 transition-transform duration-500 ease-out group-hover/hero:scale-110 group-hover/hero:opacity-100"
          />

          {heroImageError ? (
            <img
              src="https://placehold.co/400x600/1a1512/d6bf90?text=Frappe"
              alt={imageAlt}
              width={420}
              height={562}
              className="relative z-50 h-auto w-[220px] md:w-[420px] origin-center object-cover -rotate-6"
            />
          ) : (
            <picture>
              <source
                type="image/avif"
                srcSet={`${heroBase}-440w.avif 440w, ${heroBase}-840w.avif 840w`}
                sizes="(max-width: 767px) 220px, 420px"
              />
              <source
                type="image/webp"
                srcSet={`${heroBase}-440w.webp 440w, ${heroBase}-840w.webp 840w`}
                sizes="(max-width: 767px) 220px, 420px"
              />
              <img
                src={`${heroBase}-840w.webp`}
                alt={imageAlt}
                width={420}
                height={562}
                fetchPriority="high"
                loading="eager"
                decoding="async"
                className="relative z-50 h-auto w-[220px] md:w-[420px] origin-center object-cover -rotate-6 transition-transform duration-500 ease-out group-hover/hero:scale-110 group-hover/hero:rotate-6 drop-shadow-[0_15px_30px_rgba(0,0,0,0.4)]"
                onError={() => setHeroImageError(true)}
              />
            </picture>
          )}
        </div>

        {/* Right Text */}
        <div className="right-content flex items-end justify-center md:justify-end order-3">
          <p className="font-display italic text-4xl md:text-[5rem] font-extrabold text-white leading-[0.9] text-center md:text-right">
            {overlayText.part1}
            <br />
            <span className="text-coffee-gold">{overlayText.part2}</span>
          </p>
        </div>
      </div>

      {/* Footer Elements */}
      <footer className="z-30 flex w-full max-w-7xl items-center justify-between flex-col gap-4 md:flex-row pb-20 md:pb-4">
        <div className="text-[10px] md:text-xs font-modern uppercase tracking-widest text-white/50 text-center md:text-left">
          {locationText}
        </div>

        {/* Menu button */}
        <div>
          <Link
            to="/menu"
            className="flex items-center gap-2 bg-coffee-gold px-8 py-3 md:px-12 md:py-4 rounded-full font-modern font-bold text-[10px] md:text-[11px] uppercase tracking-[0.2em] text-coffee-dark hover:bg-white transition-colors shadow-premium hover:shadow-premium-gold"
          >
            Ver Menú
          </Link>
        </div>
      </footer>
    </div>
  );
};
