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

export type IndexableRoute = '/' | '/menu' | '/order';

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  canonical: string;
  indexable: boolean;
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
      'Tu parada obligada en Roldanillo Pueblo Mágico: frappés, café y postres en el Parque Central (frente a Lara). Domicilios y recogida 8 a.m.–10 p.m.',
    canonical: `${SITE_URL}/`,
    indexable: true,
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
    outputFile: 'order.html',
    changefreq: 'weekly',
    priority: 0.8,
  },
};

export const adminMeta: RouteMeta = {
  path: '/admin',
  title: `Admin | ${brand}`,
  description: 'Panel interno.',
  canonical: `${SITE_URL}/admin`,
  indexable: false,
};

export const getRouteMeta = (pathname: string): RouteMeta => {
  if (pathname.startsWith('/admin')) return adminMeta;
  return routeMeta[pathname as IndexableRoute] ?? routeMeta['/'];
};
