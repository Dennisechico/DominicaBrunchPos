import React, { useMemo, useState } from 'react';
import { OrderItem, Plataforma, Product, SelectedOption } from '../types';
import { expandirComboSandwich } from '../utils/comboSandwich';

// Comandas de Rappi, Uber Eats y DiDi Food. Los precios suben un % (la comisión
// de la plataforma) y la comanda va a cocina/barra como cualquier otra.

export const PLATAFORMAS: { id: Plataforma; nombre: string; color: string }[] = [
  { id: 'rappi', nombre: 'Rappi', color: 'bg-[#FF441F] text-white border-[#FF441F]' },
  { id: 'uber', nombre: 'Uber Eats', color: 'bg-[#06C167] text-white border-[#06C167]' },
  { id: 'didi', nombre: 'DiDi Food', color: 'bg-[#FC4C02] text-white border-[#FC4C02]' }
];
export const nombrePlataforma = (p?: Plataforma) => PLATAFORMAS.find((x) => x.id === p)?.nombre ?? 'Plataforma';

const PCT_KEY = 'dominica_plataformas_pct';
const PCT_DEFAULT = 30;
const leerPcts = (): Record<Plataforma, number> => {
  const base = { rappi: PCT_DEFAULT, uber: PCT_DEFAULT, didi: PCT_DEFAULT };
  try {
    const g = JSON.parse(localStorage.getItem(PCT_KEY) || '{}');
    for (const k of Object.keys(base) as Plataforma[]) if (typeof g[k] === 'number' && g[k] >= 0 && g[k] < 100) base[k] = g[k];
  } catch {
    /* valores por defecto */
  }
  return base;
};

// Precio en la plataforma: precio de caja + %, redondeado al peso hacia arriba.
export const precioPlataforma = (precio: number, pct: number) => Math.ceil(precio * (1 + pct / 100));

const money = (n: number) =>
  `${n < 0 ? '-' : ''}$${Math.abs(n).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

interface Linea {
  productId: string;
  qty: number;
  notas: string;
  opciones: SelectedOption[];
}
const extrasDe = (l: Linea) => l.opciones.reduce((a, o) => a + (o.priceExtra || 0), 0);

export const PlataformasModal: React.FC<{
  products: Product[];
  onCerrar: () => void;
  onEnviar: (plataforma: Plataforma, nombre: string, items: OrderItem[]) => void;
}> = ({ products, onCerrar, onEnviar }) => {
  const [plataforma, setPlataforma] = useState<Plataforma>('rappi');
  const [pcts, setPcts] = useState(leerPcts);
  const [nombre, setNombre] = useState('');
  const [busca, setBusca] = useState('');
  const [lineas, setLineas] = useState<Linea[]>([]);
  const [montoTxt, setMontoTxt] = useState('');
  const [error, setError] = useState<string | null>(null);

  const pct = pcts[plataforma];
  const activos = useMemo(() => products.filter((p) => p.isActive && p.price > 0), [products]);
  const porId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const resultados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    if (!q) return [];
    return activos.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 8);
  }, [busca, activos]);

  const calculado = lineas.reduce((a, l) => {
    const p = porId.get(l.productId);
    return a + (p ? precioPlataforma(p.price + extrasDe(l), pct) * l.qty : 0);
  }, 0);
  const montoN = montoTxt.trim() === '' ? null : Number(montoTxt.replace(/[^0-9.]/g, ''));
  const monto = montoN !== null && Number.isFinite(montoN) ? Math.round(montoN * 100) / 100 : calculado;
  const comision = Math.round(monto * pct) / 100;

  const cambiarPct = (v: string) => {
    const n = Number(v.replace(/[^0-9.]/g, ''));
    const nuevo = { ...pcts, [plataforma]: Number.isFinite(n) ? Math.min(n, 99) : 0 };
    setPcts(nuevo);
    localStorage.setItem(PCT_KEY, JSON.stringify(nuevo));
  };

  const agregar = (p: Product) => {
    setLineas((prev) => {
      const i = prev.findIndex((l) => l.productId === p.id && !l.notas && l.opciones.length === 0);
      if (i !== -1) return prev.map((l, j) => (j === i ? { ...l, qty: l.qty + 1 } : l));
      return [...prev, { productId: p.id, qty: 1, notas: '', opciones: [] }];
    });
    setBusca('');
  };
  const toggleOpcion = (i: number, g: NonNullable<Product['optionGroups']>[number], o: { id: string; name: string; priceExtra: number }) =>
    setLineas((prev) =>
      prev.map((l, j) => {
        if (j !== i) return l;
        const ya = l.opciones.some((x) => x.groupId === g.id && x.optionId === o.id);
        if (ya) return { ...l, opciones: l.opciones.filter((x) => !(x.groupId === g.id && x.optionId === o.id)) };
        let delGrupo = l.opciones.filter((x) => x.groupId === g.id);
        const max = g.maxSelection ?? 1;
        if (delGrupo.length >= max) delGrupo = delGrupo.slice(1);
        const otras = l.opciones.filter((x) => x.groupId !== g.id);
        return {
          ...l,
          opciones: [...otras, ...delGrupo, { groupId: g.id, groupName: g.name, optionId: o.id, optionName: o.name, priceExtra: o.priceExtra }]
        };
      })
    );
  const cambiarQty = (i: number, d: number) =>
    setLineas((prev) => prev.flatMap((l, j) => (j !== i ? [l] : l.qty + d <= 0 ? [] : [{ ...l, qty: l.qty + d }])));

  const enviar = () => {
    if (!nombre.trim()) return setError('Escribe el nombre de la persona.');
    if (lineas.length === 0) return setError('Agrega lo que se compró.');
    if (!(monto > 0)) return setError('El monto debe ser mayor a 0.');
    const ahora = Date.now();
    const items: OrderItem[] = lineas.flatMap((l, i) => {
      const p = porId.get(l.productId)!;
      // Combo sandwich + americano: el sandwich a cocina y el café a barra.
      const combo = expandirComboSandwich(p, l.opciones, l.qty, l.notas.trim());
      if (combo) return combo.map((c) => ({ ...c, unitPrice: precioPlataforma(c.unitPrice, pct) }));
      return [{
        id: `plat-${ahora}-${i}`,
        productId: p.id,
        productName: p.name,
        unitPrice: precioPlataforma(p.price + extrasDe(l), pct),
        quantity: l.qty,
        selectedOptions: l.opciones.map((o) => ({ ...o, priceExtra: precioPlataforma(o.priceExtra, pct) })),
        station: p.station,
        area_destino: p.area_destino || (p.station === 'kitchen' ? 'cocina' : 'barra'),
        notes: l.notas.trim()
      } as OrderItem];
    });
    const sumaItems = items.reduce((acc, it) => acc + it.unitPrice * it.quantity, 0);
    const dif = Math.round((monto - sumaItems) * 100) / 100;
    if (Math.abs(dif) >= 0.01) {
      items.push({
        id: `plat-${ahora}-ajuste`,
        productId: 'ajuste-caja',
        productName: `Ajuste ${nombrePlataforma(plataforma)} (monto del pedido)`,
        unitPrice: dif,
        quantity: 1,
        selectedOptions: [],
        station: 'kitchen',
        ajuste: true,
        notes: ''
      } as OrderItem);
    }
    onEnviar(plataforma, nombre.trim(), items);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-3" onClick={onCerrar}>
      <div
        className="bg-white rounded-3xl w-full max-w-xl max-h-[92vh] overflow-auto p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Comanda de plataforma"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-serif font-black text-lg text-stone-900">🛵 Comanda de plataforma</h3>
          <button type="button" onClick={onCerrar} className="text-stone-400 text-xl" aria-label="Cerrar">
            ✕
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {PLATAFORMAS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPlataforma(p.id)}
              className={`rounded-xl border-2 py-2 text-sm font-black ${
                plataforma === p.id ? p.color : 'border-stone-200 text-stone-700 bg-white'
              }`}
            >
              {p.nombre}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <label className="text-[10px] font-bold text-stone-500 uppercase block mb-1">Nombre de la persona</label>
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              placeholder="Como sale en la app"
              aria-label="Nombre de la persona"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold text-stone-500 uppercase block mb-1">Precios +%</label>
            <input
              inputMode="decimal"
              value={String(pct)}
              onChange={(e) => cambiarPct(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              aria-label="Porcentaje de la plataforma"
            />
          </div>
        </div>

        <div>
          <label className="text-[10px] font-bold text-stone-500 uppercase block mb-1">¿Qué se compró?</label>
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            placeholder="Busca el platillo o bebida…"
            aria-label="Buscar producto de plataforma"
          />
          {resultados.length > 0 && (
            <div className="mt-1 rounded-xl border border-stone-200 divide-y divide-stone-100">
              {resultados.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => agregar(p)}
                  className="w-full flex justify-between px-3 py-2 text-left text-sm hover:bg-stone-50"
                >
                  <span>{p.name}</span>
                  <span className="font-mono text-xs">
                    <span className="text-stone-400 line-through mr-1">${p.price}</span>
                    <b>${precioPlataforma(p.price, pct)}</b>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {lineas.length > 0 && (
          <div className="rounded-2xl border border-stone-200 divide-y divide-stone-100">
            {lineas.map((l, i) => {
              const p = porId.get(l.productId);
              if (!p) return null;
              const precio = precioPlataforma(p.price + extrasDe(l), pct);
              return (
                <div key={i} className="px-3 py-2 space-y-1">
                  <div className="flex items-center gap-2 text-sm">
                    <button type="button" onClick={() => cambiarQty(i, -1)} className="w-7 h-7 rounded-lg bg-stone-100 font-bold">
                      −
                    </button>
                    <span className="w-5 text-center font-bold">{l.qty}</span>
                    <button type="button" onClick={() => cambiarQty(i, 1)} className="w-7 h-7 rounded-lg bg-stone-100 font-bold">
                      +
                    </button>
                    <span className="flex-1">{p.name}</span>
                    <span className="font-mono">{money(precio * l.qty)}</span>
                  </div>
                  {(p.optionGroups ?? []).map((g) => (
                    <div key={g.id} className="flex flex-wrap items-center gap-1 text-[11px]">
                      <span className="text-stone-500 font-bold">{g.name}:</span>
                      {g.options.map((o) => {
                        const sel = l.opciones.some((x) => x.groupId === g.id && x.optionId === o.id);
                        return (
                          <button
                            key={o.id}
                            type="button"
                            onClick={() => toggleOpcion(i, g, o)}
                            className={`rounded-md border px-1.5 py-0.5 ${
                              sel ? 'bg-[#1400B9] text-white border-[#1400B9]' : 'border-stone-200 text-stone-700'
                            }`}
                          >
                            {o.name}
                            {o.priceExtra > 0 && ` +$${precioPlataforma(o.priceExtra, pct)}`}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                  <input
                    value={l.notas}
                    onChange={(e) => setLineas((prev) => prev.map((x, j) => (j === i ? { ...x, notas: e.target.value } : x)))}
                    className="w-full rounded-lg border border-stone-200 px-2 py-1 text-xs"
                    placeholder="Notas para cocina (extras, sin cebolla…)"
                  />
                </div>
              );
            })}
          </div>
        )}

        <div className="rounded-2xl bg-stone-50 p-3 space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Precio con +{pct}%</span>
            <b className="font-mono">{money(calculado)}</b>
          </div>
          <div>
            <label className="text-[10px] font-bold text-stone-500 uppercase block mb-1">
              Monto del pedido (si la app dice otro, escríbelo)
            </label>
            <input
              inputMode="decimal"
              value={montoTxt}
              onChange={(e) => setMontoTxt(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm font-mono"
              placeholder={calculado.toFixed(2)}
              aria-label="Monto del pedido"
            />
          </div>
          <div className="flex justify-between text-xs text-stone-600">
            <span>
              {nombrePlataforma(plataforma)} se queda ≈ {pct}%: {money(comision)}
            </span>
            <span>
              Te deposita ≈ <b className="font-mono text-stone-900">{money(monto - comision)}</b>
            </span>
          </div>
        </div>

        {error && <p className="text-xs font-bold text-rose-700">{error}</p>}
        <button
          type="button"
          onClick={enviar}
          className="w-full rounded-2xl bg-[#1400B9] text-white font-black py-3"
        >
          Enviar comanda · {money(monto)}
        </button>
      </div>
    </div>
  );
};
