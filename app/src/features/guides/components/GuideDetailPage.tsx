import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { businessProfile } from '@/data/business-profile';
import { guidesContent } from '@/data/guides-content';
import {
  GUIDE_AUDIENCE_LABELS,
  getGuideMetaBySlug,
} from '@/data/guides-meta';
import { GuideBlockRenderer } from './GuideBlockRenderer';
import { GuideLayout } from './GuideLayout';

const GuideDetailPage: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const meta = getGuideMetaBySlug(slug);
  const content = meta ? guidesContent[meta.slug] : undefined;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [slug]);

  if (!meta || !content) {
    return (
      <GuideLayout>
        <div className="max-w-3xl mx-auto px-6 py-24 text-center space-y-6">
          <p className="font-modern text-[10px] font-bold uppercase tracking-[0.3em] text-[#B89B72]">
            Guías de Roldanillo
          </p>
          <h1 className="font-display italic text-4xl md:text-5xl text-[#F4EDDF]">
            No encontramos esta guía
          </h1>
          <p className="text-white/70 text-base leading-relaxed max-w-md mx-auto">
            Puede que el enlace haya cambiado. Explora todas nuestras guías locales sobre qué hacer,
            dónde caminar y qué tomar en Roldanillo.
          </p>
          <div className="pt-2">
            <Link
              to="/guias"
              className="inline-block font-modern text-[10px] font-bold uppercase tracking-[0.22em] rounded-full bg-[#D4B88E] text-[#2A1B14] px-6 py-3 hover:bg-[#E2C38F] transition-colors"
            >
              Ver todas las guías
            </Link>
          </div>
        </div>
      </GuideLayout>
    );
  }

  const relatedGuides = meta.relatedSlugs
    .map((relatedSlug) => getGuideMetaBySlug(relatedSlug))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  return (
    <GuideLayout>
      <article className="max-w-3xl mx-auto px-6 py-10 md:py-16 space-y-12">
        <nav aria-label="Ruta de navegación" className="text-xs text-white/55 flex flex-wrap items-center gap-2">
          <Link to="/" className="hover:text-[#D4B88E] transition-colors">
            Inicio
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/guias" className="hover:text-[#D4B88E] transition-colors">
            Guías de Roldanillo
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#D4B88E] truncate max-w-[220px] sm:max-w-none">{meta.title}</span>
        </nav>

        <header className="space-y-6">
          <div className="flex flex-wrap items-center gap-3 text-[10px] font-modern font-bold uppercase tracking-[0.25em] text-[#B89B72]">
            <span>{meta.audience.map((aud) => GUIDE_AUDIENCE_LABELS[aud]).join(' · ')}</span>
            <span aria-hidden="true" className="text-white/25">•</span>
            <span>{meta.readingMinutes} min de lectura</span>
          </div>

          <h1 className="font-display italic text-4xl md:text-5xl text-[#F4EDDF] leading-[1.08] text-balance">
            {meta.title}
          </h1>

          <p className="text-white/80 text-base md:text-lg leading-relaxed text-pretty">
            {content.intro}
          </p>

          <figure className="overflow-hidden rounded-3xl border border-white/10 bg-[#170E09]">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <img
                src={meta.heroImage.src}
                alt={meta.heroImage.alt}
                width={meta.heroImage.width}
                height={meta.heroImage.height}
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
          </figure>
        </header>

        <nav
          aria-label="En esta guía"
          className="rounded-2xl border border-white/10 bg-[#241710]/70 p-5 space-y-3"
        >
          <p className="font-modern text-[10px] font-bold uppercase tracking-[0.28em] text-[#B89B72]">
            En esta guía
          </p>
          <ol className="space-y-1.5 text-sm text-white/80 list-decimal list-inside marker:text-[#D4B88E]">
            {content.sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="hover:text-[#D4B88E] transition-colors"
                >
                  {section.heading}
                </a>
              </li>
            ))}
            {content.faqs.length > 0 && (
              <li>
                <a href="#preguntas-frecuentes" className="hover:text-[#D4B88E] transition-colors">
                  Preguntas frecuentes
                </a>
              </li>
            )}
          </ol>
        </nav>

        <div className="space-y-12">
          {content.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 space-y-5"
            >
              <h2 className="font-display italic text-3xl text-[#D4B88E] leading-snug text-balance">
                {section.heading}
              </h2>
              <GuideBlockRenderer blocks={section.blocks} />
            </section>
          ))}
        </div>

        <section
          aria-label="Parada recomendada en Tradicional Coffee"
          className="rounded-3xl border border-[#D4B88E]/35 bg-[#2A1B14] p-7 md:p-9 space-y-5"
        >
          <p className="font-modern text-[10px] font-bold uppercase tracking-[0.3em] text-[#D4B88E]">
            Parada en el Parque Central
          </p>
          <h2 className="font-display italic text-3xl text-[#F4EDDF] leading-snug">
            {content.coffeeBridge.heading}
          </h2>
          <p className="text-white/80 text-sm md:text-base leading-relaxed text-pretty">
            {content.coffeeBridge.text}
          </p>
          {content.coffeeBridge.recommendedItems.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {content.coffeeBridge.recommendedItems.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-[#D4B88E]/30 bg-[#1C110C]/80 px-3.5 py-1.5 text-xs text-[#F4EDDF]/90"
                >
                  {item}
                </span>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to={content.coffeeBridge.primaryCta.href}
              className="font-modern text-[10px] font-bold uppercase tracking-[0.22em] rounded-full bg-[#D4B88E] text-[#2A1B14] px-6 py-3 hover:bg-[#E2C38F] transition-colors"
            >
              {content.coffeeBridge.primaryCta.label}
            </Link>
            <Link
              to={content.coffeeBridge.primaryCta.href === '/order' ? '/menu' : '/order'}
              className="font-modern text-[10px] font-bold uppercase tracking-[0.22em] rounded-full border border-[#D4B88E]/40 text-[#D4B88E] px-6 py-3 hover:bg-[#D4B88E]/10 transition-colors"
            >
              {content.coffeeBridge.primaryCta.href === '/order'
                ? 'Ver menú completo'
                : 'Pedir bebidas frías'}
            </Link>
            <a
              href={businessProfile.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-modern text-[10px] font-bold uppercase tracking-[0.22em] rounded-full border border-white/15 text-white/80 px-6 py-3 hover:border-[#D4B88E]/50 hover:text-[#D4B88E] transition-colors"
            >
              Cómo llegar
            </a>
          </div>
        </section>

        {content.faqs.length > 0 && (
          <section id="preguntas-frecuentes" className="scroll-mt-24 space-y-4">
            <h2 className="font-modern text-[10px] font-bold uppercase tracking-[0.3em] text-[#B89B72]">
              Preguntas frecuentes
            </h2>
            <div className="divide-y divide-white/10 border-y border-white/10">
              {content.faqs.map((faq) => (
                <details key={faq.question} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-[#F4EDDF] text-sm md:text-base font-medium [&::-webkit-details-marker]:hidden">
                    <span>{faq.question}</span>
                    <span
                      aria-hidden="true"
                      className="mt-0.5 text-[#D4B88E] transition-transform duration-200 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-white/70 text-sm leading-relaxed text-pretty">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}

        {relatedGuides.length > 0 && (
          <section aria-label="Guías relacionadas" className="space-y-5 pt-4">
            <h2 className="font-modern text-[10px] font-bold uppercase tracking-[0.3em] text-[#B89B72]">
              Sigue explorando Roldanillo
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {relatedGuides.map((related) => (
                <Link
                  key={related.slug}
                  to={`/guias/${related.slug}`}
                  className="rounded-2xl border border-white/10 bg-[#241710] p-5 space-y-2 hover:border-[#D4B88E]/40 transition-colors flex flex-col justify-between"
                >
                  <span className="font-display italic text-xl text-[#F4EDDF] leading-snug">
                    {related.title}
                  </span>
                  <span className="font-modern text-[9px] font-bold uppercase tracking-[0.22em] text-[#D4B88E]">
                    Leer guía →
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </GuideLayout>
  );
};

export default GuideDetailPage;
