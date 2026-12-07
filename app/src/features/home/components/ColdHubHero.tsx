import React from 'react';
import { MinimalistHero } from '../../../components/ui/minimalist-hero';
import { siteConfig } from '../../../data/site-config';

const ColdHubHero: React.FC = () => {
    const navLinks = siteConfig.navigation.header.map(item => ({
        label: item.label,
        href: item.href
    }));

    return (
        <section>
            <MinimalistHero
                logoText={siteConfig.brand.name}
                navLinks={navLinks}
                mainText="Tu parada obligada si visitas Roldanillo Pueblo Mágico. Disfruta frappés artesanales, café de origen y bebidas frías frente al Parque Central, con pedidos a domicilio o para recoger."
                readMoreLink="/menu"
                bgImageSrc="/images/fondo-hero.webp"
                imageSrc="/images/frappehero.webp"
                imageAlt="Frappé Oreo de Tradicional Coffee en Roldanillo Pueblo Mágico"
                overlayText={{
                    part1: 'deliciosamente',
                    part2: 'frío.',
                }}
                locationText="Parque Central · Roldanillo, Pueblo Mágico"
            />
        </section>
    );
};

export default ColdHubHero;
