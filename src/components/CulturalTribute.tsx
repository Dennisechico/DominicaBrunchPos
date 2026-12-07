import React from 'react';
import { CULTURAL_PILLARS } from '../data/initialData';
import { Sparkles, Heart, BookOpen, Music, Feather, Award } from 'lucide-react';

export const CulturalTribute: React.FC = () => {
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
