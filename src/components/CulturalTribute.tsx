import React, { useMemo, useState } from 'react';
import { CULTURAL_PILLARS } from '../data/initialData';
import { MUJERES_MENU, Epoca } from '../data/mujeresMenu';
import { Product } from '../types';
import { Sparkles, Heart, BookOpen, Music, Feather, Award } from 'lucide-react';

const EPOCAS: Epoca[] = ['Independencia', 'Revolución', 'Derechos y ciencia', 'Letras', 'Artes', 'Cine y música'];

const sinAcentos = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const CulturalTribute: React.FC<{ products?: Product[] }> = ({ products = [] }) => {
  const [buscar, setBuscar] = useState('');
  const [epoca, setEpoca] = useState<Epoca | 'todas'>('todas');

  // Platillos del menú que llevan el nombre de cada mujer.
  const platillosDe = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const mujer of MUJERES_MENU) {
      const clave = sinAcentos(mujer.clave);
      m.set(
        mujer.clave,
        products.filter((p) => sinAcentos(p.name).startsWith(clave)).map((p) => p.name)
      );
    }
    return m;
  }, [products]);

  const visibles = MUJERES_MENU.filter((m) => {
    if (epoca !== 'todas' && m.epoca !== epoca) return false;
    const q = sinAcentos(buscar.trim());
    if (!q) return true;
    return (
      sinAcentos(m.nombre).includes(q) ||
      sinAcentos(m.titulo).includes(q) ||
      sinAcentos(m.quienEs).includes(q) ||
      (platillosDe.get(m.clave) ?? []).some((n) => sinAcentos(n).includes(q))
    );
  });

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#FAF7F2] text-stone-800 p-4 sm:p-8 pb-16">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Banner Intro */}
        <div className="bg-gradient-to-r from-stone-900 via-stone-800 to-stone-900 text-white rounded-3xl p-8 shadow-2xl relative overflow-hidden text-center sm:text-left">
          <div className="max-w-3xl space-y-3 relative z-10">
            <span className="inline-flex items-center gap-1.5 bg-[#C85A32] text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              IDENTIDAD Y PATRIMONIO CULTURAL DE AGUASCALIENTES
            </span>
            <h1 className="font-serif font-black text-3xl sm:text-4xl text-white tracking-tight leading-tight">
              Tributo a la Historia y Liderazgo Femenino
            </h1>
            <p className="text-stone-300 text-xs sm:text-sm leading-relaxed">
              Domenica Brunch rinde homenaje a cinco pilares patrimoniales de Aguascalientes. El legado de artesanas del deshilado, poetisas, artistas y pioneras públicas da alma a la arquitectura Boho Chic de nuestro patio gastronómico.
            </p>
          </div>
        </div>

        {/* Mujeres del menú */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-serif font-black text-2xl text-stone-900 flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-[#C85A32]" />
                Las mujeres de nuestro menú
              </h2>
              <p className="text-xs text-stone-500">
                Cada platillo y bebida lleva el nombre de una mujer que marcó la historia de México. Aquí puedes conocer quién fue y qué hizo cada una.
              </p>
            </div>
            <input
              value={buscar}
              onChange={(e) => setBuscar(e.target.value)}
              placeholder="Buscar por nombre o platillo…"
              className="w-full sm:w-72 border border-stone-300 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#C85A32]/40"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['todas', ...EPOCAS] as (Epoca | 'todas')[]).map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setEpoca(e)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                  epoca === e ? 'bg-[#C85A32] text-white border-[#C85A32]' : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-100'
                }`}
              >
                {e === 'todas' ? `Todas (${MUJERES_MENU.length})` : e}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibles.map((m) => {
              const platillos = platillosDe.get(m.clave) ?? [];
              return (
                <div key={m.clave} className="bg-white rounded-3xl border border-stone-200 p-5 space-y-2 shadow-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-serif font-bold text-stone-900 text-lg leading-tight">{m.nombre}</h3>
                      <p className="text-xs font-semibold text-[#C85A32]">{m.titulo}</p>
                    </div>
                    <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider bg-[#FAF7F2] border border-stone-200 text-stone-600 px-2 py-0.5 rounded-full">
                      {m.epoca}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-500">
                    {m.años} · {m.origen}
                  </p>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-stone-500">¿Quién fue?</span>
                    <p className="text-xs text-stone-800 leading-relaxed font-semibold">{m.quienEs}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-stone-500">¿Qué hizo?</span>
                    <p className="text-xs text-stone-700 leading-relaxed">{m.historia}</p>
                  </div>
                  {platillos.length > 0 && (
                    <div className="pt-1 flex flex-wrap gap-1">
                      {platillos.map((n) => (
                        <span key={n} className="text-[10px] font-semibold bg-[#1400B9]/5 text-[#1400B9] px-2 py-0.5 rounded-md">
                          🍽️ {n}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {visibles.length === 0 && <p className="text-xs text-stone-500">No hay resultados.</p>}
        </div>

        <h2 className="font-serif font-black text-2xl text-stone-900 pt-4">Pilares de Aguascalientes</h2>

        {/* Pillars Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CULTURAL_PILLARS.map((pillar) => (
            <div
              key={pillar.id}
              className="bg-white rounded-3xl overflow-hidden border border-stone-200 shadow-xs hover:shadow-md transition flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-48 w-full bg-stone-100 overflow-hidden">
                  <img
                    src={pillar.imageUrl}
                    alt={pillar.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <span className="absolute top-3 left-3 bg-[#C85A32] text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                    {pillar.tag}
                  </span>
                </div>

                <div className="p-6 space-y-3">
                  <div>
                    <h3 className="font-serif font-bold text-stone-900 text-xl leading-tight">
                      {pillar.title}
                    </h3>
                    <p className="text-xs font-semibold text-[#C85A32] mt-0.5">{pillar.subtitle}</p>
                    {pillar.historicalPeriod && (
                      <span className="text-[10px] text-stone-500 block font-medium mt-0.5">
                        {pillar.historicalPeriod}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-stone-600 leading-relaxed">
                    {pillar.description}
                  </p>

                  {pillar.quote && (
                    <div className="p-3 bg-[#FAF7F2] rounded-2xl border border-stone-200 text-stone-800 italic text-xs leading-relaxed font-serif">
                      {pillar.quote}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Family Enterprise Footer */}
        <div className="bg-white p-6 rounded-3xl border border-stone-200 text-center space-y-2">
          <Heart className="w-8 h-8 text-[#C85A32] mx-auto" />
          <h4 className="font-serif font-bold text-stone-900 text-lg">
            Empresa Familiar Fundada por Mujeres Emprendedoras
          </h4>
          <p className="text-xs text-stone-500 max-w-xl mx-auto">
            Domenica Brunch integra la rica historia de la capital hidrocálida con tecnología de vanguardia para ofrecer una experiencia gastronómica sustentable, accesible y sin intermediarios.
          </p>
        </div>

      </div>
    </div>
  );
};
