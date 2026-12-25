import React from 'react';
import {
  QrCode,
  CreditCard,
  ChefHat,
  Tv,
  Boxes,
  Sparkles,
  MapPin,
  RefreshCw,
  Bell,
  Fingerprint,
  BarChart3,
  Wallet,
  Tag,
  LogOut
} from 'lucide-react';
import { DominicaLogo } from './DominicaLogo';

interface NavbarProps {
  activeTab: 'client' | 'pos' | 'kds' | 'patio' | 'inventory' | 'reports' | 'ventas' | 'propinas' | 'corte' | 'promos' | 'timeclock' | 'tribute';
  setActiveTab: (tab: 'client' | 'pos' | 'kds' | 'patio' | 'inventory' | 'reports' | 'ventas' | 'propinas' | 'corte' | 'promos' | 'timeclock' | 'tribute') => void;
  activeOrdersCount: number;
  readyOrdersCount: number;
  onReset: () => void;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  activeOrdersCount,
  readyOrdersCount,
  onReset,
  onLogout
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-stone-200 shadow-xs">
      {/* Decorative Brand Accent Bar in Cobalt Blue #1400B9 */}
      <div className="h-1.5 w-full bg-[#1400B9] flex items-center justify-around overflow-hidden">
        <div className="w-full h-full bg-[radial-gradient(#FAF8F5_1.2px,transparent_1.2px)] [background-size:10px_10px] opacity-35"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3 gap-3">
          
          {/* Brand Logo & Location Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <DominicaLogo
                variant="horizontal"
                size="md"
                textColor="#403F3F"
                emblemColor="#1400B9"
                showSubtitle={false}
              />
              <div className="hidden sm:block pl-3 border-l border-stone-300">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-[#1400B9]/10 text-[#1400B9] px-2 py-0.5 rounded-full border border-[#1400B9]/20">
                    Auto-Servicio
                  </span>
                </div>
                <p className="text-[11px] text-[#403F3F]/80 flex items-center gap-1 font-medium mt-0.5">
                  <MapPin className="w-3 h-3 text-[#1400B9]" />
                  Bosques del Prado Nte, Ags
                </p>
              </div>
            </div>

            {/* Mobile Reset & Ready Badges */}
            <div className="flex items-center gap-2 md:hidden">
              {readyOrdersCount > 0 && (
                <div className="flex items-center gap-1 bg-emerald-600 text-white text-xs font-bold px-2.5 py-1 rounded-full animate-bounce">
                  <Bell className="w-3 h-3" />
                  <span>{readyOrdersCount} Listo</span>
                </div>
              )}
            </div>
          </div>

          {/* Role Navigation Switcher Tabs */}
          <nav className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-none border-t md:border-t-0 border-stone-200 pt-2 md:pt-0">
            <button
              onClick={() => setActiveTab('client')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'client'
                  ? 'bg-[#1400B9] text-white shadow-sm ring-1 ring-[#1400B9]'
                  : 'text-[#403F3F] hover:bg-stone-200/80 hover:text-stone-900'
              }`}
            >
              <QrCode className="w-4 h-4" />
              <span>📱 Menú QR Cliente</span>
            </button>

            <button
              onClick={() => setActiveTab('pos')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'pos'
                  ? 'bg-[#1400B9] text-white shadow-sm ring-1 ring-[#1400B9]'
                  : 'text-[#403F3F] hover:bg-stone-200/80 hover:text-stone-900'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>💳 POS Caja</span>
            </button>

            <button
              onClick={() => setActiveTab('kds')}
              className={`relative flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'kds'
                  ? 'bg-[#1400B9] text-white shadow-sm ring-1 ring-[#1400B9]'
                  : 'text-[#403F3F] hover:bg-stone-200/80 hover:text-stone-900'
              }`}
            >
              <ChefHat className="w-4 h-4" />
              <span>🍳 KDS Cocina</span>
              {activeOrdersCount > 0 && (
                <span className="ml-0.5 bg-amber-500 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                  {activeOrdersCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('patio')}
              className={`relative flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'patio'
                  ? 'bg-[#1400B9] text-white shadow-sm ring-1 ring-[#1400B9]'
                  : 'text-[#403F3F] hover:bg-stone-200/80 hover:text-stone-900'
              }`}
            >
              <Tv className="w-4 h-4" />
              <span>📺 Turnero Patio</span>
              {readyOrdersCount > 0 && (
                <span className="ml-0.5 bg-emerald-500 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold animate-pulse">
                  {readyOrdersCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('inventory')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'inventory'
                  ? 'bg-[#1400B9] text-white shadow-sm ring-1 ring-[#1400B9]'
                  : 'text-[#403F3F] hover:bg-stone-200/80 hover:text-stone-900'
              }`}
            >
              <Boxes className="w-4 h-4" />
              <span>📦 Inventario & BOM</span>
            </button>

            <button
              onClick={() => setActiveTab('reports')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'reports'
                  ? 'bg-[#1400B9] text-white shadow-sm ring-1 ring-[#1400B9]'
                  : 'text-[#403F3F] hover:bg-stone-200/80 hover:text-stone-900'
              }`}
            >
              <BarChart3 className="w-4 h-4 text-[#1400B9]" />
              <span>📊 Reportes & Rentabilidad</span>
            </button>

            <button
              onClick={() => setActiveTab('ventas')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'ventas'
                  ? 'bg-[#1400B9] text-white shadow-sm ring-1 ring-[#1400B9]'
                  : 'text-[#403F3F] hover:bg-stone-200/80 hover:text-stone-900'
              }`}
            >
              <span>🧾 Historial de Ventas</span>
            </button>

            <button
              onClick={() => setActiveTab('propinas')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'propinas'
                  ? 'bg-[#1400B9] text-white shadow-sm ring-1 ring-[#1400B9]'
                  : 'text-[#403F3F] hover:bg-stone-200/80 hover:text-stone-900'
              }`}
            >
              <span>🙌 Propinas</span>
            </button>

            <button
              onClick={() => setActiveTab('corte')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'corte'
                  ? 'bg-[#1400B9] text-white shadow-sm ring-1 ring-[#1400B9]'
                  : 'text-[#403F3F] hover:bg-stone-200/80 hover:text-stone-900'
              }`}
            >
              <Wallet className="w-4 h-4 text-[#1400B9]" />
              <span>💵 Corte de Caja</span>
            </button>

            <button
              onClick={() => setActiveTab('promos')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'promos'
                  ? 'bg-[#1400B9] text-white shadow-sm ring-1 ring-[#1400B9]'
                  : 'text-[#403F3F] hover:bg-stone-200/80 hover:text-stone-900'
              }`}
            >
              <Tag className="w-4 h-4 text-[#1400B9]" />
              <span>🏷️ Promociones</span>
            </button>

            <button
              onClick={() => setActiveTab('timeclock')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'timeclock'
                  ? 'bg-[#1400B9] text-white shadow-sm ring-1 ring-[#1400B9]'
                  : 'text-[#403F3F] hover:bg-stone-200/80 hover:text-stone-900'
              }`}
            >
              <Fingerprint className="w-4 h-4 text-[#1400B9]" />
              <span>⏰ Reloj Checador</span>
            </button>

            <button
              onClick={() => setActiveTab('tribute')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'tribute'
                  ? 'bg-[#1400B9] text-white shadow-sm ring-1 ring-[#1400B9]'
                  : 'text-[#403F3F] hover:bg-stone-200/80 hover:text-stone-900'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>📜 Mujeres Ilustres</span>
            </button>

            <button
              onClick={onReset}
              title="Restablecer datos de simulación"
              className="p-2 text-stone-500 hover:text-[#403F3F] hover:bg-stone-200/70 rounded-xl transition ml-1"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            {onLogout && (
              <button
                onClick={onLogout}
                title="Cerrar sesión"
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 rounded-xl transition whitespace-nowrap"
              >
                <LogOut className="w-4 h-4" />
                <span>Salir</span>
              </button>
            )}
          </nav>

        </div>
      </div>
    </header>
  );
};
