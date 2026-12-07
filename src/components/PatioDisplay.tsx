import React, { useEffect } from 'react';
import { Order } from '../types';
import { Tv, Bell, Clock, Sparkles, Volume2 } from 'lucide-react';
import { SoundService } from '../utils/audio';

interface PatioDisplayProps {
  orders: Order[];
}

export const PatioDisplay: React.FC<PatioDisplayProps> = ({ orders }) => {
  const preparingOrders = orders.filter((o) => o.status === 'in_preparation' || o.status === 'pending');
  const readyOrders = orders.filter((o) => o.status === 'ready');

  // Trigger sound when new order is ready
  useEffect(() => {
    if (readyOrders.length > 0) {
      SoundService.playTurneroChime();
    }
  }, [readyOrders.length]);

  return (
    <div className="min-h-[calc(100vh-80px)] bg-stone-950 text-white p-4 sm:p-8 flex flex-col justify-between font-mono">
      
      {/* LED Header */}
      <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#C85A32] text-white flex items-center justify-center shadow-lg font-serif font-black text-2xl">
            D
          </div>
          <div>
            <h1 className="font-serif font-black text-2xl sm:text-3xl text-white tracking-widest uppercase">
              DOMENICA BRUNCH
            </h1>
            <p className="text-xs text-stone-400 font-sans">
              Pantalla Central de Patio • Padrón de Turnos de Auto-Servicio
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => SoundService.playTurneroChime()}
            className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-amber-400 rounded-xl text-xs font-sans font-bold flex items-center gap-2 border border-stone-700 transition"
          >
            <Volume2 className="w-4 h-4" />
            <span>Probar Chime Patio</span>
          </button>
          <div className="flex items-center gap-2 bg-[#4A6B53]/20 border border-[#4A6B53] text-emerald-400 px-4 py-2 rounded-xl text-xs font-sans font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
            <span>SISTEMA EN VIVO</span>
          </div>
        </div>
      </div>

      {/* Main Turn Board: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 my-6 flex-1">
        
        {/* LEFT COLUMN: EN PREPARACIÓN */}
        <div className="bg-stone-900/90 border border-stone-800 rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-2xl">
          <div>
            <div className="flex items-center gap-3 border-b border-stone-800 pb-4 mb-6">
              <Clock className="w-7 h-7 text-amber-400 animate-spin" />
              <div>
                <h2 className="font-serif font-bold text-xl text-amber-400 tracking-wider uppercase">
                  EN PREPARACIÓN
                </h2>
                <p className="text-xs text-stone-400 font-sans">Cocina y Barra procesando comandas</p>
              </div>
            </div>

            {preparingOrders.length === 0 ? (
              <div className="text-center py-16 text-stone-600 text-sm font-sans">
                Sin órdenes en preparación.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {preparingOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-stone-800/80 border border-stone-700/80 rounded-2xl p-4 text-center shadow-lg"
                  >
                    <span className="text-xs text-stone-400 block font-sans">TURNO</span>
                    <span className="text-3xl sm:text-4xl font-black text-amber-300 tracking-wider">
                      #{ord.orderNumber}
                    </span>
                    <span className="text-[10px] text-stone-400 block font-sans font-semibold mt-1">
                      {ord.tableNumber}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-stone-800 text-stone-500 text-[11px] font-sans">
            * Los tiempos de preparación promedian entre 5 y 8 minutos.
          </div>
        </div>

        {/* RIGHT COLUMN: ¡LISTOS PARA RECOGER! */}
        <div className="bg-gradient-to-b from-emerald-950/60 to-stone-900 border border-emerald-800/60 rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-2xl">
          <div>
            <div className="flex items-center gap-3 border-b border-emerald-900/60 pb-4 mb-6">
              <Bell className="w-7 h-7 text-emerald-400 animate-bounce" />
              <div>
                <h2 className="font-serif font-black text-2xl text-emerald-400 tracking-wider uppercase">
                  ¡LISTOS EN MOSTRADOR!
                </h2>
                <p className="text-xs text-emerald-200/80 font-sans">Pasa a la barra con tu localizador o boleto</p>
              </div>
            </div>

            {readyOrders.length === 0 ? (
              <div className="text-center py-16 text-stone-600 text-sm font-sans">
                No hay turnos listos para recoger en este momento.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {readyOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-emerald-500 text-white rounded-3xl p-6 text-center shadow-2xl ring-4 ring-emerald-400/40 animate-pulse"
                  >
                    <span className="text-xs font-bold font-sans uppercase tracking-widest text-emerald-100">
                      TURNO LISTO
                    </span>
                    <div className="text-5xl sm:text-6xl font-black tracking-tight my-1">
                      #{ord.orderNumber}
                    </div>
                    <span className="text-sm font-bold font-sans bg-black/20 px-3 py-1 rounded-full inline-block">
                      {ord.tableNumber} • {ord.customerName || 'Comensal'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-emerald-900/60 text-emerald-300/80 text-[11px] font-sans">
            🔔 Al sonar tu turno en esta pantalla, retira tu charola en la barra de entrega.
          </div>
        </div>

      </div>

      {/* Footer message */}
      <div className="text-center text-stone-500 text-xs font-sans py-2 border-t border-stone-800">
        Domenica Brunch • Bosques del Prado Norte, Aguascalientes
      </div>

    </div>
  );
};
