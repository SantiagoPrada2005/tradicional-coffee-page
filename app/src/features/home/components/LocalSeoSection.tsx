import React from 'react';
import { Link } from 'react-router-dom';
import ScrollReveal from '../../../components/animations/ScrollReveal';
import { businessProfile, localFaqs } from '../../../data/business-profile';

/**
 * Bloque de contenido local (presentacional, sin estado).
 * Texto visible con las búsquedas sin marca que queremos captar
 * ("cafetería en Roldanillo", "domicilios de café en Roldanillo") y FAQ.
 * Los datos salen de business-profile.ts; las mismas FAQ alimentan el JSON-LD.
 */
const LocalSeoSection: React.FC = () => {
    const { address } = businessProfile;

    return (
        <section
            id="cafeteria-roldanillo"
            aria-labelledby="cafeteria-roldanillo-title"
            className="bg-[#1C110C] font-body text-white px-6 py-16 md:py-24"
        >
            <div className="max-w-5xl mx-auto grid gap-12 md:grid-cols-2 md:gap-16">
                <ScrollReveal animation="fade-up">
                    <span className="font-modern text-[9px] font-bold uppercase tracking-[0.4em] text-[#B89B72] mb-3 block">
                        {address.locality}, {address.region}
                    </span>
                    <h2
                        id="cafeteria-roldanillo-title"
                        className="font-display text-3xl md:text-5xl text-[#D4B88E] italic leading-tight mb-6 text-balance"
                    >
                        Tu cafetería en el Parque Central de Roldanillo
                    </h2>
                    <div className="space-y-4 text-white/70 text-sm md:text-base leading-relaxed text-pretty">
                        <p>
                            En {businessProfile.name} preparamos café de especialidad, frappés y bebidas frías y
                            calientes en pleno centro de {address.locality}: estamos en {address.reference}.
                        </p>
                        <p>
                            Ven a disfrutar un frappé de Oreo, Nutella o Milo, un latte frío o un capuccino
                            con un postre, o pide tus <strong className="text-white/90 font-semibold">domicilios de café en Roldanillo</strong> desde
                            nuestra web y confirma tu pedido por WhatsApp.
                        </p>
                    </div>
                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link
                            to="/menu"
                            className="font-modern text-[10px] font-bold uppercase tracking-[0.25em] rounded-full bg-[#D4B88E] text-[#2A1B14] px-5 py-3 hover:bg-[#E2C38F] transition-colors"
                        >
                            Ver menú
                        </Link>
                        <Link
                            to="/order"
                            className="font-modern text-[10px] font-bold uppercase tracking-[0.25em] rounded-full border border-[#D4B88E]/40 text-[#D4B88E] px-5 py-3 hover:bg-[#D4B88E]/10 transition-colors"
                        >
                            Pedir a domicilio
                        </Link>
                    </div>
                </ScrollReveal>

                <ScrollReveal animation="fade-up" delay={0.1}>
                    <h2 className="font-modern text-[10px] font-bold uppercase tracking-[0.3em] text-[#B89B72] mb-4">
                        Preguntas frecuentes
                    </h2>
                    <div className="divide-y divide-white/10 border-y border-white/10">
                        {localFaqs.map((faq) => (
                            <details key={faq.question} className="group py-4">
                                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-white/90 text-sm md:text-base font-medium [&::-webkit-details-marker]:hidden">
                                    <span className="font-medium">{faq.question}</span>
                                    <span
                                        aria-hidden="true"
                                        className="mt-0.5 text-[#D4B88E] transition-transform duration-200 group-open:rotate-45"
                                    >
                                        +
                                    </span>
                                </summary>
                                <p className="mt-3 text-white/60 text-sm leading-relaxed text-pretty">{faq.answer}</p>
                            </details>
                        ))}
                    </div>
                </ScrollReveal>
            </div>
        </section>
    );
};

export default LocalSeoSection;
