/**
 * Metadatos ligeros de las guías locales de Roldanillo.
 *
 * Separado de `guides-content.ts` para que `route-meta.ts` / `useRouteSeo.ts`
 * puedan resolver <title>, meta y canonical de `/guias` y `/guias/:slug`
 * sin arrastrar el texto completo de los artículos al bundle inicial del Home.
 *
 * Archivo TypeScript puro (sin JSX ni APIs del navegador): compatible con el
 * type stripping nativo de Node usado por `scripts/seo-prerender.mjs`.
 */

export type GuideAudience = 'primerizos' | 'visitantes' | 'locales';

export const GUIDE_AUDIENCE_LABELS: Record<GuideAudience, string> = {
  primerizos: 'Primera vez',
  visitantes: 'Visitantes',
  locales: 'Locales',
};

export const GUIDE_SLUGS = [
  'que-hacer-en-roldanillo-un-dia',
  'museo-rayo-y-ruta-cultural',
  'parapente-en-roldanillo',
  'donde-comer-y-tomar-cafe-roldanillo',
  'planes-tarde-noche-roldanillo',
  'que-tomar-en-roldanillo-frappes-y-cafe',
] as const;

export type GuideSlug = (typeof GUIDE_SLUGS)[number];

export interface GuideMeta {
  slug: GuideSlug;
  title: string;
  seoTitle: string;
  seoDescription: string;
  excerpt: string;
  audience: GuideAudience[];
  readingMinutes: number;
  publishedAt: string; // YYYY-MM-DD
  updatedAt: string; // YYYY-MM-DD
  heroImage: {
    src: string; // Solo visual dentro de la página; og:image usa og-tradicional-coffee.jpg
    alt: string;
    width: number;
    height: number;
  };
  relatedSlugs: GuideSlug[];
  priority: number;
}

export const guidesMeta: GuideMeta[] = [
  {
    slug: 'que-hacer-en-roldanillo-un-dia',
    title: 'Qué hacer en Roldanillo en un día: ruta por el Pueblo Mágico',
    seoTitle: 'Qué hacer en Roldanillo en un día | Guía local',
    seoDescription:
      'Itinerario práctico de mañana, tarde y noche por Roldanillo Pueblo Mágico: Parque Central Elías Guerrero, Museo Rayo, La Ermita, murales y parada de café.',
    excerpt:
      'Una ruta caminable de un día para recorrer el Parque Central, el arte urbano, el Museo Rayo y cerrar la tarde frente al parque.',
    audience: ['primerizos', 'visitantes'],
    readingMinutes: 5,
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-25',
    heroImage: {
      src: '/images/fondo-hero-1536w.webp',
      alt: 'Ambiente de Tradicional Coffee en el Parque Central de Roldanillo, Valle del Cauca',
      width: 1536,
      height: 1024,
    },
    relatedSlugs: [
      'museo-rayo-y-ruta-cultural',
      'parapente-en-roldanillo',
      'donde-comer-y-tomar-cafe-roldanillo',
    ],
    priority: 0.8,
  },
  {
    slug: 'museo-rayo-y-ruta-cultural',
    title: 'Museo Rayo y ruta cultural por Roldanillo',
    seoTitle: 'Museo Rayo y ruta cultural en Roldanillo | Guía',
    seoDescription:
      'Descubre el legado de Omar Rayo, qué incluye el paseo cultural por el Museo Rayo, La Ermita y los murales de Roldanillo Pueblo Mágico, más consejos prácticos.',
    excerpt:
      'Un recorrido tranquilo por el arte geométrico, La Ermita y las calles llenas de color que explican por qué llaman a Roldanillo la Tierra del Arte.',
    audience: ['primerizos', 'visitantes'],
    readingMinutes: 4,
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-25',
    heroImage: {
      src: '/images/capuccino.webp',
      alt: 'Capuccino caliente de Tradicional Coffee cerca del Parque Central de Roldanillo',
      width: 800,
      height: 1067,
    },
    relatedSlugs: [
      'que-hacer-en-roldanillo-un-dia',
      'donde-comer-y-tomar-cafe-roldanillo',
      'planes-tarde-noche-roldanillo',
    ],
    priority: 0.8,
  },
  {
    slug: 'parapente-en-roldanillo',
    title: 'Parapente en Roldanillo: guía práctica para viajeros',
    seoTitle: 'Parapente en Roldanillo: qué saber antes de ir',
    seoDescription:
      'Guía práctica sobre Roldanillo como capital del vuelo libre: el Cerro El Volador, la temporada de inicio de año, consejos de clima cálido e hidratación.',
    excerpt:
      'Todo lo básico antes de subir al Cerro El Volador o ver las competencias de comienzo de año en Roldanillo, sin perderte los descansos del centro.',
    audience: ['visitantes', 'primerizos'],
    readingMinutes: 5,
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-25',
    heroImage: {
      src: '/images/limonada-cereza.webp',
      alt: 'Limonada cerezada fría ideal después de volar en parapente en Roldanillo',
      width: 800,
      height: 1067,
    },
    relatedSlugs: [
      'que-hacer-en-roldanillo-un-dia',
      'que-tomar-en-roldanillo-frappes-y-cafe',
      'donde-comer-y-tomar-cafe-roldanillo',
    ],
    priority: 0.8,
  },
  {
    slug: 'donde-comer-y-tomar-cafe-roldanillo',
    title: 'Dónde comer y tomar café en Roldanillo según tu zona y plan',
    seoTitle: 'Dónde comer y tomar café en Roldanillo | Zonas',
    seoDescription:
      'Mapa de zonas para comer, parchear y tomar café en Roldanillo: Parque Central Elías Guerrero, Calle de los Poetas (Calle 8) y recomendaciones según la hora.',
    excerpt:
      'Cómo orientarte por las principales zonas gastronómicas y de encuentro de Roldanillo para elegir el plan adecuado según el momento del día.',
    audience: ['locales', 'visitantes'],
    readingMinutes: 4,
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-25',
    heroImage: {
      src: '/images/latte-frio.webp',
      alt: 'Latte frío preparado en Tradicional Coffee en el Parque Central de Roldanillo',
      width: 800,
      height: 1067,
    },
    relatedSlugs: [
      'planes-tarde-noche-roldanillo',
      'que-tomar-en-roldanillo-frappes-y-cafe',
      'que-hacer-en-roldanillo-un-dia',
    ],
    priority: 0.8,
  },
  {
    slug: 'planes-tarde-noche-roldanillo',
    title: 'Planes de tarde y noche en Roldanillo para locales y visitantes',
    seoTitle: 'Planes de tarde y noche en Roldanillo | Qué hacer',
    seoDescription:
      'Ideas para el tardeo y la noche en Roldanillo: caminar por el Parque Central, recorrer la Calle 8, disfrutar arte al aire libre y cerrar con café o postre.',
    excerpt:
      'Cuando baja el calor en el norte del Valle, el pueblo cambia de ritmo: ideas tranquilas y sociales para salir en pareja, con amigos o en familia.',
    audience: ['locales', 'visitantes'],
    readingMinutes: 4,
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-25',
    heroImage: {
      src: '/images/torta.webp',
      alt: 'Porción de torta artesanal para acompañar un café en la tarde en Roldanillo',
      width: 800,
      height: 1067,
    },
    relatedSlugs: [
      'donde-comer-y-tomar-cafe-roldanillo',
      'que-tomar-en-roldanillo-frappes-y-cafe',
      'museo-rayo-y-ruta-cultural',
    ],
    priority: 0.7,
  },
  {
    slug: 'que-tomar-en-roldanillo-frappes-y-cafe',
    title: 'Qué tomar en Roldanillo: guía de frappés, cafés y bebidas según el clima',
    seoTitle: 'Qué tomar en Roldanillo: frappés, café y frías',
    seoDescription:
      'Elige tu bebida ideal para el clima cálido de Roldanillo: frappés cremosos, café frío, limonadas y opciones calientes o postres para la tarde y noche.',
    excerpt:
      'Desde frappés bien helados para el calor del mediodía hasta un capuccino o chocolate caliente cuando cae la tarde en el Parque Central.',
    audience: ['locales', 'visitantes'],
    readingMinutes: 4,
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-25',
    heroImage: {
      src: '/images/frappe-oreo.webp',
      alt: 'Frappé de Oreo de Tradicional Coffee servido frío en Roldanillo',
      width: 800,
      height: 1071,
    },
    relatedSlugs: [
      'parapente-en-roldanillo',
      'planes-tarde-noche-roldanillo',
      'donde-comer-y-tomar-cafe-roldanillo',
    ],
    priority: 0.7,
  },
];

export const getGuideMetaBySlug = (slug: string): GuideMeta | undefined =>
  guidesMeta.find((guide) => guide.slug === slug);
