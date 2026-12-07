import { useState, useMemo } from 'react';
import gsap from 'gsap';
import { Flip, ScrollTrigger } from 'gsap/all';
import { useGSAP } from '@gsap/react';
import { flushSync } from 'react-dom';
import { exploreProducts } from '../../../data/products';
import type { Product } from '../../../types';

gsap.registerPlugin(Flip, ScrollTrigger, useGSAP);

export function useMenuPage(containerRef: React.RefObject<HTMLDivElement | null>) {
    const [activeCategory, setActiveCategory] = useState<string>('all');
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const allProducts = useMemo(() => [...exploreProducts], []);

    const categories = [
        { id: 'all', label: 'Todos' },
        { id: 'frappe', label: 'Frappés' },
        { id: 'cold', label: 'Bebidas Frías' },
        { id: 'latte', label: 'Lattes' },
        { id: 'hot', label: 'Café Caliente' },
        { id: 'dessert', label: 'Delicias' },
    ];

    const filteredProducts = useMemo(() => {
        if (activeCategory === 'all') return allProducts;
        return allProducts.filter(p => p.category === activeCategory);
    }, [activeCategory, allProducts]);

    const handleCategoryChange = (catId: string) => {
        if (catId === activeCategory) return;

        const state = Flip.getState('.product-card, .filter-indicator', { props: 'opacity' });

        flushSync(() => {
            setActiveCategory(catId);
        });

        Flip.from(state, {
            duration: 0.6,
            ease: 'power2.out',
            absolute: true,
            stagger: 0.05,
            onEnter: elements => gsap.fromTo(elements, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4 })
        });
    };

    const handleProductClick = (product: Product) => {
        setSelectedProduct(product);
        setIsModalOpen(true);
    };

    const closeModal = () => setIsModalOpen(false);

    useGSAP(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        // Timeline para la animación de entrada del header y filtros
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.from('.menu-back-btn', { x: -16, duration: 0.5 })
            .from('.menu-hero-text > *', { y: 20, duration: 0.7, stagger: 0.12 }, '-=0.35')
            .from('.filter-btn', { y: 12, duration: 0.4, stagger: 0.06 }, '-=0.4');

        // ScrollTrigger para las tarjetas de productos sin ocultar el DOM inicial (opacity: 1)
        gsap.utils.toArray('.product-card').forEach((card: unknown) => {
            gsap.from(card as HTMLElement, {
                scrollTrigger: {
                    trigger: card as HTMLElement,
                    start: "top 90%",
                    toggleActions: "play none none none"
                },
                y: 24,
                duration: 0.7,
                ease: 'power3.out'
            });
        });

    }, { scope: containerRef });

    return {
        categories,
        activeCategory,
        filteredProducts,
        selectedProduct,
        isModalOpen,
        handleCategoryChange,
        handleProductClick,
        closeModal
    };
}
