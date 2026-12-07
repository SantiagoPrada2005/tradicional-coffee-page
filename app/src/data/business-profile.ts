/**
 * Fuente única de verdad del negocio (NAP + SEO local).
 *
 * Todo lo que Google compara con el Perfil de Negocio (nombre, dirección,
 * teléfono, horario, coordenadas) sale de aquí: componentes de UI, JSON-LD,
 * metadatos por ruta y el sitemap generado en el build.
 *
 * ⚠️ Debe coincidir EXACTAMENTE con la ficha de Google Maps.
 * Los campos marcados con TODO(GBP) deben confirmarse contra esa ficha.
 *
 * Este archivo es importado también por `scripts/seo-prerender.mjs`
 * (Node >= 22.18 con type stripping nativo), así que solo puede contener
 * datos puros: nada de imports, JSX ni APIs del navegador.
 */

export const SITE_URL = 'https://tradicional-coffee.shop';

export const businessProfile = {
  name: 'Tradicional Coffee',
  legalCategory: 'Cafetería',
  slogan: 'Cafetería y frappés en Roldanillo, Valle',
  url: SITE_URL,
  logo: `${SITE_URL}/images/logo.webp`,
  ogImage: {
    url: `${SITE_URL}/images/og-tradicional-coffee.jpg`,
    width: 1200,
    height: 630,
    alt: 'Frappé de Tradicional Coffee, cafetería en Roldanillo, Valle del Cauca',
  },

  address: {
    // TODO(GBP): confirmar que coincide carácter por carácter con la ficha.
    street: 'Cra. 7 #7-40',
    reference: 'Parque Central Elías Guerrero, frente a Lara',
    locality: 'Roldanillo',
    region: 'Valle del Cauca',
    postalCode: '761520',
    countryCode: 'CO',
    countryName: 'Colombia',
  },

  // TODO(GBP): reemplazar por las coordenadas exactas del pin de la ficha.
  geo: { latitude: 4.411, longitude: -76.1542 },

  phone: {
    display: '+57 314 777 4388',
    e164: '+573147774388',
  },

  hours: {
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '08:00',
    closes: '22:00',
    display: 'Todos los días, 8:00 a. m. – 10:00 p. m.',
  },

  // TODO(GBP): reemplazar por el enlace "Compartir" de la ficha (maps.app.goo.gl/...).
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Tradicional+Coffee+Parque+Central+Roldanillo',
  mapsEmbedUrl:
    'https://maps.google.com/maps?q=Tradicional%20Coffee%20Roldanillo&t=&z=16&ie=UTF8&iwloc=&output=embed',

  areaServed: 'Roldanillo, Valle del Cauca',
  servesCuisine: ['Café', 'Café de especialidad', 'Frappés', 'Bebidas frías', 'Postres'],
  priceRange: '$',

  social: {
    instagram: 'https://www.instagram.com/tradicional_coffee_roldanillo/',
    tiktok: 'https://www.tiktok.com/@tradicionalcoffeerol',
  },
} as const;

export type BusinessProfile = typeof businessProfile;

export const whatsappUrl = (text?: string): string =>
  `https://wa.me/${businessProfile.phone.e164.replace('+', '')}` +
  (text ? `?text=${encodeURIComponent(text)}` : '');

export const fullAddress = (): string => {
  const a = businessProfile.address;
  return `${a.street}, ${a.locality}, ${a.region}`;
};

/** Preguntas frecuentes: se muestran en el home y alimentan el JSON-LD FAQPage. */
export const localFaqs = [
  {
    question: '¿Cuál es el horario de Tradicional Coffee en Roldanillo?',
    answer: `Abrimos ${businessProfile.hours.display.toLowerCase()}.`,
  },
  {
    question: '¿Hacen domicilios de café y frappés en Roldanillo?',
    answer:
      'Sí. Puedes armar tu pedido en línea desde la sección "Pedir" y lo confirmamos por WhatsApp para enviarlo a tu dirección en Roldanillo.',
  },
  {
    question: '¿Dónde queda la cafetería?',
    answer: `Estamos en ${businessProfile.address.street}, ${businessProfile.address.reference}, en el centro de Roldanillo, Valle del Cauca.`,
  },
  {
    question: '¿Qué puedo pedir?',
    answer:
      'Frappés (Oreo, Nutella, Milo, moca, té chai y más), café caliente y frío, lattes, capuccinos, granizados y postres. Mira el menú digital completo con precios.',
  },
] as const;
