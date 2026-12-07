/**
 * Builders de datos estructurados (JSON-LD, Schema.org).
 * Funciones puras: se inyectan en el HTML estático durante el build
 * (scripts/seo-prerender.mjs), de modo que los crawlers los leen sin ejecutar JS.
 */
import { SITE_URL, businessProfile, localFaqs } from '../data/business-profile.ts';
import { exploreProducts } from '../data/products.ts';
import { orderProducts } from '../data/frappes.ts';
import { routeMeta } from './route-meta.ts';
import type { Product, ProductCategory } from '../types/product.ts';

type JsonLd = Record<string, unknown>;

const BUSINESS_ID = `${SITE_URL}/#cafe`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const CATEGORY_LABELS: Record<Exclude<ProductCategory, 'all' | 'nitro'>, string> = {
  frappe: 'Frappés',
  hot: 'Café Caliente',
  latte: 'Lattes',
  cold: 'Bebidas Frías',
  dessert: 'Delicias',
};

const parseCopPrice = (price: string): number | null => {
  if (price.includes('-')) return null;
  const digits = price.replace(/[^0-9]/g, '');
  return digits ? Number.parseInt(digits, 10) : null;
};

const toMenuItemSchema = (product: Product): JsonLd => {
  const numericPrice = parseCopPrice(product.price);
  const item: JsonLd = {
    '@type': 'MenuItem',
    name: product.name,
    description: product.description,
    url: `${SITE_URL}/menu#prod-${product.id}`,
  };
  if (product.image) {
    item.image = `${SITE_URL}${product.image}`;
  }
  if (numericPrice !== null) {
    item.offers = {
      '@type': 'Offer',
      priceCurrency: 'COP',
      price: numericPrice,
      availability: 'https://schema.org/InStock',
    };
  }
  return item;
};

export const cafeSchema = (): JsonLd => {
  const b = businessProfile;
  return {
    '@type': 'CafeOrCoffeeShop',
    '@id': BUSINESS_ID,
    name: b.name,
    slogan: b.slogan,
    url: `${SITE_URL}/`,
    logo: b.logo,
    image: [b.ogImage.url, b.logo],
    telephone: b.phone.e164,
    email: b.email,
    priceRange: b.priceRange,
    currenciesAccepted: 'COP',
    servesCuisine: b.servesCuisine,
    hasMenu: `${SITE_URL}/menu`,
    acceptsReservations: false,
    address: {
      '@type': 'PostalAddress',
      streetAddress: b.address.street,
      addressLocality: b.address.locality,
      addressRegion: b.address.region,
      postalCode: b.address.postalCode,
      addressCountry: b.address.countryCode,
    },
    description: `Cafetería en ${b.address.reference}, ${b.address.locality} Pueblo Mágico, ${b.address.region}. Café de especialidad, frappés, bebidas frías y calientes, con domicilio y recogida en el local.`,
    geo: {
      '@type': 'GeoCoordinates',
      latitude: b.geo.latitude,
      longitude: b.geo.longitude,
    },
    hasMap: b.mapsUrl,
    areaServed: {
      '@type': 'City',
      name: b.areaServed,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: b.hours.days.map((d) => `https://schema.org/${d}`),
        opens: b.hours.opens,
        closes: b.hours.closes,
      },
    ],
    sameAs: [b.social.instagram, b.social.tiktok],
    potentialAction: {
      '@type': 'OrderAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/order`,
        inLanguage: 'es-CO',
        actionPlatform: [
          'https://schema.org/DesktopWebPlatform',
          'https://schema.org/MobileWebPlatform',
        ],
      },
    },
  };
};

export const websiteSchema = (): JsonLd => ({
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: `${SITE_URL}/`,
  name: businessProfile.name,
  inLanguage: 'es-CO',
  publisher: { '@id': BUSINESS_ID },
});

export const faqSchema = (): JsonLd => ({
  '@type': 'FAQPage',
  mainEntity: localFaqs.map((f) => ({
    '@type': 'Question',
    name: f.question,
    acceptedAnswer: { '@type': 'Answer', text: f.answer },
  })),
});

const breadcrumbSchema = (name: string, path: string): JsonLd => ({
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name, item: `${SITE_URL}${path}` },
  ],
});

export const menuSchema = (): JsonLd => {
  const sections = (Object.keys(CATEGORY_LABELS) as Array<keyof typeof CATEGORY_LABELS>)
    .map((category) => {
      const items = exploreProducts.filter((p) => p.category === category);
      if (items.length === 0) return null;
      return {
        '@type': 'MenuSection',
        name: CATEGORY_LABELS[category],
        hasMenuItem: items.map(toMenuItemSchema),
      };
    })
    .filter(Boolean);

  return {
    '@type': 'Menu',
    '@id': `${SITE_URL}/menu#menu`,
    name: `Menú Digital | ${businessProfile.name}`,
    url: `${SITE_URL}/menu`,
    inLanguage: 'es-CO',
    mainEntityOfPage: `${SITE_URL}/menu`,
    hasMenuSection: sections,
  };
};

export const orderWebPageSchema = (): JsonLd => ({
  '@type': 'WebPage',
  '@id': `${SITE_URL}/order#webpage`,
  url: `${SITE_URL}/order`,
  name: routeMeta['/order'].title,
  description: routeMeta['/order'].description,
  inLanguage: 'es-CO',
  isPartOf: { '@id': WEBSITE_ID },
  about: { '@id': BUSINESS_ID },
  mainEntity: {
    '@type': 'ItemList',
    name: 'Productos disponibles para domicilio en Roldanillo',
    numberOfItems: orderProducts.length,
    itemListElement: orderProducts.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: toMenuItemSchema(product),
    })),
  },
});

/** Grafo JSON-LD por ruta. */
export const structuredDataFor = (path: string): JsonLd => {
  const graph: JsonLd[] = [cafeSchema(), websiteSchema()];
  if (path === '/') graph.push(faqSchema());
  if (path === '/menu') graph.push(breadcrumbSchema('Menú', '/menu'), menuSchema());
  if (path === '/order') graph.push(breadcrumbSchema('Pedir a domicilio', '/order'), orderWebPageSchema());
  return { '@context': 'https://schema.org', '@graph': graph };
};
