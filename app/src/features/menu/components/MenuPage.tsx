import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import ProductModal from './ProductModal';
import { useMenuPage } from '../hooks/useMenuPage';

const MenuPage: React.FC = () => {
    const containerRef = useRef<HTMLDivElement>(null);
    const {
        categories,
        activeCategory,
        filteredProducts,
        selectedProduct,
        isModalOpen,
        handleCategoryChange,
        handleProductClick,
        closeModal
    } = useMenuPage(containerRef);

    return (
        <div ref={containerRef} className="relative bg-[#1C110C] min-h-screen font-body text-white pb-32">

            {/* Background Image - Match Hero */}
            <div
                className="fixed inset-0 z-0 h-full w-full bg-cover bg-center"
                style={{ backgroundImage: `url('/images/fondo-hero.webp')`, filter: 'grayscale(30%) brightness(0.2)' }}
            />
            {/* Dark gradient overlay */}
            <div className="fixed inset-0 z-0 bg-linear-to-t from-[#1C110C] via-[#1C110C]/80 to-transparent"></div>

            {/* Header / Hero */}
            <header className="relative pt-20 pb-32 px-6 overflow-hidden z-10">

                <div className="max-w-7xl mx-auto relative z-10">
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-20">
                        <Link to="/" className="menu-back-btn inline-flex items-center gap-3 font-modern text-[10px] font-bold uppercase tracking-[0.3em] text-white/50 hover:text-[#D4B88E] transition-colors group">
                            <span aria-hidden="true" className="material-symbols-outlined text-sm transition-transform group-hover:-translate-x-1">arrow_back</span>
                            Volver al inicio
                        </Link>
                        <Link to="/order" className="font-modern text-[10px] font-bold uppercase tracking-[0.25em] rounded-full bg-[#D4B88E] text-[#1C110C] px-5 py-2.5 hover:bg-white transition-colors">
                            Pedir a domicilio
                        </Link>
                    </div>

                    <div className="menu-hero-text max-w-4xl">
                        <span className="font-modern text-xs font-bold uppercase tracking-[0.4em] text-[#D4B88E] mb-6 block">Menú Digital · Roldanillo Pueblo Mágico</span>
                        <h1 className="font-display text-4xl sm:text-7xl md:text-8xl leading-[0.9] mb-10 italic text-white">
                            Café y Frappés <br /> <span className="not-italic text-[#D4B88E] font-modern font-black uppercase tracking-tighter">en Roldanillo</span>
                        </h1>
                        <p className="text-white/60 text-lg md:text-xl leading-relaxed max-w-2xl">
                            Carta con precios en el Parque Central de Roldanillo, Valle del Cauca: granos de origen, frappés artesanales, lattes fríos, limonadas y postres para tu visita o domicilio.
                        </p>
                    </div>
                </div>
            </header>

            {/* Filter Bar */}
            <div className="sticky top-0 z-50 bg-[#1C110C]/80 backdrop-blur-xl border-y border-white/10 mb-24">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex gap-10 overflow-x-auto no-scrollbar py-8">
                        {categories.map((cat) => (
                            <button
                                key={cat.id}
                                onClick={() => handleCategoryChange(cat.id)}
                                className={`filter-btn relative shrink-0 font-modern text-[11px] font-bold uppercase tracking-[0.2em] transition-colors py-2 ${activeCategory === cat.id ? 'text-white' : 'text-white/40 hover:text-white'
                                    }`}
                            >
                                {cat.label}
                                {activeCategory === cat.id && (
                                    <div
                                        className="filter-indicator absolute bottom-0 left-0 right-0 h-[2px] bg-[#D4B88E]"
                                    />
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Product Listing */}
            <main className="relative max-w-7xl mx-auto px-6 z-10">
                <h2 className="sr-only">Catálogo de productos</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 lg:gap-x-24 gap-y-16">
                    {filteredProducts.map((product) => {
                        return (
                            <article
                                key={product.id}
                                id={`prod-${product.id}`}
                                className="product-card relative group flex flex-col sm:flex-row items-center sm:items-start gap-8 pb-12 border-b border-white/10 scroll-mt-28"
                            >
                                <div className="h-48 w-40 sm:h-48 sm:w-36 shrink-0 rounded-2xl overflow-hidden relative shadow-2xl bg-[#2A1B14]">
                                    {product.image ? (
                                        <img
                                            src={product.image}
                                            alt={product.alt || product.name}
                                            width={144}
                                            height={192}
                                            loading="lazy"
                                            decoding="async"
                                            className="w-full h-full object-cover grayscale-20 group-hover:grayscale-0 group-hover:scale-110 transition-transform duration-1000 ease-out"
                                        />
                                    ) : (
                                        <div className="absolute inset-0 flex items-center justify-center text-white/10">
                                            <span aria-hidden="true" className="material-symbols-outlined text-4xl">coffee</span>
                                        </div>
                                    )}
                                </div>

                                <div className="grow flex flex-col justify-between h-full pt-1 text-center sm:text-left">
                                    <div>
                                        <div className="flex flex-col sm:flex-row justify-between items-center sm:items-start mb-4 gap-2 sm:gap-4">
                                            <h3 className="font-display text-3xl md:text-4xl text-white leading-none group-hover:text-[#D4B88E] transition-colors">{product.name}</h3>
                                            <span className="font-modern text-xl font-bold text-[#D4B88E] italic">{product.price}</span>
                                        </div>
                                        <p className="text-white/60 text-sm md:text-base leading-relaxed max-w-md mx-auto sm:mx-0">{product.description}</p>
                                    </div>

                                    <div className="flex flex-col sm:flex-row items-center gap-4 mt-6">
                                        <span className="font-modern text-[9px] font-bold uppercase tracking-widest text-[#D4B88E] bg-[#D4B88E]/10 px-3 py-1 rounded-full">{product.category}</span>
                                        <span className="hidden sm:block w-12 h-1 bg-white/10"></span>
                                        <button
                                            type="button"
                                            onClick={() => handleProductClick(product)}
                                            className="after:absolute after:inset-0 cursor-pointer font-modern text-[9px] font-bold uppercase tracking-[0.2em] text-white/40 group-hover:text-white transition-colors flex items-center gap-2"
                                        >
                                            Ver detalles
                                            <span aria-hidden="true" className="material-symbols-outlined text-xs group-hover:translate-x-1 transition-transform">arrow_forward</span>
                                        </button>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>

                {filteredProducts.length === 0 && (
                    <div className="py-40 text-center">
                        <span className="material-symbols-outlined text-6xl text-white/10 mb-6">coffee_maker</span>
                        <p className="font-modern text-sm uppercase tracking-widest text-white/40">Próximamente más sabores en esta categoría</p>
                    </div>
                )}
            </main>

            <ProductModal
                product={selectedProduct}
                isOpen={isModalOpen}
                onClose={closeModal}
            />
        </div>
    );
};

export default MenuPage;
