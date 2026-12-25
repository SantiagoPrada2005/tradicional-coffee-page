import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GUIDE_AUDIENCE_LABELS,
  guidesMeta,
  type GuideAudience,
} from '@/data/guides-meta';
import { GuideLayout } from './GuideLayout';

type FilterOption = 'todas' | GuideAudience;

const FILTER_OPTIONS: Array<{ id: FilterOption; label: string }> = [
  { id: 'todas', label: 'Todas' },
  { id: 'primerizos', label: GUIDE_AUDIENCE_LABELS.primerizos },
  { id: 'visitantes', label: GUIDE_AUDIENCE_LABELS.visitantes },
  { id: 'locales', label: GUIDE_AUDIENCE_LABELS.locales },
];

const GuidesIndexPage: React.FC = () => {
  const [selectedAudience, setSelectedAudience] = useState<FilterOption>('todas');

  const visibleGuides = useMemo(() => {
    if (selectedAudience === 'todas') return guidesMeta;
    return guidesMeta.filter((guide) => guide.audience.includes(selectedAudience));
  }, [selectedAudience]);

  return (
    <GuideLayout>
      <div className="max-w-5xl mx-auto px-6 py-12 md:py-16 space-y-12">
        <nav aria-label="Ruta de navegación" className="text-xs text-white/55 flex items-center gap-2">
          <Link to="/" className="hover:text-[#D4B88E] transition-colors">
            Inicio
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#D4B88E]">Guías de Roldanillo</span>
        </nav>

        <header className="space-y-5 max-w-3xl">
          <span className="font-modern text-[10px] font-bold uppercase tracking-[0.35em] text-[#B89B72] block">
            Roldanillo · Pueblo Mágico, Valle del Cauca
          </span>
          <h1 className="font-display italic text-4xl md:text-6xl text-[#F4EDDF] leading-[1.05] text-balance">
            Guías locales de <span className="text-[#D4B88E]">Roldanillo</span>
          </h1>
          <p className="text-white/75 text-base md:text-lg leading-relaxed text-pretty">
            Rutas prácticas, referentes culturales, consejos de clima y planes de tarde o noche para
            quienes visitan por primera vez, regresan a volar en parapente o viven aquí y buscan
            nuevos parches.
          </p>
        </header>

        <div
          role="group"
          aria-label="Filtrar guías por perfil"
          className="flex flex-wrap gap-2.5"
        >
          {FILTER_OPTIONS.map((option) => {
            const isActive = selectedAudience === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedAudience(option.id)}
                className={
                  isActive
                    ? 'cursor-pointer font-modern text-[10px] font-bold uppercase tracking-[0.22em] rounded-full bg-[#D4B88E] text-[#2A1B14] px-5 py-2.5 transition-colors'
                    : 'cursor-pointer font-modern text-[10px] font-bold uppercase tracking-[0.22em] rounded-full border border-white/15 bg-[#241710] text-white/75 hover:border-[#D4B88E]/50 hover:text-[#D4B88E] px-5 py-2.5 transition-colors'
                }
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <section
          aria-label="Listado de guías"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {visibleGuides.map((guide) => (
            <article
              key={guide.slug}
              className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#241710] hover:border-[#D4B88E]/40 transition-colors"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#170E09]">
                <img
                  src={guide.heroImage.src}
                  alt={guide.heroImage.alt}
                  width={guide.heroImage.width}
                  height={guide.heroImage.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-modern text-[9px] font-bold uppercase tracking-[0.25em] text-[#B89B72]">
                    {guide.audience.map((aud) => GUIDE_AUDIENCE_LABELS[aud]).join(' · ')}
                  </span>
                  <span className="text-[11px] text-white/45">
                    {guide.readingMinutes} min
                  </span>
                </div>
                <h2 className="font-display italic text-2xl text-[#F4EDDF] leading-snug group-hover:text-[#D4B88E] transition-colors">
                  <Link
                    to={`/guias/${guide.slug}`}
                    className="after:absolute after:inset-0"
                  >
                    {guide.title}
                  </Link>
                </h2>
                <p className="text-sm text-white/70 leading-relaxed flex-1 text-pretty">
                  {guide.excerpt}
                </p>
                <span className="pt-2 font-modern text-[10px] font-bold uppercase tracking-[0.22em] text-[#D4B88E]">
                  Leer guía →
                </span>
              </div>
            </article>
          ))}
        </section>

        <section className="rounded-3xl border border-[#D4B88E]/25 bg-[#241710]/90 p-8 md:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="font-modern text-[10px] font-bold uppercase tracking-[0.28em] text-[#B89B72]">
              Parque Central Elías Guerrero · Frente al Ara
            </p>
            <h2 className="font-display italic text-3xl text-[#F4EDDF]">
              Haz tu pausa en Tradicional Coffee
            </h2>
            <p className="text-sm md:text-base text-white/75 leading-relaxed">
              Consulta precios actualizados en nuestra carta digital o arma tu pedido de frappés y
              bebidas frías para recoger o recibir a domicilio en Roldanillo.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/menu"
              className="font-modern text-[10px] font-bold uppercase tracking-[0.22em] rounded-full bg-[#D4B88E] text-[#2A1B14] px-6 py-3 hover:bg-[#E2C38F] transition-colors"
            >
              Ver menú
            </Link>
            <Link
              to="/order"
              className="font-modern text-[10px] font-bold uppercase tracking-[0.22em] rounded-full border border-[#D4B88E]/40 text-[#D4B88E] px-6 py-3 hover:bg-[#D4B88E]/10 transition-colors"
            >
              Pedir ahora
            </Link>
          </div>
        </section>
      </div>
    </GuideLayout>
  );
};

export default GuidesIndexPage;
