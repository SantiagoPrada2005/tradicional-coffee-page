import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ScrollReveal from '../../../components/animations/ScrollReveal';
import { businessProfile, whatsappUrl } from '../../../data/business-profile';

const SocialLocationHub: React.FC = () => {
    const { address, hours, phone, mapsUrl, mapsEmbedUrl, social, geo } = businessProfile;
    const [showInteractiveMap, setShowInteractiveMap] = useState(false);

    return (
        <section className="bg-[#1C110C] font-body text-white relative min-h-100dvh flex flex-col justify-between pt-4 pb-24 md:py-4 overflow-hidden">

            {/* --- FONDO DE IMAGEN RESPONSIVO (LAZY) --- */}
            <picture aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 opacity-30">
                <source
                    type="image/avif"
                    srcSet="/images/fondo-hero-768w.avif 768w, /images/fondo-hero-1536w.avif 1536w"
                    sizes="100vw"
                />
                <source
                    type="image/webp"
                    srcSet="/images/fondo-hero-768w.webp 768w, /images/fondo-hero-1536w.webp 1536w"
                    sizes="100vw"
                />
                <img
                    src="/images/fondo-hero.webp"
                    alt=""
                    width={1536}
                    height={1024}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                />
            </picture>
            {/* opacidad */}
            <div className="absolute inset-0 z-0 bg-linear-to-b from-[#1C110C]/80 to-[#1C110C]/90"></div>

            {/* Contenedor principal: flex-1 lo estira, flex-col y justify-center centran todo verticalmente */}
            <div className="relative z-10 w-full max-w-5xl mx-auto px-6 flex-1 flex flex-col justify-center gap-4 md:gap-6 py-6">

                {/* --- 1. HEADER SECTION --- */}
                <div className="flex flex-col items-center justify-center text-center px-4">
                    <ScrollReveal animation="fade-up" className="max-w-4xl w-full flex flex-col items-center">
                        <span className="font-modern text-[9px] font-bold uppercase tracking-[0.4em] text-[#B89B72] mb-3 block">
                            Comunidad
                        </span>
                        <h2 className="font-display text-3xl md:text-5xl lg:text-6xl text-[#D4B88E] mb-3 italic leading-none whitespace-nowrap">
                            Síguenos en las redes
                        </h2>
                        <p className="text-white/50 text-xs md:text-sm leading-relaxed max-w-sm mx-auto">
                            Más que una cafetería, somos un punto de encuentro para mentes creativas.
                        </p>
                    </ScrollReveal>
                </div>

                {/* --- 2. SOCIAL HUB (DISEÑO CENTRALIZADO) --- */}
                <ScrollReveal id="redes" animation="fade-up" className="relative w-full bg-[#241710]/80 backdrop-blur-sm rounded-3xl border border-white/5 p-8 md:p-12 flex flex-col md:flex-row items-center justify-around gap-10 md:gap-4 group mb-4">

                    {/* Contenedor de luz de fondo */}
                    <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none z-0">
                        <div className="absolute inset-0 bg-linear-to-t from-[#3A2818]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                    </div>

                    {/* --- IZQUIERDA: TIKTOK --- */}
                    <a
                        href={social.tiktok}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative z-10 flex flex-col items-center gap-1 hover:scale-110 hover:-translate-y-1 transition-transform duration-300"
                        aria-label="Ir a TikTok"
                    >
                        <svg aria-hidden="true" className="w-8 h-8 md:w-10 md:h-10 fill-[#D4B88E] mb-3 drop-shadow-md" viewBox="0 0 448 512">
                            <path d="M448 209.9a210.1 210.1 0 0 1 -122.8-39.3V349.4A162.6 162.6 0 1 1 185 188.3V278.2a74.6 74.6 0 1 0 52.2 71.2V0l88 0a121.2 121.2 0 0 0 1.9 22.2h0A122.2 122.2 0 0 0 381 102.4a121.4 121.4 0 0 0 67 20.1z" />
                        </svg>
                        <span className="font-modern text-[9px] font-bold uppercase tracking-[0.3em] text-[#B89B72]">TikTok</span>
                    </a>

                    {/* --- CENTRO: IMAGEN 3D RESPONSIVA --- */}
                    <div className="relative z-10 w-56 md:w-72 lg:w-80 shrink-0 flex justify-center items-center">
                        <div className="absolute w-40 h-40 bg-[#D4B88E]/20 rounded-full blur-[50px] scale-150 pointer-events-none"></div>

                        <picture>
                            <source
                                type="image/avif"
                                srcSet="/images/frappe-3d-448w.avif 448w, /images/frappe-3d-640w.avif 640w"
                                sizes="(max-width: 767px) 224px, (max-width: 1023px) 288px, 320px"
                            />
                            <source
                                type="image/webp"
                                srcSet="/images/frappe-3d-448w.webp 448w, /images/frappe-3d-640w.webp 640w"
                                sizes="(max-width: 767px) 224px, (max-width: 1023px) 288px, 320px"
                            />
                            <img
                                src="/images/frappe-3d-640w.webp"
                                alt="Frappé frío de Tradicional Coffee en el Parque Central de Roldanillo"
                                width={640}
                                height={357}
                                loading="lazy"
                                decoding="async"
                                className="relative z-10 w-full h-auto drop-shadow-[0_25px_25px_rgba(0,0,0,0.6)] scale-[1.3] md:scale-[1.5] group-hover:-translate-y-3 group-hover:scale-[1.35] md:group-hover:scale-[1.55] transition-transform duration-700 ease-out"
                            />
                        </picture>
                    </div>

                    {/* --- DERECHA: INSTAGRAM --- */}
                    <a
                        href={social.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative z-10 flex flex-col items-center gap-1 hover:scale-110 hover:-translate-y-1 transition-transform duration-300"
                        aria-label="Ir a Instagram"
                    >
                        <svg aria-hidden="true" className="w-8 h-8 md:w-10 md:h-10 fill-[#D4B88E] mb-3 drop-shadow-md" viewBox="0 0 448 512">
                            <path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z" />
                        </svg>
                        <span className="font-modern text-[9px] font-bold uppercase tracking-[0.3em] text-[#B89B72]">Instagram</span>
                    </a>

                </ScrollReveal>

                {/* --- 3. BANNER CENTRAL (EXPLORA MENÚ) --- */}
                <ScrollReveal animation="zoom-in" className="relative bg-[#3A2818]/90 backdrop-blur-sm rounded-3xl p-5 flex items-center justify-between border border-white/5 group cursor-pointer hover:bg-[#4A3522] transition-colors">
                    <div>
                        <span className="font-modern text-[9px] font-bold uppercase tracking-[0.3em] text-[#B89B72] mb-1 block">Explora · Menú Digital</span>
                        <h3 className="font-display text-xl md:text-2xl text-white italic">
                            <Link to="/menu" className="after:absolute after:inset-0 after:rounded-3xl">
                                Descubre nuestro catálogo completo
                            </Link>
                        </h3>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-[#D4B88E] flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-[#2A1B14]">
                            <path d="M5 12h14" />
                            <path d="m12 5 7 7-7 7" />
                        </svg>
                    </div>
                </ScrollReveal>

                {/* --- 4. BOTTOM BENTO (INFO Y UBICACIÓN) --- */}
                <div id="mapa" className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Info Card */}
                    <ScrollReveal animation="fade-right" className="bg-[#1C110C]/80 backdrop-blur-sm rounded-[1.5rem] p-6 md:p-8 border border-white/10 w-full h-full flex flex-col justify-center">
                        <span className="font-modern text-[9px] font-bold uppercase tracking-[0.3em] text-[#B89B72] mb-4 block">Encuéntranos</span>
                        <address className="not-italic">
                            <div className="mb-5">
                                <span className="text-[10px] text-white/40 uppercase tracking-[0.2em] block mb-1">Dirección</span>
                                <p className="font-display text-lg md:text-xl text-white italic leading-tight">
                                    {address.street},<br />{address.locality}, {address.region}
                                </p>
                                <p className="mt-1 text-white/60 text-xs md:text-sm">{address.reference}</p>
                            </div>
                            <div className="mb-5">
                                <span className="text-[10px] text-white/40 uppercase tracking-[0.2em] block mb-1">Horario</span>
                                <p className="text-[#D4B88E] font-medium text-xs md:text-sm">{hours.display}</p>
                            </div>
                            <div className="mb-6">
                                <span className="text-[10px] text-white/40 uppercase tracking-[0.2em] block mb-1">WhatsApp</span>
                                <a
                                    href={whatsappUrl('Hola, quiero hacer un pedido en Tradicional Coffee')}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-white/90 font-medium text-xs md:text-sm underline decoration-[#D4B88E]/40 underline-offset-4 hover:decoration-[#D4B88E]"
                                >
                                    {phone.display}
                                </a>
                            </div>
                        </address>
                        <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="self-start font-modern text-[10px] font-bold uppercase tracking-[0.25em] rounded-full bg-[#D4B88E] text-[#2A1B14] px-5 py-3 hover:bg-[#E2C38F] transition-colors"
                        >
                            Cómo llegar
                        </a>
                    </ScrollReveal>

                    {/* Visítanos Card - Click-to-load Maps Facade */}
                    <ScrollReveal animation="fade-left" delay={0.15} className="flex flex-col items-center justify-center w-full h-full min-h-[200px]">
                        <div className="relative w-full h-full min-h-[260px] md:min-h-[200px] rounded-[1.5rem] overflow-hidden border border-white/10 bg-[#241710] shadow-lg group">
                            {showInteractiveMap ? (
                                <iframe
                                    src={mapsEmbedUrl}
                                    title={`Mapa: ${businessProfile.name} en ${address.locality}`}
                                    width="100%"
                                    height="100%"
                                    style={{ border: 0 }}
                                    allowFullScreen
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    className="absolute inset-0 w-full h-full"
                                />
                            ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-radial from-[#3A2818]/50 via-[#241710] to-[#1C110C]">
                                    {/* Subtle street grid pattern */}
                                    <svg aria-hidden="true" className="absolute inset-0 w-full h-full opacity-15 pointer-events-none" viewBox="0 0 400 300" preserveAspectRatio="none">
                                        <path d="M0 90 H400 M0 185 H400 M115 0 V300 M275 0 V300" stroke="#D4B88E" strokeWidth="2" />
                                        <path d="M0 140 L400 120 M195 0 L215 300" stroke="#D4B88E" strokeWidth="1" strokeDasharray="6 6" />
                                    </svg>

                                    <div className="relative z-10 flex flex-col items-center gap-3 max-w-xs">
                                        <div className="w-11 h-11 rounded-full bg-[#D4B88E]/15 border border-[#D4B88E]/40 flex items-center justify-center text-[#D4B88E]">
                                            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                                                <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
                                                <circle cx="12" cy="10" r="3" />
                                            </svg>
                                        </div>
                                        <div>
                                            <p className="font-display italic text-xl text-white leading-tight">
                                                {businessProfile.name}
                                            </p>
                                            <p className="text-xs text-white/60 mt-1">
                                                {address.reference} · {geo.latitude.toFixed(4)}° N, {Math.abs(geo.longitude).toFixed(4)}° W
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setShowInteractiveMap(true)}
                                            className="mt-1 cursor-pointer font-modern text-[10px] font-bold uppercase tracking-[0.22em] rounded-full bg-[#D4B88E] text-[#2A1B14] px-5 py-3 hover:bg-[#E2C38F] transition-colors shadow-md"
                                        >
                                            Ver mapa interactivo
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </ScrollReveal>
                </div>

            </div>

            {/* --- 5. FOOTER --- */}
            <footer className="border-t border-white/5 px-6 py-4 relative z-10 w-full">
                <div className="max-w-5xl mx-auto flex justify-center items-center text-white/30">
                    <span className="font-modern text-[8px] uppercase tracking-[0.3em] text-center">
                        © {new Date().getFullYear()} {businessProfile.name} · {address.locality}, {address.region}
                    </span>
                </div>
            </footer>
        </section>
    );
};

export default SocialLocationHub;
