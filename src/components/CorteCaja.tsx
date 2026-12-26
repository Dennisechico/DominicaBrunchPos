import React, { useEffect, useMemo, useState } from 'react';
import { Order, PaymentMethod } from '../types';

// Corte de caja manual: se captura lo que hay físicamente (efectivo, propinas y
// voucher de la terminal) y los gastos pagados con dinero de caja, y se compara
// con lo que registró el punto de venta ese día.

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

export interface FondoDia {
  fecha: string; // YYYY-MM-DD
  monto: number;
  responsable: string;
  guardadoEn: string;
}

export interface Gasto {
  id: string;
  fecha: string; // YYYY-MM-DD
  concepto: string;
  monto: number;
  responsable: string;
  creadoEn: string;
}

export interface Corte {
  id: string;
  fecha: string; // YYYY-MM-DD (día del corte)
  creadoEn: string;
  responsable: string;
  fondo: number;
  efectivoContado: number;
  propinasEfectivo: number;
  terminalVentas: number | null;
  terminalPropinas: number | null;
  gastos: { concepto: string; monto: number }[];
  totalGastos: number;
  notas: string;
  sistema: CorteSistema;
  // Comisión de la terminal (Mercado Pago) en % y monto.
  comisionPct?: number;
  comision?: number;
  // Cortes guardados con la versión anterior.
  propinasContadas?: number;
  terminalContado?: number | null;
}

const DENOMINACIONES = [1000, 500, 200, 100, 50, 20];
// Tasas de Mercado Pago: 3.5 % neta de promoción por dos meses, luego 4.06 %.
const TASA_PROMO = 3.5;
const TASA_NORMAL = 4.06;
const PROMO_HASTA = '2027-02-20'; // último día con la tasa de promoción
const tasaPorFecha = (fecha: string) => (fecha <= PROMO_HASTA ? TASA_PROMO : TASA_NORMAL);
type ModoComision = 'auto' | 'promo' | 'normal' | 'otra';

const money = (n: number) =>
  `${n < 0 ? '-' : ''}$${Math.abs(n).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const fechaLocal = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const grupo = (pm: PaymentMethod): 'efectivo' | 'tarjeta' | 'otros' =>
  pm === 'cash' ? 'efectivo' : pm === 'pos_card' || pm === 'digital_card' ? 'tarjeta' : 'otros';

const num = (v: string) => {
  const n = parseFloat(v.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
};
const numOrNull = (v: string) => (v.trim() === '' ? null : num(v));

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
    if (o.paymentMethod === 'plataforma') continue; // lo cobra Rappi/Uber/DiDi, no entra a caja
    if (fechaLocal(new Date(o.createdAt)) !== fecha) continue;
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

// Cada propina cobrada en el día, para ir sumando lo exacto.
interface PropinaCobro {
  hora: string;
  quien: string;
  monto: number;
  grupo: 'efectivo' | 'tarjeta' | 'otros';
}
export function listarPropinas(orders: Order[], fecha: string): PropinaCobro[] {
  const out: PropinaCobro[] = [];
  for (const o of orders) {
    if (o.status === 'cancelled' || o.paymentStatus !== 'paid') continue;
    const d = new Date(o.createdAt);
    if (fechaLocal(d) !== fecha) continue;
    const hora = d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
    const base = [o.tableNumber, o.customerName].filter(Boolean).join(' · ') || 'Venta';
    const personas = o.splitBill?.persons ?? [];
    if (personas.length > 0) {
      personas.forEach((pe) => {
        if ((pe.tipAmount || 0) > 0)
          out.push({ hora, quien: `${base} · ${pe.personName || 'persona'}`, monto: pe.tipAmount, grupo: grupo(pe.paymentMethod) });
      });
    } else if ((o.tipAmount || 0) > 0) {
      out.push({ hora, quien: base, monto: o.tipAmount, grupo: grupo(o.paymentMethod) });
    }
  }
  return out.sort((a, b) => b.hora.localeCompare(a.hora));
}

// Debajo de cada campo de propinas: cuánto va en el sistema, botón para usarlo,
// un "+ sumar" para ir agregando propinas a mano y la lista una por una.
const AcumuladoPropinas: React.FC<{
  lista: PropinaCobro[];
  valor: string;
  onCambiar: (v: string) => void;
}> = ({ lista, valor, onCambiar }) => {
  const [mas, setMas] = useState('');
  const [verLista, setVerLista] = useState(false);
  const total = Math.round(lista.reduce((a, x) => a + x.monto, 0) * 100) / 100;
  const sumar = () => {
    const n = num(mas);
    if (n <= 0) return;
    onCambiar(String(Math.round((num(valor) + n) * 100) / 100));
    setMas('');
  };
  return (
    <div className="mt-1.5 space-y-1.5 text-[11px]">
      <div className="flex items-center gap-1.5">
        <input
          inputMode="decimal"
          value={mas}
          onChange={(e) => setMas(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sumar()}
          className="w-24 rounded-lg border border-stone-300 px-2 py-1 text-xs"
          placeholder="+ propina"
          aria-label="Propina a sumar"
        />
        <button type="button" onClick={sumar} className="rounded-lg bg-stone-800 px-2.5 py-1 text-xs font-bold text-white">
          + Sumar
        </button>
        {valor.trim() !== '' && (
          <button type="button" onClick={() => onCambiar('')} className="text-stone-400 underline">
            Borrar
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-1.5 text-stone-600">
        <span>
          Van <b className="font-mono text-stone-900">{money(total)}</b> en {lista.length}{' '}
          {lista.length === 1 ? 'propina' : 'propinas'} cobradas
        </span>
        {total > 0 && num(valor) !== total && (
          <button
            type="button"
            onClick={() => onCambiar(String(total))}
            className="rounded-lg border border-emerald-300 bg-emerald-50 px-2 py-0.5 font-bold text-emerald-800"
          >
            Usar {money(total)}
          </button>
        )}
        {lista.length > 0 && (
          <button type="button" onClick={() => setVerLista((v) => !v)} className="text-indigo-700 underline">
            {verLista ? 'Ocultar' : 'Ver una por una'}
          </button>
        )}
      </div>
      {verLista && (
        <ul className="max-h-40 overflow-auto rounded-lg border border-stone-200 divide-y divide-stone-100">
          {lista.map((x, i) => (
            <li key={i} className="flex justify-between px-2 py-1">
              <span className="text-stone-500">
                {x.hora} · {x.quien}
              </span>
              <span className="font-mono">{money(x.monto)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const Diferencia: React.FC<{ contado: number | null; esperado: number }> = ({ contado, esperado }) => {
  if (contado === null) return <span className="text-stone-400">Sin capturar</span>;
  const d = Math.round((contado - esperado) * 100) / 100;
  if (Math.abs(d) < 0.01) return <span className="text-emerald-700 font-bold">✓ Cuadra</span>;
  return d > 0 ? (
    <span className="text-sky-700 font-bold">Sobran {money(d)}</span>
  ) : (
    <span className="text-rose-700 font-bold">Faltan {money(-d)}</span>
  );
};

const Tarjeta: React.FC<{
  titulo: string;
  esperadoLabel: string;
  esperado: number;
  detalle: string;
  contadoLabel: string;
  contado: number | null;
}> = ({ titulo, esperadoLabel, esperado, detalle, contadoLabel, contado }) => (
  <div className="rounded-2xl bg-stone-50 p-3 space-y-1">
    <div className="font-bold">{titulo}</div>
    <div>
      {esperadoLabel}: <b className="font-mono">{money(esperado)}</b>
    </div>
    <div className="text-[10px] text-stone-500">{detalle}</div>
    <div>
      {contadoLabel}: <b className="font-mono">{contado === null ? '—' : money(contado)}</b>
    </div>
    <Diferencia contado={contado} esperado={esperado} />
  </div>
);

const pedir = async (url: string, method: string, body?: unknown) => {
  const res = await fetch(url, {
    method,
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {})
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'No se pudo guardar.');
  return data;
};

export const CorteCaja: React.FC<{ orders: Order[] }> = ({ orders }) => {
  const [fecha, setFecha] = useState(() => fechaLocal(new Date()));
  const [responsable, setResponsable] = useState('');
  const [fondo, setFondo] = useState('');
  const [efectivo, setEfectivo] = useState('');
  const [usarBilletes, setUsarBilletes] = useState(false);
  const [billetes, setBilletes] = useState<Record<number, string>>({});
  const [monedas, setMonedas] = useState('');
  const [propinasEf, setPropinasEf] = useState('');
  const [termVentas, setTermVentas] = useState('');
  const [termPropinas, setTermPropinas] = useState('');
  const [notas, setNotas] = useState('');
  const [modoComision, setModoComision] = useState<ModoComision>('auto');
  const [comisionOtra, setComisionOtra] = useState('');
  const [cortes, setCortes] = useState<Corte[]>([]);
  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [fondos, setFondos] = useState<FondoDia[]>([]);
  const [estadoFondo, setEstadoFondo] = useState<string | null>(null);
  const [gastoConcepto, setGastoConcepto] = useState('');
  const [gastoMonto, setGastoMonto] = useState('');
  const [estado, setEstado] = useState<string | null>(null);
  const [estadoGasto, setEstadoGasto] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    fetch('/api/pos/cortes', { credentials: 'same-origin', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : {}))
      .then((d: { cortes?: Corte[]; gastos?: Gasto[]; fondos?: FondoDia[] }) => {
        setCortes(Array.isArray(d.cortes) ? d.cortes : []);
        setGastos(Array.isArray(d.gastos) ? d.gastos : []);
        setFondos(Array.isArray(d.fondos) ? d.fondos : []);
      })
      .catch(() => setEstado('No se pudieron cargar los cortes anteriores.'));
  }, []);

  // Fondo guardado del día: se llena solo al abrir el corte o cambiar de fecha.
  const fondoGuardado = fondos.find((f) => f.fecha === fecha) ?? null;
  useEffect(() => {
    setFondo(fondoGuardado ? String(fondoGuardado.monto) : '');
    setEstadoFondo(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fecha, fondoGuardado?.guardadoEn]);

  const guardarFondo = async () => {
    const monto = numOrNull(fondo);
    if (monto === null || monto < 0) {
      setEstadoFondo('Escribe el fondo inicial.');
      return;
    }
    try {
      const d = await pedir('/api/pos/fondos', 'POST', { fondo: { fecha, monto, responsable } });
      setFondos(d.fondos);
      setEstadoFondo(null);
    } catch (e) {
      setEstadoFondo(e instanceof Error ? e.message : 'No se pudo guardar.');
    }
  };

  // Las propinas que se van capturando en el día se guardan en esta caja
  // (por fecha), para no perderlas si se recarga la página.
  const propinasKey = `dominica_propinas_${fecha}`;
  useEffect(() => {
    try {
      const g = JSON.parse(localStorage.getItem(propinasKey) || '{}');
      setPropinasEf(typeof g.ef === 'string' ? g.ef : '');
      setTermPropinas(typeof g.term === 'string' ? g.term : '');
    } catch {
      /* nada guardado */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propinasKey]);
  // Se guarda solo cuando alguien cambia el monto (no al abrir la pantalla).
  const guardarPropinas = (ef: string, term: string) => {
    if (ef === '' && term === '') localStorage.removeItem(propinasKey);
    else localStorage.setItem(propinasKey, JSON.stringify({ ef, term }));
  };
  const cambiarPropinasEf = (v: string) => {
    setPropinasEf(v);
    guardarPropinas(v, termPropinas);
  };
  const cambiarTermPropinas = (v: string) => {
    setTermPropinas(v);
    guardarPropinas(propinasEf, v);
  };

  const sistema = useMemo(() => calcularSistema(orders, fecha), [orders, fecha]);
  const plataformasDia = useMemo(() => {
    const os = orders.filter(
      (o) =>
        o.paymentMethod === 'plataforma' &&
        o.status !== 'cancelled' &&
        o.paymentStatus === 'paid' &&
        fechaLocal(new Date(o.createdAt)) === fecha
    );
    return { tickets: os.length, total: os.reduce((a, o) => a + (o.subtotal || 0), 0) };
  }, [orders, fecha]);
  const propinasDia = useMemo(() => listarPropinas(orders, fecha), [orders, fecha]);
  const gastosDia = useMemo(() => gastos.filter((g) => g.fecha === fecha), [gastos, fecha]);
  const totalGastos = gastosDia.reduce((a, g) => a + g.monto, 0);

  const efectivoContado: number | null = usarBilletes
    ? DENOMINACIONES.reduce((acc, d) => acc + d * num(billetes[d] || ''), 0) + num(monedas)
    : numOrNull(efectivo);
  const fondoN = num(fondo);
  const esperadoCaja = fondoN + sistema.ventasEfectivo - totalGastos;
  const propinasEfN = numOrNull(propinasEf);
  const termVentasN = numOrNull(termVentas);
  const termPropinasN = numOrNull(termPropinas);
  const propinasTotalesContadas = (propinasEfN ?? 0) + (termPropinasN ?? 0);

  // Comisión de Mercado Pago sobre lo cobrado con tarjeta (voucher si se capturó, si no lo del sistema).
  const comisionPct =
    modoComision === 'promo'
      ? TASA_PROMO
      : modoComision === 'normal'
        ? TASA_NORMAL
        : modoComision === 'otra'
          ? Math.min(20, num(comisionOtra))
          : tasaPorFecha(fecha);
  const baseVentasTarjeta = termVentasN ?? sistema.ventasTarjeta;
  const basePropinasTarjeta = termPropinasN ?? sistema.propinasTarjeta;
  const comisionVentas = Math.round(baseVentasTarjeta * comisionPct) / 100;
  const comisionPropinas = Math.round(basePropinasTarjeta * comisionPct) / 100;
  const comision = comisionVentas + comisionPropinas;
  const depositoMP = baseVentasTarjeta + basePropinasTarjeta - comision;
  const ventasNetas = sistema.totalVentas - comisionVentas - totalGastos;
  const propinasNetas = sistema.totalPropinas - comisionPropinas;


  const agregarGasto = async () => {
    setEstadoGasto(null);
    const monto = num(gastoMonto);
    if (!gastoConcepto.trim() || monto <= 0) {
      setEstadoGasto('Escribe el concepto y el monto.');
      return;
    }
    try {
      const data = await pedir('/api/pos/gastos', 'POST', {
        gasto: {
          id: `gasto-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          fecha,
          concepto: gastoConcepto.trim(),
          monto,
          responsable: responsable.trim()
        }
      });
      setGastos(data.gastos);
      setGastoConcepto('');
      setGastoMonto('');
    } catch (e) {
      setEstadoGasto(e instanceof Error ? e.message : 'No se pudo guardar.');
    }
  };

  const borrarGasto = async (id: string) => {
    if (!window.confirm('¿Borrar este gasto?')) return;
    try {
      const data = await pedir(`/api/pos/gastos/${encodeURIComponent(id)}`, 'DELETE');
      setGastos(data.gastos);
    } catch (e) {
      setEstadoGasto(e instanceof Error ? e.message : 'No se pudo borrar.');
    }
  };

  const guardar = async () => {
    setGuardando(true);
    setEstado(null);
    try {
      const data = await pedir('/api/pos/cortes', 'POST', {
        corte: {
          id: `corte-${Date.now()}`,
          fecha,
          responsable: responsable.trim(),
          fondo: fondoN,
          efectivoContado: efectivoContado ?? 0,
          propinasEfectivo: propinasEfN ?? 0,
          terminalVentas: termVentasN,
          terminalPropinas: termPropinasN,
          gastos: gastosDia.map((g) => ({ concepto: g.concepto, monto: g.monto })),
          totalGastos,
          notas: notas.trim(),
          sistema,
          comisionPct,
          comision
        }
      });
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
    try {
      const data = await pedir(`/api/pos/cortes/${encodeURIComponent(id)}`, 'DELETE');
      setCortes(data.cortes);
    } catch (e) {
      setEstado(e instanceof Error ? e.message : 'No se pudo borrar.');
    }
  };

  const input =
    'w-full border border-stone-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#1400B9]/40';
  const label = 'text-[10px] font-bold text-stone-500 uppercase block mb-1';
  const card = 'bg-white rounded-3xl border border-stone-200 p-5 space-y-3';

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-stone-900 font-serif">Corte de caja</h2>
          <p className="text-xs text-stone-500">
            Captura lo que cuentas en caja y en la terminal, y los gastos del día, y compáralo con el punto de venta.
          </p>
        </div>
        <div>
          <label className={label}>Día del corte</label>
          <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className={input} />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {/* Lo que dice el sistema */}
        <div className={card}>
          <h3 className="font-bold text-sm text-stone-900">Según el punto de venta</h3>
          <p className="text-[11px] text-stone-500">{sistema.tickets} tickets cobrados ese día</p>
          {plataformasDia.tickets > 0 && (
            <p className="text-[11px] text-orange-800 bg-orange-50 rounded-lg px-2 py-1">
              🛵 Plataformas: {plataformasDia.tickets} pedidos por {money(plataformasDia.total)} (los cobra la app; no
              entran a caja ni a la terminal).
            </p>
          )}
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

        {/* Gastos de caja */}
        <div className={card}>
          <h3 className="font-bold text-sm text-stone-900">Gastos pagados con dinero de caja</h3>
          <p className="text-[11px] text-stone-500">
            Compras o pagos del día con efectivo de la caja. Se descuentan del efectivo que debería haber.
          </p>
          <div className="grid grid-cols-[1fr_7rem_auto] gap-2">
            <input
              value={gastoConcepto}
              onChange={(e) => setGastoConcepto(e.target.value)}
              className={input + ' font-sans'}
              placeholder="Concepto (ej. hielo, gas, leche)"
            />
            <input
              inputMode="decimal"
              value={gastoMonto}
              onChange={(e) => setGastoMonto(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && agregarGasto()}
              className={input}
              placeholder="$0.00"
            />
            <button
              type="button"
              onClick={agregarGasto}
              className="px-3 rounded-xl bg-[#1400B9] text-white text-xs font-bold"
            >
              Agregar
            </button>
          </div>
          {estadoGasto && <p className="text-xs text-rose-700">{estadoGasto}</p>}
          {gastosDia.length === 0 ? (
            <p className="text-xs text-stone-400">Sin gastos este día.</p>
          ) : (
            <table className="w-full text-xs">
              <tbody>
                {gastosDia.map((g) => (
                  <tr key={g.id} className="border-t border-stone-100">
                    <td className="py-1.5">{g.concepto}</td>
                    <td className="text-stone-400 text-[10px]">{g.responsable}</td>
                    <td className="text-right font-mono">{money(g.monto)}</td>
                    <td className="text-right w-6">
                      <button type="button" onClick={() => borrarGasto(g.id)} className="text-stone-400 hover:text-rose-600" title="Borrar gasto">
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
                <tr className="border-t-2 border-stone-300 font-bold">
                  <td className="py-1.5">Total gastos</td>
                  <td />
                  <td className="text-right font-mono">{money(totalGastos)}</td>
                  <td />
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {/* Conteo de efectivo */}
        <div className={card}>
          <h3 className="font-bold text-sm text-stone-900">💵 Conteo de efectivo</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={label}>Quién hace el corte</label>
              <input value={responsable} onChange={(e) => setResponsable(e.target.value)} className={input + ' font-sans'} placeholder="Nombre" />
            </div>
            <div>
              <label className={label}>Fondo inicial de caja</label>
              <div className="flex gap-2">
                <input
                  inputMode="decimal"
                  value={fondo}
                  onChange={(e) => {
                    setFondo(e.target.value);
                    setEstadoFondo(null);
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && guardarFondo()}
                  className={input + ' min-w-0'}
                  placeholder="0.00"
                />
                <button
                  type="button"
                  onClick={guardarFondo}
                  disabled={fondoGuardado !== null && numOrNull(fondo) === fondoGuardado.monto}
                  className="shrink-0 px-3 rounded-xl bg-[#1400B9] text-white text-xs font-bold disabled:bg-emerald-600 disabled:opacity-100"
                >
                  {fondoGuardado !== null && numOrNull(fondo) === fondoGuardado.monto ? '✓ Guardado' : 'Guardar'}
                </button>
              </div>
              {estadoFondo ? (
                <p className="text-[11px] text-rose-700 mt-1">{estadoFondo}</p>
              ) : fondoGuardado ? (
                <p className="text-[11px] text-stone-500 mt-1">
                  Guardado a las{' '}
                  {new Date(fondoGuardado.guardadoEn).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                  {fondoGuardado.responsable ? ` por ${fondoGuardado.responsable}` : ''}
                  {numOrNull(fondo) !== fondoGuardado.monto ? ` (${money(fondoGuardado.monto)}). Toca Guardar para cambiarlo.` : '.'}
                </p>
              ) : (
                <p className="text-[11px] text-stone-500 mt-1">Guárdalo al abrir la caja; se queda para el corte del día.</p>
              )}
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className={label + ' mb-0'}>Efectivo en caja (sin propinas)</label>
              <button type="button" onClick={() => setUsarBilletes(!usarBilletes)} className="text-[10px] font-bold text-[#1400B9] underline">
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
                <div className="col-span-4 text-xs font-bold text-right">Total contado: {money(efectivoContado ?? 0)}</div>
              </div>
            ) : (
              <input inputMode="decimal" value={efectivo} onChange={(e) => setEfectivo(e.target.value)} className={input} placeholder="0.00" />
            )}
          </div>
          <div>
            <label className={label}>Propinas en efectivo</label>
            <input inputMode="decimal" value={propinasEf} onChange={(e) => cambiarPropinasEf(e.target.value)} className={input} placeholder="0.00" />
            <AcumuladoPropinas lista={propinasDia.filter((x) => x.grupo === 'efectivo')} valor={propinasEf} onCambiar={cambiarPropinasEf} />
          </div>
        </div>

        {/* Corte de terminal */}
        <div className={card}>
          <h3 className="font-bold text-sm text-stone-900">💳 Corte de terminal</h3>
          <p className="text-[11px] text-stone-500">Escribe lo que dice el cierre (voucher) de la terminal.</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={label}>Ventas en terminal</label>
              <input inputMode="decimal" value={termVentas} onChange={(e) => setTermVentas(e.target.value)} className={input} placeholder="0.00" />
            </div>
            <div>
              <label className={label}>Propinas en terminal</label>
              <input inputMode="decimal" value={termPropinas} onChange={(e) => cambiarTermPropinas(e.target.value)} className={input} placeholder="0.00" />
              <AcumuladoPropinas lista={propinasDia.filter((x) => x.grupo === 'tarjeta')} valor={termPropinas} onCambiar={cambiarTermPropinas} />
            </div>
          </div>
          <div className="text-xs text-stone-600">
            Total voucher: <b className="font-mono">{money((termVentasN ?? 0) + (termPropinasN ?? 0))}</b>
          </div>
          <div className="space-y-1.5 text-xs">
            <label className={label + ' mb-0'}>Comisión Mercado Pago</label>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ['auto', `Automática (${tasaPorFecha(fecha)} %)`],
                  ['promo', `${TASA_PROMO} % promo`],
                  ['normal', `${TASA_NORMAL} %`],
                  ['otra', 'Otra']
                ] as [ModoComision, string][]
              ).map(([m, txt]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModoComision(m)}
                  className={`px-2 py-1 rounded-lg border text-[11px] font-bold ${
                    modoComision === m
                      ? 'bg-[#1400B9] text-white border-[#1400B9]'
                      : 'border-stone-300 text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  {txt}
                </button>
              ))}
              {modoComision === 'otra' && (
                <>
                  <input
                    inputMode="decimal"
                    value={comisionOtra}
                    onChange={(e) => setComisionOtra(e.target.value)}
                    className="w-16 border border-stone-300 rounded-lg px-2 py-1 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#1400B9]/40"
                    placeholder="0.00"
                  />
                  <span>%</span>
                </>
              )}
            </div>
            {modoComision === 'auto' && (
              <p className="text-[10px] text-stone-500">
                Hasta el 20 feb 2027 se usa la tasa de promoción de {TASA_PROMO} %; después, {TASA_NORMAL} %.
              </p>
            )}
            <div>
              Comisión ({comisionPct} %): <b className="font-mono text-rose-700">{money(-comision)}</b> · deposita{' '}
              <b className="font-mono">{money(depositoMP)}</b>
            </div>
          </div>
          <div>
            <label className={label}>Notas</label>
            <input value={notas} onChange={(e) => setNotas(e.target.value)} className={input + ' font-sans'} placeholder="Algo que aclarar del corte" />
          </div>
        </div>
      </div>

      {/* Comparación */}
      <div className={card}>
        <h3 className="font-bold text-sm text-stone-900">Comparación</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <Tarjeta
            titulo="💵 Efectivo en caja"
            esperadoLabel="Debería haber"
            esperado={esperadoCaja}
            detalle={`fondo ${money(fondoN)} + ventas en efectivo ${money(sistema.ventasEfectivo)} − gastos ${money(totalGastos)}`}
            contadoLabel="Contaste"
            contado={efectivoContado}
          />
          <Tarjeta
            titulo="🙌 Propinas en efectivo"
            esperadoLabel="Según el sistema"
            esperado={sistema.propinasEfectivo}
            detalle="propinas de cobros en efectivo"
            contadoLabel="Tienes"
            contado={propinasEfN}
          />
          <Tarjeta
            titulo="💳 Ventas en terminal"
            esperadoLabel="Según el sistema"
            esperado={sistema.ventasTarjeta}
            detalle="cobros con tarjeta, sin propina"
            contadoLabel="Voucher"
            contado={termVentasN}
          />
          <Tarjeta
            titulo="💳 Propinas en terminal"
            esperadoLabel="Según el sistema"
            esperado={sistema.propinasTarjeta}
            detalle="propinas de cobros con tarjeta"
            contadoLabel="Voucher"
            contado={termPropinasN}
          />
        </div>
        <div className="text-xs bg-emerald-50 border border-emerald-200 rounded-xl p-2.5">
          Propinas totales del día: <b className="font-mono">{money(propinasTotalesContadas)}</b> contadas (efectivo +
          terminal) · sistema <b className="font-mono">{money(sistema.propinasEfectivo + sistema.propinasTarjeta)}</b>
          {sistema.propinasOtros > 0 && <> · además {money(sistema.propinasOtros)} por transferencia/QR</>}
        </div>
        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-2xl border border-stone-200 p-3 space-y-1">
            <div className="font-bold">Ventas netas del día</div>
            <div className="flex justify-between"><span>Ventas totales</span><span className="font-mono">{money(sistema.totalVentas)}</span></div>
            <div className="flex justify-between text-rose-700">
              <span>− Comisión Mercado Pago ({comisionPct}% de {money(baseVentasTarjeta)})</span>
              <span className="font-mono">{money(-comisionVentas)}</span>
            </div>
            <div className="flex justify-between text-rose-700"><span>− Gastos de caja</span><span className="font-mono">{money(-totalGastos)}</span></div>
            <div className="flex justify-between font-bold border-t border-stone-200 pt-1">
              <span>= Ventas netas</span><span className="font-mono">{money(ventasNetas)}</span>
            </div>
          </div>
          <div className="rounded-2xl border border-stone-200 p-3 space-y-1">
            <div className="font-bold">Propinas netas del día</div>
            <div className="flex justify-between"><span>Propinas totales</span><span className="font-mono">{money(sistema.totalPropinas)}</span></div>
            <div className="flex justify-between text-rose-700">
              <span>− Comisión Mercado Pago ({comisionPct}% de {money(basePropinasTarjeta)})</span>
              <span className="font-mono">{money(-comisionPropinas)}</span>
            </div>
            <div className="flex justify-between font-bold border-t border-stone-200 pt-1">
              <span>= Propinas netas</span><span className="font-mono">{money(propinasNetas)}</span>
            </div>
            <div className="text-[10px] text-stone-500">Total neto (ventas + propinas): {money(ventasNetas + propinasNetas)}</div>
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
      <div className={card}>
        <h3 className="font-bold text-sm text-stone-900">Cortes guardados</h3>
        {cortes.length === 0 ? (
          <p className="text-xs text-stone-500">Todavía no hay cortes guardados.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-stone-500 text-left">
                  <th className="py-1">Día</th>
                  <th className="py-1">Quién</th>
                  <th className="py-1 text-right">Gastos</th>
                  <th className="py-1 text-right pl-3">Comisión MP</th>
                  <th className="py-1 text-right pl-3">Efectivo</th>
                  <th className="py-1 text-right pl-3">Propinas ef.</th>
                  <th className="py-1 text-right pl-3">Terminal ventas</th>
                  <th className="py-1 text-right pl-3">Terminal propinas</th>
                  <th className="py-1 text-right pl-3">Total propinas</th>
                  <th className="py-1 pl-4">Notas</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {cortes.map((c) => {
                  const gastosC = c.totalGastos ?? 0;
                  const propEf = c.propinasEfectivo ?? c.propinasContadas ?? 0;
                  const propEsperada = c.propinasEfectivo !== undefined ? c.sistema.propinasEfectivo : c.sistema.totalPropinas;
                  return (
                    <tr key={c.id} className="border-t border-stone-100 align-top">
                      <td className="py-1.5 font-mono">{c.fecha}</td>
                      <td>{c.responsable || '—'}</td>
                      <td className="text-right font-mono" title={(c.gastos ?? []).map((g) => `${g.concepto}: ${money(g.monto)}`).join('\n')}>
                        {money(gastosC)}
                      </td>
                      <td className="text-right font-mono pl-3">{c.comision !== undefined ? money(c.comision) : '—'}</td>
                      <td className="text-right pl-3">
                        <Diferencia contado={c.efectivoContado} esperado={c.fondo + c.sistema.ventasEfectivo - gastosC} />
                      </td>
                      <td className="text-right pl-3">
                        <div className="font-mono">{money(propEf)}</div>
                        <div className="text-[10px]">
                          <Diferencia contado={propEf} esperado={propEsperada} />
                        </div>
                      </td>
                      <td className="text-right pl-3">
                        <Diferencia contado={c.terminalVentas ?? null} esperado={c.sistema.ventasTarjeta} />
                      </td>
                      <td className="text-right pl-3">
                        {c.terminalPropinas != null && <div className="font-mono">{money(c.terminalPropinas)}</div>}
                        <div className="text-[10px]">
                          <Diferencia contado={c.terminalPropinas ?? null} esperado={c.sistema.propinasTarjeta} />
                        </div>
                      </td>
                      <td className="text-right pl-3 font-mono font-bold">
                        {money(propEf + (c.terminalPropinas ?? c.sistema.propinasTarjeta) + (c.sistema.propinasOtros || 0))}
                      </td>
                      <td className="text-stone-500 pl-4">
                        {c.notas}
                        {(c.gastos ?? []).length > 0 && (
                          <div className="text-[10px] text-stone-400">
                            Gastos: {(c.gastos ?? []).map((g) => `${g.concepto} ${money(g.monto)}`).join(', ')}
                          </div>
                        )}
                      </td>
                      <td className="text-right">
                        <button type="button" onClick={() => borrar(c.id)} className="text-stone-400 hover:text-rose-600" title="Borrar corte">
                          ✕
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
