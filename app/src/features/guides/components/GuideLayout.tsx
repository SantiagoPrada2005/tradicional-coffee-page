import React from 'react';
import { Link } from 'react-router-dom';
import { businessProfile, fullAddress } from '@/data/business-profile';

interface GuideLayoutProps {
  children: React.ReactNode;
}

export const GuideLayout: React.FC<GuideLayoutProps> = ({ children }) => (
  <div className="min-h-screen bg-[#1C110C] text-[#F4EDDF] font-body flex flex-col">
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#1C110C]/90 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="font-modern text-xs md:text-sm font-bold uppercase tracking-[0.22em] text-[#F4EDDF] hover:text-[#D4B88E] transition-colors shrink-0"
        >
          {businessProfile.name}
        </Link>
        <nav aria-label="Navegación principal" className="flex items-center gap-4 md:gap-7">
          <Link
            to="/guias"
            className="font-modern text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4B88E] hover:text-white transition-colors"
          >
            Guías
          </Link>
          <Link
            to="/menu"
            className="font-modern text-[10px] font-bold uppercase tracking-[0.2em] text-white/70 hover:text-[#D4B88E] transition-colors"
          >
            Menú
          </Link>
          <Link
            to="/order"
            className="font-modern text-[10px] font-bold uppercase tracking-[0.2em] rounded-full bg-[#D4B88E] text-[#2A1B14] px-4 py-2 hover:bg-[#E2C38F] transition-colors shrink-0"
          >
            Pedir
          </Link>
        </nav>
      </div>
    </header>

    <main className="flex-1 w-full">{children}</main>

    <footer className="border-t border-white/10 bg-[#170E09] px-6 py-10 mt-16">
      <div className="max-w-5xl mx-auto flex flex-col gap-4 md:flex-row md:items-center md:justify-between text-xs text-white/60">
        <div className="space-y-1">
          <p className="font-semibold text-[#F4EDDF]/90">
            {businessProfile.name} · {fullAddress()} ({businessProfile.address.reference})
          </p>
          <p>
            Horario: {businessProfile.hours.display} · WhatsApp: {businessProfile.phone.display}
          </p>
        </div>
        <div className="flex flex-wrap gap-5 font-modern text-[10px] font-bold uppercase tracking-[0.2em]">
          <Link to="/" className="text-white/70 hover:text-[#D4B88E] transition-colors">
            Inicio
          </Link>
          <Link to="/guias" className="text-white/70 hover:text-[#D4B88E] transition-colors">
            Guías
          </Link>
          <Link to="/menu" className="text-white/70 hover:text-[#D4B88E] transition-colors">
            Menú
          </Link>
          <Link to="/order" className="text-white/70 hover:text-[#D4B88E] transition-colors">
            Pedir
          </Link>
        </div>
      </div>
    </footer>
  </div>
);
