import React, { useMemo, useState } from 'react';
import { Order, OrderItem, PaymentMethod } from '../types';

// Historial de ventas: resumen del periodo, una venta por renglón y corrección
// de precios / método de pago "por si las moscas".

export interface CambiosVenta {
  items?: OrderItem[];
  paymentMethod?: PaymentMethod;
  tipAmount?: number;
  metodosPersonas?: PaymentMethod[]; // cuenta dividida: método de cada persona
  cancelar?: boolean;
  nota?: string;
}

const money = (n: number) =>
  `${n < 0 ? '-' : ''}$${Math.abs(n).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fechaLocal = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const r2 = (n: number) => Math.round(n * 100) / 100;

const METODOS: [PaymentMethod, string][] = [
  ['cash', 'Efectivo'],
  ['pos_card', 'Tarjeta (terminal)'],
  ['spei', 'SPEI / QR']
];
const nombreMetodo = (pm: PaymentMethod) =>
  pm === 'cash'
    ? 'Efectivo'
    : pm === 'pos_card'
      ? 'Tarjeta'
      : pm === 'digital_card'
        ? 'Tarjeta (en línea)'
        : pm === 'mercado_pago'
          ? 'Mercado Pago'
          : pm === 'plataforma'
            ? 'Plataforma'
            : 'SPEI / QR';
const colorMetodo = (pm: PaymentMethod) =>
  pm === 'cash'
    ? 'bg-emerald-100 text-emerald-800'
    : pm === 'spei'
      ? 'bg-violet-100 text-violet-800'
      : pm === 'plataforma'
        ? 'bg-orange-100 text-orange-800'
        : 'bg-blue-100 text-blue-800';
const grupo = (pm: PaymentMethod) =>
  pm === 'cash' ? 'efectivo' : pm === 'spei' ? 'otros' : pm === 'plataforma' ? 'plataformas' : 'tarjeta';

const metodosDe = (o: Order): PaymentMethod[] =>
  o.splitBill?.persons?.length ? [...new Set(o.splitBill.persons.map((p) => p.paymentMethod))] : [o.paymentMethod];

const card = 'bg-white rounded-3xl border border-stone-200 p-5 shadow-xs';

export const HistorialVentas: React.FC<{
  orders: Order[];
  onEditarVenta: (orderId: string, cambios: CambiosVenta) => void;
}> = ({ orders, onEditarVenta }) => {
  const hoy = fechaLocal(new Date());
  const [desde, setDesde] = useState(hoy);
  const [hasta, setHasta] = useState(hoy);
  const [filtroMetodo, setFiltroMetodo] = useState<'todos' | 'efectivo' | 'tarjeta' | 'otros' | 'plataformas'>('todos');
  const [buscar, setBuscar] = useState('');
  const [verCanceladas, setVerCanceladas] = useState(false);
  const [editando, setEditando] = useState<Order | null>(null);

  const enRango = useMemo(
    () =>
      orders
        .filter((o) => o.paymentStatus === 'paid')
        .filter((o) => {
          const f = fechaLocal(new Date(o.createdAt));
          return f >= desde && f <= hasta;
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [orders, desde, hasta]
  );

  const validas = enRango.filter((o) => o.status !== 'cancelled');

  const resumen = useMemo(() => {
    const r = { ventas: 0, propinas: 0, efectivo: 0, tarjeta: 0, otros: 0, plataformas: 0, tickets: validas.length, piezas: 0, descuentos: 0 };
    const productos = new Map<string, { nombre: string; piezas: number; monto: number }>();
    for (const o of validas) {
      r.ventas += o.subtotal || 0;
      r.propinas += o.tipAmount || 0;
      const personas = o.splitBill?.persons ?? [];
      if (personas.length) personas.forEach((p) => (r[grupo(p.paymentMethod)] += p.subtotal || 0));
      else r[grupo(o.paymentMethod)] += o.subtotal || 0;
      for (const i of o.items) {
        if (i.ajuste) continue;
        r.piezas += i.quantity;
        if (i.originalPrice !== undefined) r.descuentos += (i.originalPrice - i.unitPrice) * i.quantity;
        const p = productos.get(i.productId) ?? { nombre: i.productName, piezas: 0, monto: 0 };
        p.piezas += i.quantity;
        p.monto += i.unitPrice * i.quantity;
        productos.set(i.productId, p);
      }
    }
    const top = [...productos.values()].sort((a, b) => b.piezas - a.piezas).slice(0, 8);
    return { ...r, top };
  }, [validas]);

  const lista = enRango
    .filter((o) => verCanceladas || o.status !== 'cancelled')
    .filter((o) => filtroMetodo === 'todos' || metodosDe(o).some((m) => grupo(m) === filtroMetodo))
    .filter((o) => {
      const q = buscar.trim().toLowerCase();
      if (!q) return true;
      return (
        String(o.orderNumber).includes(q) ||
        (o.customerName ?? '').toLowerCase().includes(q) ||
        o.tableNumber.toLowerCase().includes(q) ||
        o.items.some((i) => i.productName.toLowerCase().includes(q))
      );
    });

  const atajo = (dias: number) => {
    const d = new Date();
    d.setDate(d.getDate() - dias);
    setDesde(fechaLocal(d));
    setHasta(hoy);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-stone-900 font-serif">Historial de ventas</h2>
          <p className="text-xs text-stone-500">Cada venta cobrada, con su método de pago. Toca Editar para corregir precios o el método.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button type="button" onClick={() => atajo(0)} className="px-2.5 py-1.5 rounded-lg border border-stone-300 font-bold">
            Hoy
          </button>
          <button
            type="button"
            onClick={() => {
              const d = new Date();
              d.setDate(d.getDate() - 1);
              setDesde(fechaLocal(d));
              setHasta(fechaLocal(d));
            }}
            className="px-2.5 py-1.5 rounded-lg border border-stone-300 font-bold"
          >
            Ayer
          </button>
          <button type="button" onClick={() => atajo(6)} className="px-2.5 py-1.5 rounded-lg border border-stone-300 font-bold">
            7 días
          </button>
          <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} className="border border-stone-300 rounded-lg px-2 py-1" />
          <span>a</span>
          <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} className="border border-stone-300 rounded-lg px-2 py-1" />
        </div>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          ['Ventas (sin propina)', money(resumen.ventas), `${resumen.tickets} tickets · ${resumen.piezas} piezas`],
          ['💵 Efectivo', money(resumen.efectivo), resumen.plataformas ? `🛵 Plataformas: ${money(resumen.plataformas)}` : ''],
          ['💳 Tarjeta', money(resumen.tarjeta), resumen.otros ? `SPEI / QR: ${money(resumen.otros)}` : ''],
          [
            'Ticket promedio',
            money(resumen.tickets ? resumen.ventas / resumen.tickets : 0),
            `Propinas ${money(resumen.propinas)}${resumen.descuentos > 0 ? ` · Descuentos ${money(resumen.descuentos)}` : ''}`
          ]
        ].map(([t, v, s]) => (
          <div key={t} className={card + ' !p-4'}>
            <div className="text-[10px] font-bold text-stone-500 uppercase">{t}</div>
            <div className="text-xl font-black text-stone-900 font-mono">{v}</div>
            {s && <div className="text-[11px] text-stone-500">{s}</div>}
          </div>
        ))}
      </div>

      {resumen.top.length > 0 && (
        <div className={card}>
          <h3 className="font-bold text-sm mb-2">🔥 Lo más vendido</h3>
          <div className="flex flex-wrap gap-2">
            {resumen.top.map((p) => (
              <span key={p.nombre} className="text-xs bg-stone-100 rounded-lg px-2.5 py-1">
                <b>{p.piezas}×</b> {p.nombre} <span className="text-stone-500 font-mono">{money(p.monto)}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Lista */}
      <div className={card + ' space-y-3'}>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {(
            [
              ['todos', 'Todas'],
              ['efectivo', '💵 Efectivo'],
              ['tarjeta', '💳 Tarjeta'],
              ['otros', 'SPEI / QR'],
              ['plataformas', '🛵 Plataformas']
            ] as const
          ).map(([id, t]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFiltroMetodo(id)}
              className={`px-2.5 py-1 rounded-lg border font-bold ${
                filtroMetodo === id ? 'bg-[#1400B9] text-white border-[#1400B9]' : 'border-stone-300 text-stone-600'
              }`}
            >
              {t}
            </button>
          ))}
          <input
            value={buscar}
            onChange={(e) => setBuscar(e.target.value)}
            placeholder="Buscar ticket, cliente o producto…"
            className="flex-1 min-w-[180px] border border-stone-300 rounded-lg px-3 py-1.5"
          />
          <label className="flex items-center gap-1 text-stone-600">
            <input type="checkbox" checked={verCanceladas} onChange={(e) => setVerCanceladas(e.target.checked)} />
            Ver canceladas
          </label>
        </div>

        {lista.length === 0 ? (
          <p className="text-xs text-stone-500 py-6 text-center">No hay ventas en estas fechas.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left text-stone-500 border-b border-stone-200">
                  <th className="py-2 pr-2">Fecha y hora</th>
                  <th className="pr-2">Ticket</th>
                  <th className="pr-2">Cliente / mesa</th>
                  <th className="pr-2">Productos</th>
                  <th className="pr-2 text-right">Total</th>
                  <th className="pr-2">Pago</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {lista.map((o) => {
                  const cancelada = o.status === 'cancelled';
                  const d = new Date(o.createdAt);
                  return (
                    <tr key={o.id} className={`border-b border-stone-100 align-top ${cancelada ? 'opacity-50 line-through' : ''}`}>
                      <td className="py-2 pr-2 whitespace-nowrap">
                        {d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })}{' '}
                        <span className="text-stone-500">{d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}</span>
                      </td>
                      <td className="pr-2 font-mono font-bold">#{o.orderNumber}</td>
                      <td className="pr-2">
                        {o.customerName || o.cuentaNombre || '—'}
                        <div className="text-[10px] text-stone-500">{o.tableNumber}</div>
                      </td>
                      <td className="pr-2 max-w-[320px]">
                        {o.items.map((i) => (
                          <div key={i.id} className={i.ajuste ? 'text-amber-700' : ''}>
                            {i.ajuste ? '± ' : `${i.quantity}× `}
                            {i.productName}{' '}
                            <span className="text-stone-500 font-mono">{money(i.unitPrice * i.quantity)}</span>
                            {i.promoLabel && <span className="text-emerald-700"> · {i.promoLabel}</span>}
                          </div>
                        ))}
                        {o.motivoCancelacion && <div className="text-rose-700 no-underline">Motivo: {o.motivoCancelacion}</div>}
                      </td>
                      <td className="pr-2 text-right font-mono font-bold whitespace-nowrap">
                        {money(o.total)}
                        {(o.tipAmount ?? 0) > 0 && (
                          <div className="text-[10px] text-stone-500 font-normal">propina {money(o.tipAmount ?? 0)}</div>
                        )}
                      </td>
                      <td className="pr-2">
                        <div className="flex flex-wrap gap-1">
                          {metodosDe(o).map((m) => (
                            <span key={m} className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${colorMetodo(m)}`}>
                              {nombreMetodo(m)}
                            </span>
                          ))}
                        </div>
                        {cancelada && <div className="text-[10px] font-bold text-rose-700 no-underline">CANCELADA</div>}
                      </td>
                      <td className="text-right">
                        {!cancelada && (
                          <button type="button" onClick={() => setEditando(o)} className="font-bold text-[#1400B9]">
                            Editar
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editando && (
        <EditarVenta
          venta={editando}
          onCerrar={() => setEditando(null)}
          onGuardar={(c) => {
            onEditarVenta(editando.id, c);
            setEditando(null);
          }}
        />
      )}
    </div>
  );
};

const EditarVenta: React.FC<{
  venta: Order;
  onCerrar: () => void;
  onGuardar: (c: CambiosVenta) => void;
}> = ({ venta, onCerrar, onGuardar }) => {
  const dividida = !!venta.splitBill?.persons?.length;
  const [items, setItems] = useState(() =>
    venta.items.map((i) => ({ ...i, precioTxt: String(i.unitPrice), cantTxt: String(i.quantity) }))
  );
  const [metodo, setMetodo] = useState<PaymentMethod>(venta.paymentMethod);
  const [metodosPersonas, setMetodosPersonas] = useState<PaymentMethod[]>(
    () => venta.splitBill?.persons?.map((p) => p.paymentMethod) ?? []
  );
  const [propinaTxt, setPropinaTxt] = useState(String(venta.tipAmount ?? 0));
  const [confirmarCancelar, setConfirmarCancelar] = useState(false);
  const [motivo, setMotivo] = useState('');

  const num = (v: string) => {
    const n = parseFloat(v.replace(/[^0-9.\-]/g, ''));
    return Number.isFinite(n) ? r2(n) : 0;
  };
  const nuevosItems: OrderItem[] = items
    .map(({ precioTxt, cantTxt, ...i }) => ({ ...i, unitPrice: num(precioTxt), quantity: Math.max(0, Math.round(num(cantTxt))) }))
    .filter((i) => i.quantity > 0);
  const subtotal = r2(nuevosItems.reduce((a, i) => a + i.unitPrice * i.quantity, 0));
  const propina = Math.max(0, num(propinaTxt));

  const input = 'border border-stone-300 rounded-lg px-2 py-1 text-xs font-mono w-full';

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onCerrar()}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-2xl p-5 w-full max-w-lg space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
        <div>
          <h3 className="font-black text-lg">Editar venta #{venta.orderNumber}</h3>
          <p className="text-[11px] text-stone-500">
            {new Date(venta.createdAt).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })} ·{' '}
            {venta.customerName || venta.tableNumber}
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="grid grid-cols-[1fr_56px_80px_28px] gap-2 text-[10px] font-bold text-stone-500 uppercase">
            <span>Producto</span>
            <span>Cant.</span>
            <span>Precio c/u</span>
            <span />
          </div>
          {items.map((i, idx) => (
            <div key={i.id} className="grid grid-cols-[1fr_56px_80px_28px] gap-2 items-center text-xs">
              <span className={`truncate ${i.ajuste ? 'text-amber-700' : ''}`} title={i.productName}>
                {i.productName}
              </span>
              <input
                inputMode="numeric"
                value={i.cantTxt}
                disabled={dividida}
                onChange={(e) => setItems(items.map((x, k) => (k === idx ? { ...x, cantTxt: e.target.value } : x)))}
                className={input}
              />
              <input
                inputMode="decimal"
                value={i.precioTxt}
                disabled={dividida}
                onChange={(e) => setItems(items.map((x, k) => (k === idx ? { ...x, precioTxt: e.target.value } : x)))}
                className={input}
              />
              <button
                type="button"
                disabled={dividida}
                title="Quitar"
                onClick={() => setItems(items.map((x, k) => (k === idx ? { ...x, cantTxt: '0' } : x)))}
                className="text-stone-400 hover:text-rose-600 disabled:opacity-30"
              >
                ✕
              </button>
            </div>
          ))}
          {dividida && (
            <p className="text-[11px] text-amber-700">Esta cuenta se dividió entre varias personas: aquí solo se corrige el método de pago.</p>
          )}
        </div>

        <div>
          <span className="text-[10px] font-bold text-stone-500 uppercase block mb-1">Método de pago</span>
          {dividida ? (
            <div className="space-y-1.5">
              {venta.splitBill!.persons.map((p, k) => (
                <div key={k} className="flex items-center gap-2 text-xs">
                  <span className="w-28 truncate">{p.personName || `Persona ${k + 1}`}</span>
                  <span className="font-mono w-20">{money(p.subtotal + (p.tipAmount || 0))}</span>
                  <select
                    value={metodosPersonas[k]}
                    onChange={(e) =>
                      setMetodosPersonas(metodosPersonas.map((m, j) => (j === k ? (e.target.value as PaymentMethod) : m)))
                    }
                    className="flex-1 border border-stone-300 rounded-lg px-2 py-1"
                  >
                    {METODOS.map(([id, t]) => (
                      <option key={id} value={id}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1.5">
              {METODOS.map(([id, t]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMetodo(id)}
                  className={`py-2 rounded-lg text-xs font-bold border ${
                    metodo === id ? 'bg-[#1400B9] text-white border-[#1400B9]' : 'border-stone-200 text-stone-600'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>

        {!dividida && (
          <div className="grid grid-cols-2 gap-3 items-end">
            <div>
              <span className="text-[10px] font-bold text-stone-500 uppercase block mb-1">Propina</span>
              <input inputMode="decimal" value={propinaTxt} onChange={(e) => setPropinaTxt(e.target.value)} className={input + ' !text-sm !py-1.5'} />
            </div>
            <div className="bg-[#FAF8F5] rounded-xl border border-stone-200 p-2 text-xs">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono">{money(subtotal)}</span>
              </div>
              <div className="flex justify-between font-black">
                <span>Total</span>
                <span className="font-mono text-[#1400B9]">{money(subtotal + propina)}</span>
              </div>
              {r2(subtotal + propina) !== r2(venta.total) && (
                <div className="text-[10px] text-amber-700">Antes: {money(venta.total)}</div>
              )}
            </div>
          </div>
        )}

        {confirmarCancelar ? (
          <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 space-y-2">
            <p className="text-xs text-rose-900 font-bold">¿Cancelar esta venta? Deja de contar en ventas y en el corte.</p>
            <input
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Motivo (opcional)"
              className="w-full border border-rose-200 rounded-lg px-2 py-1.5 text-xs"
            />
            <div className="flex gap-2">
              <button type="button" onClick={() => setConfirmarCancelar(false)} className="flex-1 py-1.5 rounded-lg border border-stone-300 text-xs font-bold">
                No
              </button>
              <button
                type="button"
                onClick={() => onGuardar({ cancelar: true, nota: motivo })}
                className="flex-1 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold"
              >
                Sí, cancelar venta
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmarCancelar(true)} className="text-[11px] text-rose-600 font-bold underline">
            Cancelar esta venta
          </button>
        )}

        <div className="flex gap-2">
          <button type="button" onClick={onCerrar} className="flex-1 py-2.5 rounded-xl border border-stone-300 text-sm font-bold">
            Cerrar
          </button>
          <button
            type="button"
            disabled={!dividida && nuevosItems.length === 0}
            onClick={() =>
              onGuardar(
                dividida
                  ? { metodosPersonas }
                  : { items: nuevosItems, paymentMethod: metodo, tipAmount: propina }
              )
            }
            className="flex-1 py-2.5 rounded-xl bg-[#1400B9] text-white text-sm font-bold disabled:opacity-40"
          >
            Guardar cambios
          </button>
        </div>
      </div>
    </div>
  );
};
