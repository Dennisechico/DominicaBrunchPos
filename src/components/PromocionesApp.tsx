import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Product } from '../types';
import {
  Alcance,
  CodigoDescuento,
  DIAS,
  Promocion,
  PromosData,
  describirAlcance,
  nombreCategoria,
  normalizarCodigo,
  nuevaPromocion,
  nuevoCodigo
} from '../utils/promociones';

// Pantalla para dar de alta promociones (2x1 o % por días) y códigos de descuento.

const input =
  'w-full border border-stone-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1400B9]/40';
const label = 'text-[10px] font-bold text-stone-500 uppercase block mb-1';
const chip = (on: boolean) =>
  `px-2.5 py-1 rounded-lg border text-[11px] font-bold transition ${
    on ? 'bg-[#1400B9] text-white border-[#1400B9]' : 'border-stone-300 text-stone-600 hover:bg-stone-100'
  }`;

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

const SelectorAlcance: React.FC<{
  alcance: Alcance;
  onChange: (a: Alcance) => void;
  products: Product[];
}> = ({ alcance, onChange, products }) => {
  const [buscar, setBuscar] = useState('');
  const categorias = useMemo(() => Array.from(new Set(products.map((p) => p.categoryId))), [products]);
  const encontrados = buscar.trim()
    ? products.filter((p) => p.name.toLowerCase().includes(buscar.trim().toLowerCase())).slice(0, 12)
    : [];
  const todo = alcance.categorias.length === 0 && alcance.productos.length === 0;
  return (
    <div className="space-y-2">
      <div>
        <span className={label}>Aplica a categorías</span>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" className={chip(todo)} onClick={() => onChange({ categorias: [], productos: [] })}>
            Todo el menú
          </button>
          {categorias.map((c) => (
            <button
              key={c}
              type="button"
              className={chip(alcance.categorias.includes(c))}
              onClick={() => onChange({ ...alcance, categorias: toggle(alcance.categorias, c) })}
            >
              {nombreCategoria(c)}
            </button>
          ))}
        </div>
      </div>
      <div>
        <span className={label}>O productos específicos</span>
        {alcance.productos.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-1.5">
            {alcance.productos.map((id) => (
              <button
                key={id}
                type="button"
                className={chip(true)}
                onClick={() => onChange({ ...alcance, productos: alcance.productos.filter((x) => x !== id) })}
                title="Quitar"
              >
                {products.find((p) => p.id === id)?.name ?? id} ✕
              </button>
            ))}
          </div>
        )}
        <input value={buscar} onChange={(e) => setBuscar(e.target.value)} className={input} placeholder="Buscar producto para agregar…" />
        {encontrados.length > 0 && (
          <div className="mt-1 border border-stone-200 rounded-xl max-h-44 overflow-y-auto">
            {encontrados.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onChange({ ...alcance, productos: toggle(alcance.productos, p.id) });
                  setBuscar('');
                }}
                className="w-full text-left px-3 py-1.5 text-xs hover:bg-stone-100 flex justify-between"
              >
                <span>{p.name}</span>
                <span className="text-stone-400">{nombreCategoria(p.categoryId)} · ${p.price}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const PromocionesApp: React.FC<{ products: Product[] }> = ({ products }) => {
  const [data, setData] = useState<PromosData>({ promos: [], codigos: [] });
  const [cargado, setCargado] = useState(false);
  const [editPromo, setEditPromo] = useState<Promocion | null>(null);
  const [editCodigo, setEditCodigo] = useState<CodigoDescuento | null>(null);
  const [estado, setEstado] = useState<string | null>(null);

  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const cargadoRef = useRef(false);
  cargadoRef.current = cargado;

  // Solo se permite agregar o editar cuando ya se cargaron los códigos guardados:
  // así nunca se guarda una lista vacía encima de la que ya existe.
  const cargar = useCallback(async () => {
    try {
      const r = await fetch('/api/pos/promos', { credentials: 'same-origin', cache: 'no-store' });
      if (r.status === 401) throw new Error('Tu sesión expiró. Recarga la página e inicia sesión.');
      if (!r.ok) throw new Error('El servidor no respondió.');
      const d = (await r.json()) as PromosData;
      if (!d || !Array.isArray(d.promos) || !Array.isArray(d.codigos)) throw new Error('Respuesta inválida.');
      setData(d);
      setCargado(true);
      setErrorCarga(null);
    } catch (e) {
      setErrorCarga(e instanceof Error ? e.message : 'No se pudieron cargar.');
    }
  }, []);

  useEffect(() => {
    cargar();
    // Si la conexión falla, se reintenta solo cada 5 s hasta cargar.
    const t = setInterval(() => {
      if (!cargadoRef.current) cargar();
    }, 5000);
    return () => clearInterval(t);
  }, [cargar]);

  const guardar = async (nuevo: PromosData) => {
    setEstado(null);
    try {
      const res = await fetch('/api/pos/promos', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevo)
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d?.error || 'No se pudo guardar.');
      setData(d);
      setEstado('Guardado ✓');
      return true;
    } catch (e) {
      setEstado(e instanceof Error ? e.message : 'No se pudo guardar.');
      return false;
    }
  };

  const guardarPromo = async () => {
    if (!editPromo) return;
    if (editPromo.tipo === 'combo') {
      const vacio = (a?: Alcance) => !a || (a.categorias.length === 0 && a.productos.length === 0);
      if (!editPromo.precioCombo || editPromo.precioCombo <= 0) return window.alert('Escribe el precio del combo.');
      if (vacio(editPromo.alcance) || vacio(editPromo.acompanante))
        return window.alert('Elige el platillo principal y el acompañante del combo (no "Todo el menú").');
    }
    const p = {
      ...editPromo,
      nombre:
        editPromo.nombre.trim() ||
        (editPromo.tipo === '2x1' ? '2x1' : editPromo.tipo === 'combo' ? `Combo $${editPromo.precioCombo}` : `${editPromo.porcentaje}% desc.`)
    };
    const existe = data.promos.some((x) => x.id === p.id);
    const ok = await guardar({ ...data, promos: existe ? data.promos.map((x) => (x.id === p.id ? p : x)) : [...data.promos, p] });
    if (ok) setEditPromo(null);
  };

  const guardarCodigo = async () => {
    if (!editCodigo) return;
    const c = { ...editCodigo, codigo: normalizarCodigo(editCodigo.codigo) };
    if (!c.codigo) {
      setEstado('Escribe el código.');
      return;
    }
    const existe = data.codigos.some((x) => x.id === c.id);
    const ok = await guardar({ ...data, codigos: existe ? data.codigos.map((x) => (x.id === c.id ? c : x)) : [...data.codigos, c] });
    if (ok) setEditCodigo(null);
  };

  const describirDias = (dias: number[]) => (dias.length === 0 || dias.length === 7 ? 'Todos los días' : [...dias].sort().map((d) => DIAS[d]).join(', '));

  const card = 'bg-white rounded-3xl border border-stone-200 p-5 space-y-3';

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-stone-900 font-serif">Promociones y códigos</h2>
          <p className="text-xs text-stone-500">
            Las promociones se aplican solas al cobrar en caja. Los códigos se escriben en la caja al cobrar.
          </p>
        </div>
        {estado && <span className="text-xs text-stone-600">{estado}</span>}
      </div>

      {!cargado && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
          <span>
            {errorCarga ? `⚠️ No se pudieron cargar tus promociones y códigos: ${errorCarga}` : 'Cargando tus promociones y códigos…'}
          </span>
          {errorCarga && (
            <button type="button" onClick={cargar} className="px-3 py-1 rounded-lg bg-amber-700 text-white font-bold">
              Reintentar
            </button>
          )}
        </div>
      )}

      {/* PROMOCIONES */}
      <div className={card}>
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-stone-900">🏷️ Promociones automáticas</h3>
          <button
            type="button"
            disabled={!cargado}
            onClick={() => setEditPromo(nuevaPromocion())}
            className="px-3 py-1.5 rounded-xl bg-[#1400B9] text-white text-xs font-bold disabled:opacity-40"
          >
            + Nueva promoción
          </button>
        </div>
        {data.promos.length === 0 ? (
          <p className="text-xs text-stone-500">Aún no hay promociones. Ejemplo: 2x1 en Chilaquiles los martes.</p>
        ) : (
          <div className="space-y-2">
            {data.promos.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-3 p-3 rounded-2xl border border-stone-200 text-xs">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={p.activa}
                    onChange={() => guardar({ ...data, promos: data.promos.map((x) => (x.id === p.id ? { ...x, activa: !x.activa } : x)) })}
                  />
                  <span className={p.activa ? 'text-emerald-700 font-bold' : 'text-stone-400'}>{p.activa ? 'Activa' : 'Pausada'}</span>
                </label>
                <div className="flex-1 min-w-[200px]">
                  <div className="font-bold text-sm">
                    {p.nombre}{' '}
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      {p.tipo === '2x1'
                        ? '2x1 (cobra el más caro)'
                        : p.tipo === 'combo'
                          ? `Combo $${p.precioCombo ?? 0}`
                          : `−${p.porcentaje}%`}
                    </span>
                  </div>
                  <div className="text-stone-500">
                    {p.tipo === 'combo'
                      ? `${describirAlcance(p.alcance, products)} + ${describirAlcance(p.acompanante ?? { categorias: [], productos: [] }, products)}`
                      : describirAlcance(p.alcance, products)}{' '}
                    · {describirDias(p.dias)}
                    {(p.desde || p.hasta) && ` · ${p.desde || '…'} a ${p.hasta || '…'}`}
                  </div>
                </div>
                <button type="button" onClick={() => setEditPromo(p)} className="font-bold text-[#1400B9]">
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => window.confirm(`¿Borrar la promoción "${p.nombre}"?`) && guardar({ ...data, promos: data.promos.filter((x) => x.id !== p.id) })}
                  className="text-stone-400 hover:text-rose-600"
                >
                  Borrar
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CÓDIGOS */}
      <div className={card}>
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-stone-900">🎟️ Códigos de descuento</h3>
          <button
            type="button"
            disabled={!cargado}
            onClick={() => setEditCodigo(nuevoCodigo())}
            className="px-3 py-1.5 rounded-xl bg-[#1400B9] text-white text-xs font-bold disabled:opacity-40"
          >
            + Nuevo código
          </button>
        </div>
        {data.codigos.length === 0 ? (
          <p className="text-xs text-stone-500">Aún no hay códigos. Ejemplo: EMPRESA10 → −10% en Café para una empresa.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-stone-500 text-left">
                  <th className="py-1">Código</th>
                  <th className="py-1">Cliente / empresa</th>
                  <th className="py-1">Descuento</th>
                  <th className="py-1">Aplica a</th>
                  <th className="py-1">Vence</th>
                  <th className="py-1">Estado</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.codigos.map((c) => (
                  <tr key={c.id} className="border-t border-stone-100">
                    <td className="py-1.5 font-mono font-bold">{c.codigo}</td>
                    <td>{c.cliente || '—'}</td>
                    <td className="font-bold text-emerald-700">−{c.porcentaje}%</td>
                    <td>{describirAlcance(c.alcance, products)}</td>
                    <td className="font-mono">{c.hasta || 'Sin vencimiento'}</td>
                    <td>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={c.activo}
                          onChange={() => guardar({ ...data, codigos: data.codigos.map((x) => (x.id === c.id ? { ...x, activo: !x.activo } : x)) })}
                        />
                        {c.activo ? 'Activo' : 'Pausado'}
                      </label>
                    </td>
                    <td className="text-right whitespace-nowrap">
                      <button type="button" onClick={() => setEditCodigo(c)} className="font-bold text-[#1400B9] mr-3">
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => window.confirm(`¿Borrar el código ${c.codigo}?`) && guardar({ ...data, codigos: data.codigos.filter((x) => x.id !== c.id) })}
                        className="text-stone-400 hover:text-rose-600"
                      >
                        Borrar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL PROMOCIÓN */}
      {editPromo && (
        <div
          onClick={(e) => e.target === e.currentTarget && setEditPromo(null)}
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-sm">Promoción</h3>
            <div>
              <span className={label}>Nombre</span>
              <input
                value={editPromo.nombre}
                onChange={(e) => setEditPromo({ ...editPromo, nombre: e.target.value })}
                className={input}
                placeholder="Ej. Martes de chilaquiles 2x1"
              />
            </div>
            <div>
              <span className={label}>Tipo</span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button type="button" className={chip(editPromo.tipo === '2x1')} onClick={() => setEditPromo({ ...editPromo, tipo: '2x1' })}>
                  2x1 (se cobra el más caro)
                </button>
                <button
                  type="button"
                  className={chip(editPromo.tipo === 'porcentaje')}
                  onClick={() => setEditPromo({ ...editPromo, tipo: 'porcentaje' })}
                >
                  % de descuento
                </button>
                <button
                  type="button"
                  className={chip(editPromo.tipo === 'combo')}
                  onClick={() =>
                    setEditPromo({
                      ...editPromo,
                      tipo: 'combo',
                      acompanante: editPromo.acompanante ?? { categorias: [], productos: [] },
                      precioCombo: editPromo.precioCombo ?? 0
                    })
                  }
                >
                  Combo a precio fijo
                </button>
                {editPromo.tipo === 'porcentaje' && (
                  <>
                    <input
                      inputMode="decimal"
                      value={editPromo.porcentaje}
                      onChange={(e) => setEditPromo({ ...editPromo, porcentaje: parseFloat(e.target.value) || 0 })}
                      className="w-16 border border-stone-300 rounded-lg px-2 py-1 text-sm font-mono"
                    />
                    <span className="text-xs">%</span>
                  </>
                )}
              </div>
            </div>
            {editPromo.tipo === 'combo' && (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 space-y-1">
                <span className={label}>Precio del combo</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold">$</span>
                  <input
                    inputMode="decimal"
                    value={editPromo.precioCombo || ''}
                    onChange={(e) => setEditPromo({ ...editPromo, precioCombo: parseFloat(e.target.value) || 0 })}
                    className="w-28 border border-stone-300 rounded-lg px-2 py-1 text-sm font-mono"
                    placeholder="155"
                  />
                </div>
                <p className="text-[11px] text-amber-900">
                  Cuando en la cuenta haya un platillo principal y su acompañante, el par se cobra a este precio. Los extras
                  (16 oz, proteína, leche vegetal…) se cobran aparte.
                </p>
              </div>
            )}
            {editPromo.tipo === 'combo' && <h4 className="text-xs font-black text-stone-800">1. Platillo principal</h4>}
            <SelectorAlcance alcance={editPromo.alcance} onChange={(a) => setEditPromo({ ...editPromo, alcance: a })} products={products} />
            {editPromo.tipo === 'combo' && (
              <>
                <h4 className="text-xs font-black text-stone-800">2. Acompañante</h4>
                <SelectorAlcance
                  alcance={editPromo.acompanante ?? { categorias: [], productos: [] }}
                  onChange={(a) => setEditPromo({ ...editPromo, acompanante: a })}
                  products={products}
                />
              </>
            )}
            <div>
              <span className={label}>Días</span>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" className={chip(editPromo.dias.length === 0)} onClick={() => setEditPromo({ ...editPromo, dias: [] })}>
                  Todos
                </button>
                {[1, 2, 3, 4, 5, 6, 0].map((d) => (
                  <button
                    key={d}
                    type="button"
                    className={chip(editPromo.dias.includes(d))}
                    onClick={() => setEditPromo({ ...editPromo, dias: toggle(editPromo.dias, d) })}
                  >
                    {DIAS[d]}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className={label}>Desde (opcional)</span>
                <input type="date" value={editPromo.desde} onChange={(e) => setEditPromo({ ...editPromo, desde: e.target.value })} className={input} />
              </div>
              <div>
                <span className={label}>Hasta (opcional)</span>
                <input type="date" value={editPromo.hasta} onChange={(e) => setEditPromo({ ...editPromo, hasta: e.target.value })} className={input} />
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditPromo(null)} className="flex-1 py-2 rounded-xl border border-stone-300 text-xs font-bold">
                Cancelar
              </button>
              <button type="button" onClick={guardarPromo} className="flex-1 py-2 rounded-xl bg-[#1400B9] text-white text-xs font-bold">
                Guardar promoción
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CÓDIGO */}
      {editCodigo && (
        <div
          onClick={(e) => e.target === e.currentTarget && setEditCodigo(null)}
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-sm">Código de descuento</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className={label}>Código</span>
                <input
                  value={editCodigo.codigo}
                  onChange={(e) => setEditCodigo({ ...editCodigo, codigo: e.target.value.toUpperCase() })}
                  className={input + ' font-mono'}
                  placeholder="EMPRESA10"
                />
              </div>
              <div>
                <span className={label}>Descuento %</span>
                <input
                  inputMode="decimal"
                  value={editCodigo.porcentaje}
                  onChange={(e) => setEditCodigo({ ...editCodigo, porcentaje: parseFloat(e.target.value) || 0 })}
                  className={input + ' font-mono'}
                />
              </div>
            </div>
            <div>
              <span className={label}>Persona o empresa</span>
              <input
                value={editCodigo.cliente}
                onChange={(e) => setEditCodigo({ ...editCodigo, cliente: e.target.value })}
                className={input}
                placeholder="Ej. Oficinas Grupo X"
              />
            </div>
            <SelectorAlcance alcance={editCodigo.alcance} onChange={(a) => setEditCodigo({ ...editCodigo, alcance: a })} products={products} />
            <div>
              <span className={label}>Vence (opcional)</span>
              <input type="date" value={editCodigo.hasta} onChange={(e) => setEditCodigo({ ...editCodigo, hasta: e.target.value })} className={input} />
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditCodigo(null)} className="flex-1 py-2 rounded-xl border border-stone-300 text-xs font-bold">
                Cancelar
              </button>
              <button type="button" onClick={guardarCodigo} className="flex-1 py-2 rounded-xl bg-[#1400B9] text-white text-xs font-bold">
                Guardar código
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
