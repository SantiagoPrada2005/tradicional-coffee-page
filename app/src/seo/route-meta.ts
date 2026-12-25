/**
 * Metadatos SEO por ruta: fuente única de verdad.
 *
 * Los consumen:
 *  - `<RouteSeo />` (React 19 hoisting de <title>/<meta>/<link>) en navegación cliente.
 *  - `scripts/seo-prerender.mjs` para generar HTML estático por ruta + sitemap.xml.
 *
 * Datos puros (sin JSX ni APIs del navegador) para poder importarse desde Node.
 */
import { SITE_URL, businessProfile } from '../data/business-profile.ts';
import { guidesMeta } from '../data/guides-meta.ts';

export type IndexableRoute = '/' | '/menu' | '/order';

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  canonical: string;
  indexable: boolean;
  ogType?: 'website' | 'article';
  ogImage?: {
    url: string;
    width: number;
    height: number;
    alt: string;
  };
  publishedAt?: string;
  updatedAt?: string;
  /** Archivo HTML generado en dist/ (Cloudflare Pages sirve `menu.html` en `/menu`). */
  outputFile?: string;
  changefreq?: 'daily' | 'weekly' | 'monthly';
  priority?: number;
}

const brand = businessProfile.name;

export const routeMeta: Record<IndexableRoute, RouteMeta> = {
  '/': {
    path: '/',
    title: `${brand} | Cafetería y Frappés en Roldanillo`,
    description:
      'Tu parada obligada en Roldanillo Pueblo Mágico: frappés, café y postres en el Parque Central (frente al Ara). Domicilios y recogida 8 a.m.–10 p.m.',
    canonical: `${SITE_URL}/`,
    indexable: true,
    ogType: 'website',
    outputFile: 'index.html',
    changefreq: 'weekly',
    priority: 1.0,
  },
  '/menu': {
    path: '/menu',
    title: `Menú con Precios | ${brand} Roldanillo`,
    description:
      'Descubre qué tomar en Roldanillo Pueblo Mágico: frappés desde $12.000, espresso, lattes, capuccinos, limonadas y tortas en el Parque Central de Roldanillo.',
    canonical: `${SITE_URL}/menu`,
    indexable: true,
    ogType: 'website',
    outputFile: 'menu.html',
    changefreq: 'weekly',
    priority: 0.9,
  },
  '/order': {
    path: '/order',
    title: `Pedir a Domicilio | ${brand} Roldanillo`,
    description:
      'Pide frappés (Oreo, Nutella, Milo), cafés fríos y limonadas a domicilio o para recoger en Roldanillo, Valle. Arma tu pedido en línea y confirma por WhatsApp.',
    canonical: `${SITE_URL}/order`,
    indexable: true,
    ogType: 'website',
    outputFile: 'order.html',
    changefreq: 'weekly',
    priority: 0.8,
  },
};

export const guidesIndexMeta: RouteMeta = {
  path: '/guias',
  title: `Guías de Roldanillo | ${brand}`,
  description:
    'Guías prácticas de Roldanillo Pueblo Mágico: qué hacer en un día, Museo Rayo, parapente en el Cerro El Volador, dónde comer, planes de noche y frappés.',
  canonical: `${SITE_URL}/guias`,
  indexable: true,
  ogType: 'website',
  ogImage: businessProfile.ogImage,
  outputFile: 'guias.html',
  changefreq: 'monthly',
  priority: 0.8,
};

export const guideRouteMetas: RouteMeta[] = guidesMeta.map((guide) => ({
  path: `/guias/${guide.slug}`,
  title: guide.seoTitle,
  description: guide.seoDescription,
  canonical: `${SITE_URL}/guias/${guide.slug}`,
  indexable: true,
  ogType: 'article',
  ogImage: businessProfile.ogImage,
  publishedAt: guide.publishedAt,
  updatedAt: guide.updatedAt,
  outputFile: `guias/${guide.slug}.html`,
  changefreq: 'monthly',
  priority: guide.priority,
}));

export const allPrerenderRoutes: RouteMeta[] = [
  ...Object.values(routeMeta),
  guidesIndexMeta,
  ...guideRouteMetas,
];

export const notFoundGuideMeta: RouteMeta = {
  path: '/guias',
  title: `Guía no encontrada | ${brand}`,
  description: 'La guía solicitada no existe. Explora todas nuestras guías locales de Roldanillo.',
  canonical: `${SITE_URL}/guias`,
  indexable: false,
  ogType: 'website',
};

export const adminMeta: RouteMeta = {
  path: '/admin',
  title: `Admin | ${brand}`,
  description: 'Panel interno.',
  canonical: `${SITE_URL}/admin`,
  indexable: false,
  ogType: 'website',
};

const normalizePath = (pathname: string): string => {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
};

export const getRouteMeta = (pathname: string): RouteMeta => {
  const normalized = normalizePath(pathname);
  if (normalized.startsWith('/admin')) return adminMeta;
  if (normalized === '/guias') return guidesIndexMeta;
  if (normalized.startsWith('/guias/')) {
    return guideRouteMetas.find((meta) => meta.path === normalized) ?? notFoundGuideMeta;
  }
  return routeMeta[normalized as IndexableRoute] ?? routeMeta['/'];
};
