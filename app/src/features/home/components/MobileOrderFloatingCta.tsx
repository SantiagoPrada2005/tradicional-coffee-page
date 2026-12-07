import React from 'react';
import { Link } from 'react-router-dom';

export const MobileOrderFloatingCta: React.FC = () => {
  return (
    <aside
      aria-label="Acceso rápido a pedidos para móviles"
      className="fixed bottom-3 inset-x-3 z-40 md:hidden pointer-events-none pb-[env(safe-area-inset-bottom)] animate-cta-enter"
    >
      <div className="mx-auto max-w-md w-full bg-[#1C110C]/95 backdrop-blur-md border border-[#D4B88E]/30 rounded-2xl p-2.5 px-3.5 shadow-[0_10px_35px_rgba(0,0,0,0.7)] flex items-center justify-between gap-2.5 pointer-events-auto">
        <div className="flex flex-col min-w-0 pr-1">
          <span className="text-xs font-bold text-[#F4EDDF] font-modern uppercase tracking-wider truncate">
            Pide en línea
          </span>
          <div className="flex items-center gap-1 text-[11px] text-[#D4B88E] font-medium leading-tight mt-0.5">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-3 h-3 shrink-0 text-[#D4B88E]"
            >
              <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span className="truncate">Solo Roldanillo, Valle</span>
          </div>
        </div>

        <Link
          to="/order"
          className="shrink-0 flex items-center justify-center gap-2 bg-linear-to-r from-[#D4B88E] to-[#B89C6D] text-[#1C110C] px-4 py-2.5 min-h-[44px] rounded-xl font-modern font-bold text-xs uppercase tracking-wider shadow-lg active:scale-95 hover:brightness-105 transition-[transform,filter]"
          aria-label="Pedir ahora. Disponible únicamente para Roldanillo, Valle"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4"
          >
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
            <path d="M3 6h18" />
            <path d="M16 10a4 4 0 0 1-8 0" />
          </svg>
          <span>Pedir</span>
        </Link>
      </div>
    </aside>
  );
};

export default MobileOrderFloatingCta;
