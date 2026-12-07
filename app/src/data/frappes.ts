import type { Product } from '../types/product';

export type { Product };

export function parseProductPrice(priceStr: string): number {
  const numeric = priceStr.replace(/[^0-9]/g, '');
  return numeric ? parseInt(numeric, 10) : 0;
}

export const orderProducts: Product[] = [
  // FRAPPÉS
  {
    id: 29,
    name: "Frappé de Café",
    description: "Nuestro clásico frappé de café colombiano helado, cremoso y refrescante.",
    price: "$12.000",
    image: "/images/frappe-cafe.webp",
    alt: "Frappé de Café en Tradicional Coffee Roldanillo",
    category: 'frappe',
    tag: { label: "FRAPPÉ" }
  },
  {
    id: 30,
    name: "Frappé de Nutella",
    description: "Granizado cremoso con auténtica crema de cacao y avellanas para los amantes del chocolate.",
    price: "$12.000",
    image: "/images/frappe-nutella.webp",
    alt: "Frappé de Nutella en Tradicional Coffee Roldanillo",
    category: 'frappe',
    tag: { label: "FRAPPÉ · FAVORITO" }
  },
  {
    id: 28,
    name: "Frappé de Milo",
    description: "Granizado cremoso de Milo batido con hielo y un sabor achocolatado único.",
    price: "$12.000",
    image: "/images/frappe-milo.webp",
    alt: "Frappé de Milo en Tradicional Coffee Roldanillo",
    category: 'frappe',
    tag: { label: "FRAPPÉ" }
  },
  {
    id: 31,
    name: "Frappé de Mocca",
    description: "Equilibrio helado entre café espresso, chocolate y crema batida.",
    price: "$12.000",
    image: "/images/frappe-moca.webp",
    alt: "Frappé de Mocca en Tradicional Coffee Roldanillo",
    category: 'frappe',
    tag: { label: "FRAPPÉ" }
  },
  {
    id: 32,
    name: "Frappé de Coco Limón",
    description: "Combinación tropical y refrescante de crema de coco con un toque cítrico de limón.",
    price: "$12.000",
    image: "/images/frappe-coco-limon.webp",
    alt: "Frappé de Coco Limón en Tradicional Coffee Roldanillo",
    category: 'frappe',
    tag: { label: "FRAPPÉ" }
  },
  {
    id: 40,
    name: "Frappé de Oreo",
    description: "Delicioso frappé cremoso con trozos de galleta Oreo y crema chantilly.",
    price: "$12.000",
    image: "/images/frappe-oreo.webp",
    alt: "Frappé de Oreo con crema chantilly en Tradicional Coffee Roldanillo",
    category: 'frappe',
    tag: { label: "FRAPPÉ · POPULAR" }
  },
  {
    id: 33,
    name: "Frappé Té Chai",
    description: "Preparación americana única con té negro, canela y especias aromáticas.",
    price: "$15.000",
    image: "/images/frappe-te-chai.webp",
    alt: "Frappé Té Chai en Tradicional Coffee Roldanillo",
    category: 'frappe',
    tag: { label: "FRAPPÉ ESPECIAL" }
  },
  {
    id: 41,
    name: "Frappuccino",
    description: "El sabor del frappé de café espresso con crema de whisky logrando una textura única.",
    price: "$15.000",
    image: "/images/frappucchino.webp",
    alt: "Frappuccino especial en Tradicional Coffee Roldanillo",
    category: 'frappe',
    tag: { label: "ESPECIALIDAD" }
  },

  // CAFÉS FRÍOS
  {
    id: 14,
    name: "Americano frío",
    description: "Espresso doble servido sobre agua fría y hielo, refrescante y con notas intensas de café.",
    price: "$5.000",
    image: "/images/americano-frio.webp",
    alt: "Americano frío en Tradicional Coffee Roldanillo",
    category: 'cold',
    tag: { label: "CAFÉ FRÍO" }
  },
  {
    id: 15,
    name: "Latte frío",
    description: "Espresso sencillo mezclado con leche fría y hielo para refrescar tu tarde en Roldanillo.",
    price: "$8.000",
    image: "/images/latte-frio.webp",
    alt: "Latte frío en Tradicional Coffee Roldanillo",
    category: 'latte',
    tag: { label: "LATTE FRÍO" }
  },
  {
    id: 16,
    name: "Hielatto",
    description: "Nuestra mezcla fría de leche condensada, espresso y leche espumada sobre hielo.",
    price: "$8.000",
    image: "/images/hielatto.webp",
    alt: "Hielatto en Tradicional Coffee Roldanillo",
    category: 'cold',
    tag: { label: "ESPECIALIDAD" }
  },
  // BEBIDAS FRÍAS
  {
    id: 25,
    name: "Milo frío",
    description: "Bebida achocolatada fría y cremosa preparada con abundante Milo y hielo.",
    price: "$8.000",
    image: "/images/milo-frio.webp",
    alt: "Milo frío en Tradicional Coffee Roldanillo",
    category: 'cold',
    tag: { label: "BEBIDA FRÍA" }
  },

  // LIMONADAS Y BEBIDAS
  {
    id: 35,
    name: "Limonada Cerezada",
    description: "Refrescante limonada natural mezclada con dulce sabor a cereza y hielo granizado.",
    price: "$10.000",
    image: "/images/limonada-cereza.webp",
    alt: "Limonada Cerezada en Tradicional Coffee Roldanillo",
    category: 'cold',
    tag: { label: "LIMONADA" }
  }
];

export const FRAPPES_CATALOG = orderProducts;
