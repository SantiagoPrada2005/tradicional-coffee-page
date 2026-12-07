import type { SiteConfig } from '../types';
import { businessProfile, fullAddress } from './business-profile';

export const siteConfig: SiteConfig = {
    brand: {
        name: businessProfile.name,
        shortName: "Tradicional Coffee",
        logo: "/images/logo.webp",
        description: "Disfruta de la tradición del café en cada sorbo.\nLa experiencia definitiva en el corazón de Roldanillo, ofreciendo café artesanal de alta calidad, innovadores granizados y bebidas refrescantes. Un espacio para conectar y crear momentos memorables."
    },
    hero: {
        title: "Sabor auténtico en el corazón de Roldanillo",
        cta: "Ver Menú",
        tags: ["Frappes", "Iced Latte", "Espresso Tonic", "Coffees"]
    },
    contact: {
        email: "hola@tradicionalcoldhub.com",
        phone: businessProfile.phone.display,
        address: fullAddress()
    },
    navigation: {
        header: [
            { label: "Pedir Frappes", href: "/order" },
            { label: "Menú", href: "/menu" },
            { label: "Ubicación", href: "/#mapa" },
            { label: "Nosotros", href: "/#redes" }
        ],
        actionButton: {
            label: "Cómo llegar",
            href: businessProfile.mapsUrl
        }
    },
    social: {
        instagram: {
            handle: "@tradicionalcoffee",
            url: businessProfile.social.instagram,
            label: "Instagram"
        },
        tiktok: {
            handle: "@tradicionalcoffeerol",
            url: businessProfile.social.tiktok,
            label: "TikTok"
        },
        generic: [
            { platform: "public", icon: "public", url: "#" },
            { platform: "mail", icon: "mail", url: "#" }
        ]
    },
    footer: {
        company: [
            { label: "Nosotros", href: "#" },
            { label: "Carreras", href: "#" },
            { label: "Prensa", href: "#" }
        ],
        legal: [
            { label: "Términos", href: "#" },
            { label: "Privacidad", href: "#" },
            { label: "Cookies", href: "#" }
        ],
        copyright: `© ${new Date().getFullYear()} Tradicional Coffee. Todos los derechos reservados.`
    },
    newsletter: {
        title: "Únete a más de",
        highlight: "10k amantes",
        suffix: "del café frío",
        description: "Suscríbete a nuestro newsletter para ofertas exclusivas"
    }
};
