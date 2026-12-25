import React from 'react';
import { ShieldCheck, RefreshCw, Coffee, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

interface AdminHeaderProps {
  userEmail: string;
  isZeroTrust: boolean;
  activeTab: 'metrics' | 'links';
  onTabChange: (tab: 'metrics' | 'links') => void;
  onRefresh: () => void;
  isLoading: boolean;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  userEmail,
  isZeroTrust,
  activeTab,
  onTabChange,
  onRefresh,
  isLoading,
}) => {
  return (
    <header className="border-b border-[#3D291D] bg-[#1F130B]/95 backdrop-blur-md sticky top-0 z-30 px-3.5 sm:px-6 py-3">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Top Row: Brand + Mobile Quick Actions */}
        <div className="flex items-center justify-between gap-3 min-w-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <Link
              to="/"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#2B1B12] border border-[#C49C64]/40 flex items-center justify-center text-[#E2C38F] hover:border-[#E2C38F] transition-colors flex-shrink-0"
              title="Volver a la tienda"
            >
              <Coffee className="w-4 h-4 sm:w-5 sm:h-5 text-[#C49C64]" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <h1 className="font-['Syne'] text-base sm:text-lg font-bold text-[#F4EDDF] tracking-wide truncate">
                  Tradicional Admin
                </h1>
                <span className="hidden sm:inline-flex text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#C49C64]/15 text-[#E2C38F] border border-[#C49C64]/30 flex-shrink-0">
                  Analytics
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-[#A89886] min-w-0">
                <span className="inline-flex items-center gap-1 text-[#86EFAC] flex-shrink-0">
                  <ShieldCheck className="w-3 h-3" />
                  <span>{isZeroTrust ? 'Zero Trust' : 'Protegido'}</span>
                </span>
                <span className="text-[#523B2B] hidden sm:inline">•</span>
                <span className="font-mono text-[#D4C4B5] truncate hidden sm:inline">
                  {userEmail}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 md:hidden flex-shrink-0">
            <button
              type="button"
              onClick={onRefresh}
              disabled={isLoading}
              className="w-9 h-9 rounded-xl bg-[#2B1B12] border border-[#3D291D] text-[#E2C38F] hover:bg-[#3D291D] transition-colors cursor-pointer flex items-center justify-center disabled:opacity-50"
              aria-label="Recargar métricas"
              title="Recargar métricas"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Navigation Tabs & Desktop Actions */}
        <div className="flex items-center gap-2.5">
          <div
            className="grid grid-cols-2 sm:inline-flex bg-[#2B1B12] p-1 rounded-xl border border-[#3D291D] w-full md:w-auto"
            role="tablist"
            aria-label="Secciones de administración"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'metrics'}
              onClick={() => onTabChange('metrics')}
              className={`px-3.5 py-2 rounded-lg text-xs font-['Syne'] font-bold transition-all cursor-pointer min-h-[38px] ${
                activeTab === 'metrics'
                  ? 'bg-[#C49C64] text-[#1C110C] shadow-sm'
                  : 'text-[#A89886] hover:text-[#F4EDDF]'
              }`}
            >
              Métricas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'links'}
              onClick={() => onTabChange('links')}
              className={`px-3.5 py-2 rounded-lg text-xs font-['Syne'] font-bold transition-all cursor-pointer min-h-[38px] ${
                activeTab === 'links'
                  ? 'bg-[#C49C64] text-[#1C110C] shadow-sm'
                  : 'text-[#A89886] hover:text-[#F4EDDF]'
              }`}
            >
              Links & QR
            </button>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="hidden md:flex w-10 h-10 rounded-xl bg-[#2B1B12] border border-[#3D291D] text-[#E2C38F] hover:bg-[#3D291D] hover:text-white transition-colors cursor-pointer items-center justify-center disabled:opacity-50 flex-shrink-0"
            aria-label="Recargar métricas"
            title="Recargar métricas"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#C49C64]/30 text-[#E2C38F] hover:bg-[#C49C64]/10 text-xs font-medium transition-colors flex-shrink-0 min-h-[38px]"
          >
            <span>Tienda</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
};
