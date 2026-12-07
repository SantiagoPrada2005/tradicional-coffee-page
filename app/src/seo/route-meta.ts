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
    title: `${brand} | Cafetería y Frappés en Roldanillo, Valle`,
    description:
      'Café de especialidad, frappés, bebidas frías y calientes en el Parque Central de Roldanillo, frente a Lara. Pide a domicilio en línea.',
    canonical: `${SITE_URL}/`,
    indexable: true,
    outputFile: 'index.html',
    changefreq: 'weekly',
    priority: 1.0,
  },
  '/menu': {
    path: '/menu',
    title: `Menú Digital | ${brand} Roldanillo`,
    description:
      'Menú con precios de Tradicional Coffee en Roldanillo: frappés, café caliente y frío, lattes, capuccinos, granizados y postres.',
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
      'Pide frappés y café a domicilio en Roldanillo. Arma tu pedido en línea y confírmalo por WhatsApp con Tradicional Coffee.',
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
