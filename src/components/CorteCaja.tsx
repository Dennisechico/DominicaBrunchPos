import React, { useEffect, useMemo, useState } from 'react';
import { Order, PaymentMethod } from '../types';

// Corte de caja manual: se captura lo que hay físicamente (efectivo y propinas)
// y se compara con lo que registró el punto de venta ese día.

export interface CorteSistema {
  tickets: number;
  ventasEfectivo: number;
  propinasEfectivo: number;
  ventasTarjeta: number;
  propinasTarjeta: number;
  ventasOtros: number;
  propinasOtros: number;
  totalVentas: number;
  totalPropinas: number;
}

export interface Corte {
  id: string;
  fecha: string; // YYYY-MM-DD (día del corte)
  creadoEn: string;
  responsable: string;
  fondo: number;
  efectivoContado: number;
  propinasContadas: number;
  terminalContado: number | null;
  notas: string;
  sistema: CorteSistema;
}

const DENOMINACIONES = [1000, 500, 200, 100, 50, 20];

const money = (n: number) =>
  `$${n.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const hoyLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const diaLocal = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const grupo = (pm: PaymentMethod): 'efectivo' | 'tarjeta' | 'otros' =>
  pm === 'cash' ? 'efectivo' : pm === 'pos_card' || pm === 'digital_card' ? 'tarjeta' : 'otros';

const num = (v: string) => {
  const n = parseFloat(v.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

export function calcularSistema(orders: Order[], fecha: string): CorteSistema {
  const s: CorteSistema = {
    tickets: 0,
    ventasEfectivo: 0,
    propinasEfectivo: 0,
    ventasTarjeta: 0,
    propinasTarjeta: 0,
    ventasOtros: 0,
    propinasOtros: 0,
    totalVentas: 0,
    totalPropinas: 0
  };
  const sumar = (pm: PaymentMethod, venta: number, propina: number) => {
    const g = grupo(pm);
    if (g === 'efectivo') {
      s.ventasEfectivo += venta;
      s.propinasEfectivo += propina;
    } else if (g === 'tarjeta') {
      s.ventasTarjeta += venta;
      s.propinasTarjeta += propina;
    } else {
      s.ventasOtros += venta;
      s.propinasOtros += propina;
    }
    s.totalVentas += venta;
    s.totalPropinas += propina;
  };
  for (const o of orders) {
    if (o.status === 'cancelled' || o.paymentStatus !== 'paid') continue;
    if (diaLocal(o.createdAt) !== fecha) continue;
    s.tickets += 1;
    const personas = o.splitBill?.persons ?? [];
    if (personas.length > 0) {
      personas.forEach((p) => sumar(p.paymentMethod, p.subtotal || 0, p.tipAmount || 0));
    } else {
      sumar(o.paymentMethod, o.subtotal || 0, o.tipAmount || 0);
    }
  }
  return s;
}

const Diferencia: React.FC<{ contado: number; esperado: number }> = ({ contado, esperado }) => {
  const d = Math.round((contado - esperado) * 100) / 100;
  if (Math.abs(d) < 0.01)
    return <span className="text-emerald-700 font-bold">✓ Cuadra</span>;
  return d > 0 ? (
    <span className="text-sky-700 font-bold">Sobran {money(d)}</span>
  ) : (
    <span className="text-rose-700 font-bold">Faltan {money(-d)}</span>
  );
};

export const CorteCaja: React.FC<{ orders: Order[] }> = ({ orders }) => {
  const [fecha, setFecha] = useState(hoyLocal);
  const [responsable, setResponsable] = useState('');
  const [fondo, setFondo] = useState('');
  const [efectivo, setEfectivo] = useState('');
  const [usarBilletes, setUsarBilletes] = useState(false);
  const [billetes, setBilletes] = useState<Record<number, string>>({});
  const [monedas, setMonedas] = useState('');
  const [propinas, setPropinas] = useState('');
  const [terminal, setTerminal] = useState('');
  const [notas, setNotas] = useState('');
  const [cortes, setCortes] = useState<Corte[]>([]);
  const [estado, setEstado] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    fetch('/api/pos/cortes', { credentials: 'same-origin', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { cortes: [] }))
      .then((d) => setCortes(Array.isArray(d.cortes) ? d.cortes : []))
      .catch(() => setEstado('No se pudieron cargar los cortes anteriores.'));
  }, []);

  const sistema = useMemo(() => calcularSistema(orders, fecha), [orders, fecha]);

  const efectivoContado = usarBilletes
    ? DENOMINACIONES.reduce((acc, d) => acc + d * num(billetes[d] || ''), 0) + num(monedas)
    : num(efectivo);
  const fondoN = num(fondo);
  const esperadoCaja = fondoN + sistema.ventasEfectivo;
  const propinasN = num(propinas);
  const terminalN = terminal.trim() === '' ? null : num(terminal);
  const esperadoTerminal = sistema.ventasTarjeta + sistema.propinasTarjeta;

  const guardar = async () => {
    setGuardando(true);
    setEstado(null);
    const corte: Corte = {
      id: `corte-${Date.now()}`,
      fecha,
      creadoEn: new Date().toISOString(),
      responsable: responsable.trim(),
      fondo: fondoN,
      efectivoContado,
      propinasContadas: propinasN,
      terminalContado: terminalN,
      notas: notas.trim(),
      sistema
    };
    try {
      const res = await fetch('/api/pos/cortes', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ corte })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'No se pudo guardar.');
      setCortes(data.cortes);
      setEstado('Corte guardado ✓');
    } catch (e) {
      setEstado(e instanceof Error ? e.message : 'No se pudo guardar.');
    } finally {
      setGuardando(false);
    }
  };

  const borrar = async (id: string) => {
    if (!window.confirm('¿Borrar este corte?')) return;
    const res = await fetch(`/api/pos/cortes/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: '{}'
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) setCortes(data.cortes);
  };

  const input =
    'w-full border border-stone-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#1400B9]/40';
  const label = 'text-[10px] font-bold text-stone-500 uppercase block mb-1';

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-stone-900 font-serif">Corte de caja</h2>
          <p className="text-xs text-stone-500">
            Captura lo que cuentas en caja y compáralo con lo que registró el punto de venta.
          </p>
        </div>
        <div>
          <label className={label}>Día del corte</label>
          <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className={input} />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {/* Lo que dice el sistema */}
        <div className="bg-white rounded-3xl border border-stone-200 p-5 space-y-3">
          <h3 className="font-bold text-sm text-stone-900">Según el punto de venta</h3>
          <p className="text-[11px] text-stone-500">{sistema.tickets} tickets cobrados ese día</p>
          <table className="w-full text-xs">
            <thead>
              <tr className="text-stone-500 text-left">
                <th className="py-1">Forma de pago</th>
                <th className="py-1 text-right">Ventas</th>
                <th className="py-1 text-right">Propinas</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              <tr className="border-t border-stone-100">
                <td className="py-1.5 font-sans font-semibold">💵 Efectivo</td>
                <td className="text-right">{money(sistema.ventasEfectivo)}</td>
                <td className="text-right">{money(sistema.propinasEfectivo)}</td>
              </tr>
              <tr className="border-t border-stone-100">
                <td className="py-1.5 font-sans font-semibold">💳 Tarjeta / terminal</td>
                <td className="text-right">{money(sistema.ventasTarjeta)}</td>
                <td className="text-right">{money(sistema.propinasTarjeta)}</td>
              </tr>
              <tr className="border-t border-stone-100">
                <td className="py-1.5 font-sans font-semibold">📲 Transferencia / QR</td>
                <td className="text-right">{money(sistema.ventasOtros)}</td>
                <td className="text-right">{money(sistema.propinasOtros)}</td>
              </tr>
              <tr className="border-t-2 border-stone-300 font-bold">
                <td className="py-1.5 font-sans">Total</td>
                <td className="text-right">{money(sistema.totalVentas)}</td>
                <td className="text-right">{money(sistema.totalPropinas)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Lo que cuento yo */}
        <div className="bg-white rounded-3xl border border-stone-200 p-5 space-y-3">
          <h3 className="font-bold text-sm text-stone-900">Lo que tengo (conteo manual)</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={label}>Quién hace el corte</label>
              <input value={responsable} onChange={(e) => setResponsable(e.target.value)} className={input} placeholder="Nombre" />
            </div>
            <div>
              <label className={label}>Fondo inicial de caja</label>
              <input inputMode="decimal" value={fondo} onChange={(e) => setFondo(e.target.value)} className={input} placeholder="0.00" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className={label + ' mb-0'}>Efectivo en caja (sin propinas)</label>
              <button
                type="button"
                onClick={() => setUsarBilletes(!usarBilletes)}
                className="text-[10px] font-bold text-[#1400B9] underline"
              >
                {usarBilletes ? 'Escribir total' : 'Contar por billetes'}
              </button>
            </div>
            {usarBilletes ? (
              <div className="grid grid-cols-4 gap-2">
                {DENOMINACIONES.map((d) => (
                  <div key={d}>
                    <span className="text-[10px] text-stone-500">${d} ×</span>
                    <input
                      inputMode="numeric"
                      value={billetes[d] || ''}
                      onChange={(e) => setBilletes({ ...billetes, [d]: e.target.value })}
                      className={input + ' px-2 py-1.5'}
                      placeholder="0"
                    />
                  </div>
                ))}
                <div className="col-span-2">
                  <span className="text-[10px] text-stone-500">Monedas ($)</span>
                  <input inputMode="decimal" value={monedas} onChange={(e) => setMonedas(e.target.value)} className={input + ' px-2 py-1.5'} placeholder="0.00" />
                </div>
                <div className="col-span-4 text-xs font-bold text-right">Total contado: {money(efectivoContado)}</div>
              </div>
            ) : (
              <input inputMode="decimal" value={efectivo} onChange={(e) => setEfectivo(e.target.value)} className={input} placeholder="0.00" />
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={label}>Propinas que tengo (total)</label>
              <input inputMode="decimal" value={propinas} onChange={(e) => setPropinas(e.target.value)} className={input} placeholder="0.00" />
            </div>
            <div>
              <label className={label}>Cierre de terminal (opcional)</label>
              <input inputMode="decimal" value={terminal} onChange={(e) => setTerminal(e.target.value)} className={input} placeholder="Total del voucher" />
            </div>
          </div>
          <div>
            <label className={label}>Notas</label>
            <input value={notas} onChange={(e) => setNotas(e.target.value)} className={input + ' font-sans'} placeholder="Ej. se pagó gas con efectivo de caja" />
          </div>
        </div>
      </div>

      {/* Comparación */}
      <div className="bg-white rounded-3xl border border-stone-200 p-5 space-y-3">
        <h3 className="font-bold text-sm text-stone-900">Comparación</h3>
        <div className="grid sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-2xl bg-stone-50 p-3 space-y-1">
            <div className="font-bold">💵 Efectivo en caja</div>
            <div>Debería haber: <b className="font-mono">{money(esperadoCaja)}</b></div>
            <div className="text-[10px] text-stone-500">fondo {money(fondoN)} + ventas en efectivo {money(sistema.ventasEfectivo)}</div>
            <div>Contaste: <b className="font-mono">{money(efectivoContado)}</b></div>
            <Diferencia contado={efectivoContado} esperado={esperadoCaja} />
          </div>
          <div className="rounded-2xl bg-stone-50 p-3 space-y-1">
            <div className="font-bold">🙌 Propinas</div>
            <div>Según el sistema: <b className="font-mono">{money(sistema.totalPropinas)}</b></div>
            <div className="text-[10px] text-stone-500">
              efectivo {money(sistema.propinasEfectivo)} · tarjeta {money(sistema.propinasTarjeta)} · transf./QR {money(sistema.propinasOtros)}
            </div>
            <div>Tienes: <b className="font-mono">{money(propinasN)}</b></div>
            <Diferencia contado={propinasN} esperado={sistema.totalPropinas} />
          </div>
          <div className="rounded-2xl bg-stone-50 p-3 space-y-1">
            <div className="font-bold">💳 Terminal</div>
            <div>Según el sistema: <b className="font-mono">{money(esperadoTerminal)}</b></div>
            <div className="text-[10px] text-stone-500">ventas {money(sistema.ventasTarjeta)} + propinas {money(sistema.propinasTarjeta)}</div>
            {terminalN === null ? (
              <div className="text-stone-400">Sin capturar</div>
            ) : (
              <>
                <div>Voucher: <b className="font-mono">{money(terminalN)}</b></div>
                <Diferencia contado={terminalN} esperado={esperadoTerminal} />
              </>
            )}
          </div>
        </div>
        <div className="flex items-center justify-end gap-3">
          {estado && <span className="text-xs text-stone-600">{estado}</span>}
          <button
            type="button"
            disabled={guardando}
            onClick={guardar}
            className="px-5 py-2.5 rounded-xl bg-[#1400B9] text-white text-sm font-bold disabled:opacity-50"
          >
            {guardando ? 'Guardando…' : 'Guardar corte'}
          </button>
        </div>
      </div>

      {/* Historial */}
      <div className="bg-white rounded-3xl border border-stone-200 p-5 space-y-3">
        <h3 className="font-bold text-sm text-stone-900">Cortes guardados</h3>
        {cortes.length === 0 ? (
          <p className="text-xs text-stone-500">Todavía no hay cortes guardados.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-stone-500 text-left">
                  <th className="py-1">Día</th>
                  <th className="py-1">Hecho</th>
                  <th className="py-1">Quién</th>
                  <th className="py-1 text-right">Efectivo</th>
                  <th className="py-1 text-right">Dif. efectivo</th>
                  <th className="py-1 text-right">Propinas</th>
                  <th className="py-1 text-right">Dif. propinas</th>
                  <th className="py-1 pl-4">Notas</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {cortes.map((c) => (
                  <tr key={c.id} className="border-t border-stone-100">
                    <td className="py-1.5 font-mono">{c.fecha}</td>
                    <td className="font-mono">
                      {new Date(c.creadoEn).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td>{c.responsable || '—'}</td>
                    <td className="text-right font-mono">{money(c.efectivoContado)}</td>
                    <td className="text-right">
                      <Diferencia contado={c.efectivoContado} esperado={c.fondo + c.sistema.ventasEfectivo} />
                    </td>
                    <td className="text-right font-mono">{money(c.propinasContadas)}</td>
                    <td className="text-right">
                      <Diferencia contado={c.propinasContadas} esperado={c.sistema.totalPropinas} />
                    </td>
                    <td className="text-stone-500 pl-4">{c.notas}</td>
                    <td className="text-right">
                      <button type="button" onClick={() => borrar(c.id)} className="text-stone-400 hover:text-rose-600" title="Borrar corte">
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
