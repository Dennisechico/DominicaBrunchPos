import React, { useEffect, useMemo, useState } from 'react';
import { Order, PaymentMethod } from '../types';

// Resumen de propinas por día, para saber cuánto toca a cada quien al repartir.
// Se calcula con los cobros del punto de venta, así que se actualiza solo.

const TASA_PROMO = 3.5;
const TASA_NORMAL = 4.06;
const PROMO_HASTA = '2027-02-20'; // último día con la tasa de promoción de Mercado Pago
const tasaPorFecha = (fecha: string) => (fecha <= PROMO_HASTA ? TASA_PROMO : TASA_NORMAL);

const money = (n: number) =>
  `${n < 0 ? '-' : ''}$${Math.abs(n).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fechaLocal = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const r2 = (n: number) => Math.round(n * 100) / 100;

const grupo = (pm: PaymentMethod): 'efectivo' | 'tarjeta' | 'otros' =>
  pm === 'cash' ? 'efectivo' : pm === 'pos_card' || pm === 'digital_card' ? 'tarjeta' : 'otros';

// Lo que guarda cada corte de caja (solo lo que se usa aquí).
export interface CorteGuardado {
  fecha: string;
  creadoEn?: string;
  propinasEfectivo?: number;
  propinasContadas?: number;
  terminalPropinas?: number | null;
  comisionPct?: number;
  sistema?: { tickets?: number; propinasEfectivo?: number; propinasTarjeta?: number; propinasOtros?: number };
}

interface Dia {
  fecha: string;
  fuente: 'corte' | 'sistema';
  tickets: number;
  efectivo: number;
  tarjeta: number;
  otros: number;
  total: number;
  comision: number;
  neto: number;
}

export function propinasPorDia(
  orders: Order[],
  desde: string,
  hasta: string,
  cortes: CorteGuardado[] = []
): Dia[] {
  const dias = new Map<string, Dia>();
  for (const o of orders) {
    if (o.status === 'cancelled' || o.paymentStatus !== 'paid') continue;
    if (o.paymentMethod === 'plataforma') continue;
    const fecha = fechaLocal(new Date(o.createdAt));
    if (fecha < desde || fecha > hasta) continue;
    const d =
      dias.get(fecha) ??
      { fecha, fuente: 'sistema', tickets: 0, efectivo: 0, tarjeta: 0, otros: 0, total: 0, comision: 0, neto: 0 };
    d.tickets += 1;
    const partes =
      o.splitBill?.persons && o.splitBill.persons.length > 0
        ? o.splitBill.persons.map((p) => [p.paymentMethod, p.tipAmount || 0] as const)
        : [[o.paymentMethod, o.tipAmount || 0] as const];
    for (const [pm, tip] of partes) d[grupo(pm)] += tip;
    dias.set(fecha, d);
  }
  // Si el día tiene corte de caja guardado, mandan las propinas que se contaron
  // ahí (efectivo y voucher de la terminal). Se toma el corte más reciente.
  const ultimoCorte = new Map<string, CorteGuardado>();
  for (const c of cortes) {
    if (!c?.fecha || c.fecha < desde || c.fecha > hasta) continue;
    const prev = ultimoCorte.get(c.fecha);
    if (!prev || (c.creadoEn ?? '') >= (prev.creadoEn ?? '')) ultimoCorte.set(c.fecha, c);
  }
  const tasaDe = new Map<string, number>();
  for (const [fecha, c] of ultimoCorte) {
    const prev = dias.get(fecha);
    const s = c.sistema ?? {};
    dias.set(fecha, {
      fecha,
      fuente: 'corte',
      tickets: prev?.tickets ?? s.tickets ?? 0,
      efectivo: c.propinasEfectivo ?? c.propinasContadas ?? prev?.efectivo ?? 0,
      tarjeta: c.terminalPropinas ?? prev?.tarjeta ?? s.propinasTarjeta ?? 0,
      otros: prev?.otros ?? s.propinasOtros ?? 0,
      total: 0,
      comision: 0,
      neto: 0
    });
    if (typeof c.comisionPct === 'number') tasaDe.set(fecha, c.comisionPct);
  }
  return [...dias.values()]
    .map((d) => {
      const total = r2(d.efectivo + d.tarjeta + d.otros);
      // Mercado Pago cobra comisión también sobre la propina pagada con terminal.
      const comision = r2((d.tarjeta * (tasaDe.get(d.fecha) ?? tasaPorFecha(d.fecha))) / 100);
      return { ...d, efectivo: r2(d.efectivo), tarjeta: r2(d.tarjeta), otros: r2(d.otros), total, comision, neto: r2(total - comision) };
    })
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}

const nombreDia = (fecha: string) => {
  const [y, m, d] = fecha.split('-').map(Number);
  const t = new Date(y, m - 1, d).toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' });
  return t.charAt(0).toUpperCase() + t.slice(1);
};

type Rango = 'hoy' | 'semana' | 'quincena' | 'mes' | 'otro';

function rangoDe(r: Rango, hoy: Date): [string, string] {
  const h = fechaLocal(hoy);
  if (r === 'hoy') return [h, h];
  if (r === 'semana') {
    // Semana de trabajo: martes a domingo (lunes cerrado).
    const d = new Date(hoy);
    const dow = d.getDay(); // 0 dom, 1 lun, 2 mar...
    const atras = dow === 0 ? 5 : dow === 1 ? 6 : dow - 2;
    d.setDate(d.getDate() - atras);
    return [fechaLocal(d), h];
  }
  if (r === 'quincena') {
    const y = hoy.getFullYear();
    const m = hoy.getMonth();
    if (hoy.getDate() <= 15) return [fechaLocal(new Date(y, m, 1)), fechaLocal(new Date(y, m, 15))];
    return [fechaLocal(new Date(y, m, 16)), fechaLocal(new Date(y, m + 1, 0))];
  }
  const y = hoy.getFullYear();
  const m = hoy.getMonth();
  return [fechaLocal(new Date(y, m, 1)), fechaLocal(new Date(y, m + 1, 0))];
}

const PERSONAS_KEY = 'dominica_propinas_personas';

const card = 'bg-white rounded-3xl border border-stone-200 p-5 space-y-3';
const input = 'w-full rounded-xl border border-stone-300 px-3 py-2 text-sm';
const label = 'block text-[10px] font-bold uppercase tracking-wide text-stone-500 mb-1';

export const ResumenPropinas: React.FC<{ orders: Order[] }> = ({ orders }) => {
  const [rango, setRango] = useState<Rango>('quincena');
  const [[desde, hasta], setFechas] = useState<[string, string]>(() => rangoDe('quincena', new Date()));
  const [personas, setPersonas] = useState(() => localStorage.getItem(PERSONAS_KEY) || '');
  const [restarComision, setRestarComision] = useState(true);

  useEffect(() => {
    if (rango !== 'otro') setFechas(rangoDe(rango, new Date()));
  }, [rango]);

  const [cortes, setCortes] = useState<CorteGuardado[]>([]);
  useEffect(() => {
    const cargar = () =>
      fetch('/api/pos/cortes', { credentials: 'same-origin', cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : {}))
        .then((d: { cortes?: CorteGuardado[] }) => {
          if (Array.isArray(d.cortes)) setCortes(d.cortes);
        })
        .catch(() => {
          /* sin conexión: solo lo del sistema */
        });
    cargar();
    const t = setInterval(cargar, 60000);
    return () => clearInterval(t);
  }, []);

  const dias = useMemo(() => propinasPorDia(orders, desde, hasta, cortes), [orders, desde, hasta, cortes]);
  const t = dias.reduce(
    (a, d) => ({
      tickets: a.tickets + d.tickets,
      efectivo: a.efectivo + d.efectivo,
      tarjeta: a.tarjeta + d.tarjeta,
      otros: a.otros + d.otros,
      total: a.total + d.total,
      comision: a.comision + d.comision,
      neto: a.neto + d.neto
    }),
    { tickets: 0, efectivo: 0, tarjeta: 0, otros: 0, total: 0, comision: 0, neto: 0 }
  );
  const aRepartir = r2(restarComision ? t.neto : t.total);
  const n = Math.max(0, Math.floor(Number(personas) || 0));
  const porPersona = n > 0 ? Math.floor((aRepartir / n) * 100) / 100 : 0;
  const sobra = n > 0 ? r2(aRepartir - porPersona * n) : 0;

  const cambiarPersonas = (v: string) => {
    const limpio = v.replace(/[^0-9]/g, '').slice(0, 2);
    setPersonas(limpio);
    localStorage.setItem(PERSONAS_KEY, limpio);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      <div>
        <h2 className="text-xl font-black text-stone-900 font-serif">🙌 Propinas</h2>
        <p className="text-xs text-stone-500">
          Se suma solo con cada cobro. Los días con corte de caja usan las propinas contadas en el corte. Elige el periodo
          y entre cuántas personas se reparte.
        </p>
      </div>

      <div className={card}>
        <div className="flex flex-wrap items-end gap-2">
          {(
            [
              ['hoy', 'Hoy'],
              ['semana', 'Esta semana'],
              ['quincena', 'Quincena'],
              ['mes', 'Mes'],
              ['otro', 'Otro']
            ] as [Rango, string][]
          ).map(([r, txt]) => (
            <button
              key={r}
              type="button"
              onClick={() => setRango(r)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold border ${
                rango === r ? 'bg-[#1400B9] text-white border-[#1400B9]' : 'border-stone-300 text-stone-700'
              }`}
            >
              {txt}
            </button>
          ))}
          <div className="flex items-end gap-2 ml-auto">
            <div>
              <label className={label}>Desde</label>
              <input
                type="date"
                value={desde}
                onChange={(e) => {
                  setRango('otro');
                  setFechas([e.target.value, hasta]);
                }}
                className={input}
              />
            </div>
            <div>
              <label className={label}>Hasta</label>
              <input
                type="date"
                value={hasta}
                onChange={(e) => {
                  setRango('otro');
                  setFechas([desde, e.target.value]);
                }}
                className={input}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-stone-50 p-3">
            <div className="text-[10px] font-bold uppercase text-stone-500">💵 Efectivo</div>
            <div className="text-lg font-black font-mono">{money(t.efectivo)}</div>
          </div>
          <div className="rounded-2xl bg-stone-50 p-3">
            <div className="text-[10px] font-bold uppercase text-stone-500">💳 Terminal</div>
            <div className="text-lg font-black font-mono">{money(t.tarjeta)}</div>
          </div>
          <div className="rounded-2xl bg-stone-50 p-3">
            <div className="text-[10px] font-bold uppercase text-stone-500">📲 Transferencia / QR</div>
            <div className="text-lg font-black font-mono">{money(t.otros)}</div>
          </div>
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3">
            <div className="text-[10px] font-bold uppercase text-emerald-800">Total propinas</div>
            <div className="text-lg font-black font-mono text-emerald-900">{money(t.total)}</div>
            {t.comision > 0 && (
              <div className="text-[10px] text-stone-500">
                − comisión terminal {money(t.comision)} = <b>{money(t.neto)}</b>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {/* Reparto */}
        <div className={card + ' md:col-span-1'}>
          <h3 className="font-bold text-sm text-stone-900">✂️ Repartir</h3>
          <div>
            <label className={label}>¿Entre cuántas personas?</label>
            <input
              inputMode="numeric"
              value={personas}
              onChange={(e) => cambiarPersonas(e.target.value)}
              className={input}
              placeholder="Ej. 5"
              aria-label="Personas"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-stone-700">
            <input type="checkbox" checked={restarComision} onChange={(e) => setRestarComision(e.target.checked)} />
            Restar la comisión de la terminal
          </label>
          <div className="rounded-2xl bg-[#1400B9]/5 border border-[#1400B9]/20 p-3 space-y-1 text-xs">
            <div className="flex justify-between">
              <span>A repartir</span>
              <b className="font-mono">{money(aRepartir)}</b>
            </div>
            {n > 0 ? (
              <>
                <div className="flex justify-between text-base">
                  <span className="font-bold">Le toca a cada quien</span>
                  <b className="font-mono text-[#1400B9]">{money(porPersona)}</b>
                </div>
                {sobra > 0 && <div className="text-[10px] text-stone-500">Sobran {money(sobra)} de centavos al redondear.</div>}
              </>
            ) : (
              <div className="text-stone-500">Escribe entre cuántas personas se reparte.</div>
            )}
          </div>
          <p className="text-[10px] text-stone-500">
            La propina de terminal llega en el depósito de Mercado Pago; la de efectivo ya está en caja.
          </p>
        </div>

        {/* Por día */}
        <div className={card + ' md:col-span-2'}>
          <h3 className="font-bold text-sm text-stone-900">📅 Por día</h3>
          {dias.length === 0 ? (
            <p className="text-xs text-stone-500">No hay cobros en este periodo.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-stone-500 text-left border-b border-stone-200">
                    <th className="py-1.5">Día</th>
                    <th className="text-right">Tickets</th>
                    <th className="text-right">Efectivo</th>
                    <th className="text-right">Terminal</th>
                    <th className="text-right">Transf/QR</th>
                    <th className="text-right">Total</th>
                    <th className="text-right">Neto</th>
                    {n > 0 && <th className="text-right">C/u</th>}
                  </tr>
                </thead>
                <tbody>
                  {dias.map((d) => (
                    <tr key={d.fecha} className="border-b border-stone-100">
                      <td className="py-1.5">
                        {nombreDia(d.fecha)}{' '}
                        {d.fuente === 'corte' ? (
                          <span className="ml-1 rounded bg-emerald-100 px-1 text-[9px] font-bold text-emerald-800">✓ corte</span>
                        ) : (
                          <span className="ml-1 rounded bg-stone-100 px-1 text-[9px] font-bold text-stone-500">sistema</span>
                        )}
                      </td>
                      <td className="text-right">{d.tickets}</td>
                      <td className="text-right font-mono">{money(d.efectivo)}</td>
                      <td className="text-right font-mono">{money(d.tarjeta)}</td>
                      <td className="text-right font-mono">{money(d.otros)}</td>
                      <td className="text-right font-mono font-bold">{money(d.total)}</td>
                      <td className="text-right font-mono">{money(d.neto)}</td>
                      {n > 0 && (
                        <td className="text-right font-mono text-[#1400B9]">
                          {money(Math.floor(((restarComision ? d.neto : d.total) / n) * 100) / 100)}
                        </td>
                      )}
                    </tr>
                  ))}
                  <tr className="font-bold">
                    <td className="py-1.5">Total</td>
                    <td className="text-right">{t.tickets}</td>
                    <td className="text-right font-mono">{money(t.efectivo)}</td>
                    <td className="text-right font-mono">{money(t.tarjeta)}</td>
                    <td className="text-right font-mono">{money(t.otros)}</td>
                    <td className="text-right font-mono">{money(t.total)}</td>
                    <td className="text-right font-mono">{money(t.neto)}</td>
                    {n > 0 && <td className="text-right font-mono text-[#1400B9]">{money(porPersona)}</td>}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
