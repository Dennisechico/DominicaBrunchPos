import React, { useEffect, useMemo, useState } from 'react';
import { MapPin, Clock, UtensilsCrossed } from 'lucide-react';
import { DominicaLogo } from './DominicaLogo';

// Menú público: solo lectura. Lo entrega el servidor en /api/menu
// (sin costos, recetas ni datos de ventas).

interface MenuCategory {
  id: string;
  name: string;
  description: string;
}

interface MenuProduct {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
}

const formatPrice = (n: number) =>
  n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });

export const PublicMenu: React.FC = () => {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [products, setProducts] = useState<MenuProduct[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [activeCat, setActiveCat] = useState<string>('all');

  useEffect(() => {
    let cancelled = false;
    fetch('/api/menu')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => {
        if (cancelled) return;
        setCategories(Array.isArray(data?.categories) ? data.categories : []);
        setProducts(Array.isArray(data?.products) ? data.products : []);
        setStatus('ready');
      })
      .catch(() => !cancelled && setStatus('error'));
    return () => {
      cancelled = true;
    };
  }, []);

  // Solo se muestran las categorías que tienen platillos.
  const visibleCategories = useMemo(
    () => categories.filter((c) => products.some((p) => p.categoryId === c.id)),
    [categories, products]
  );

  const sections = useMemo(
    () =>
      visibleCategories
        .filter((c) => activeCat === 'all' || c.id === activeCat)
        .map((c) => ({ category: c, items: products.filter((p) => p.categoryId === c.id) })),
    [visibleCategories, products, activeCat]
  );

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#403F3F] font-sans selection:bg-[#1400B9] selection:text-white">
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-stone-200">
        <div className="h-1.5 w-full bg-[#1400B9]" />
        <div className="max-w-3xl mx-auto px-4 pt-3 pb-2 flex justify-center">
          <DominicaLogo
            variant="horizontal"
            size="md"
            textColor="#403F3F"
            emblemColor="#1400B9"
            showSubtitle={false}
          />
        </div>

        {visibleCategories.length > 0 && (
          <nav className="max-w-3xl mx-auto px-4 pb-3 flex gap-2 overflow-x-auto scrollbar-none">
            {[{ id: 'all', name: 'Todo' }, ...visibleCategories].map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveCat(c.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition ${
                  activeCat === c.id
                    ? 'bg-[#1400B9] text-white border-[#1400B9]'
                    : 'bg-white text-[#403F3F] border-stone-200'
                }`}
              >
                {c.name}
              </button>
            ))}
          </nav>
        )}
      </header>

      <main className="max-w-3xl mx-auto px-4 py-5 space-y-8">
        {status === 'loading' && (
          <p className="text-center text-sm text-stone-500 py-16">Cargando menú…</p>
        )}

        {status === 'error' && (
          <p className="text-center text-sm text-stone-500 py-16">
            No pudimos cargar el menú. Recarga la página en un momento.
          </p>
        )}

        {status === 'ready' && sections.length === 0 && (
          <div className="text-center py-16 space-y-2">
            <UtensilsCrossed className="w-8 h-8 mx-auto text-stone-400" />
            <p className="text-sm text-stone-500">Estamos actualizando el menú. Vuelve pronto.</p>
          </div>
        )}

        {sections.map(({ category, items }) => (
          <section key={category.id} className="space-y-3">
            <div>
              <h2 className="text-lg font-extrabold text-stone-900">{category.name}</h2>
              {category.description && (
                <p className="text-xs text-stone-500">{category.description}</p>
              )}
            </div>

            <ul className="grid gap-3 sm:grid-cols-2">
              {items.map((p) => (
                <li
                  key={p.id}
                  className="flex sm:flex-col gap-3 bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs"
                >
                  {p.imageUrl && (
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      loading="lazy"
                      className="w-28 h-28 sm:w-full sm:h-44 object-cover shrink-0"
                    />
                  )}
                  <div className="flex-1 py-3 pr-3 sm:px-4 sm:pb-4 sm:pt-0 min-w-0 flex flex-col">
                    <h3 className="text-sm font-bold text-stone-900 leading-snug">{p.name}</h3>
                    {p.description && (
                      <p className="text-xs text-stone-500 mt-1 line-clamp-3">{p.description}</p>
                    )}
                    <p className="mt-auto pt-2 text-sm font-extrabold text-[#1400B9]">
                      {formatPrice(p.price)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>

      <footer className="max-w-3xl mx-auto px-4 pb-10 pt-4 text-[11px] text-stone-500 space-y-1 text-center">
        <p className="flex items-center justify-center gap-1">
          <MapPin className="w-3 h-3 text-[#1400B9]" />
          Bosques del Prado Norte #104, Aguascalientes, Ags.
        </p>
        <p className="flex items-center justify-center gap-1">
          <Clock className="w-3 h-3 text-[#1400B9]" />
          Martes a Domingo · 8:00 AM – 3:00 PM
        </p>
      </footer>
    </div>
  );
};
