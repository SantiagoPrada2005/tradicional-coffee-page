import type { AccordionItemData } from '../types';

// Los más pedidos (extraído de products.ts para no cargar el catálogo completo en el Home)
export const accordionItems: AccordionItemData[] = [
    {
        id: 1,
        title: 'Frappé',
        imageUrl: "/images/frappe-oreo.webp",
    },
    {
        id: 2,
        title: 'Café',
        imageUrl: "/images/torta.webp",
    },
    {
        id: 3,
        title: 'Latte',
        imageUrl: "/images/latte-frio.webp",
    },
    {
        id: 4,
        title: 'Bebidas Calientes',
        imageUrl: "/images/chocolatemars.webp",
    },
    {
        id: 5,
        title: 'Bebidas Frías',
        imageUrl: "/images/limonada-cereza.webp",
    },
];
