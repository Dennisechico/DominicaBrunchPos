import React, { useEffect, useState } from 'react';

// Pantalla remota de comandas: solo lectura, a pantalla completa, sin menús.
// Se abre con /comandas?k=CODIGO y se actualiza sola cada pocos segundos.

interface KItem {
  id: string;
  productName: string;
  quantity: number;
  notes?: string;
  area_destino?: string;
  selectedOptions?: { groupName: string; optionName: string }[];
}
interface KOrder {
  id: string;
  orderNumber: number;
  tableNumber: string;
  tipo_servicio?: string;
  customerName?: string;
  status: string;
  createdAt: string;
  items: KItem[];
}

const POLL_MS = 3000;

const minutesSince = (iso: string) =>
  Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));

export const ComandasMonitor: React.FC = () => {
  const [orders, setOrders] = useState<KOrder[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [lastOk, setLastOk] = useState<number>(0);
  const [, setTick] = useState(0);

  useEffect(() => {
    const k = new URLSearchParams(window.location.search).get('k') || '';
    let stop = false;
    const load = async () => {
      try {
        const res = await fetch(`/api/comandas?k=${encodeURIComponent(k)}`, { cache: 'no-store' });
        const data = await res.json().catch(() => ({}));
        if (stop) return;
        if (!res.ok) {
          setError(data?.error || 'No se pudo cargar.');
          return;
        }
        setOrders(Array.isArray(data.orders) ? data.orders : []);
        setError(null);
        setLastOk(Date.now());
      } catch {
        if (!stop) setError('Sin conexión. Reintentando…');
      }
    };
    load();
    const poll = setInterval(load, POLL_MS);
    const clock = setInterval(() => setTick((t) => t + 1), 30000);
    return () => {
      stop = true;
      clearInterval(poll);
      clearInterval(clock);
    };
  }, []);

  const active = orders
    .filter((o) => o.status === 'pending' || o.status === 'in_preparation')
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const ready = orders
    .filter((o) => o.status === 'ready' || o.status === 'listo_cocina')
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const card = (o: KOrder, isReady: boolean) => {
    const mins = minutesSince(o.createdAt);
    const late = !isReady && mins >= 15;
    return (
      <div
        key={o.id}
        className={`rounded-2xl border-2 p-4 ${
          isReady
            ? 'bg-emerald-950 border-emerald-500'
            : late
              ? 'bg-red-950 border-red-500'
              : 'bg-stone-900 border-stone-700'
        }`}
      >
        <div className="flex items-baseline justify-between gap-3 mb-2">
          <span className="text-3xl font-black">#{o.orderNumber}</span>
          <span className="text-lg font-bold text-amber-300 truncate">
            {o.tipo_servicio === 'para_llevar' ? 'Para llevar' : o.tableNumber}
          </span>
          <span className={`text-lg font-bold ${late ? 'text-red-300' : 'text-stone-400'}`}>
            {mins} min
          </span>
        </div>
        {o.customerName && <div className="text-sm text-stone-400 mb-2">{o.customerName}</div>}
        <ul className="space-y-1">
          {o.items.map((i) => (
            <li key={i.id} className="text-xl leading-snug">
              <span className="font-black text-amber-300">{i.quantity}×</span> {i.productName}
              {i.selectedOptions && i.selectedOptions.length > 0 && (
                <div className="text-base text-stone-400">
                  {i.selectedOptions.map((s) => s.optionName).join(' · ')}
                </div>
              )}
              {i.notes && <div className="text-base text-yellow-300">📝 {i.notes}</div>}
            </li>
          ))}
        </ul>
      </div>
    );
  };

  if (error && lastOk === 0) {
    return (
      <div className="min-h-screen bg-stone-950 text-white flex items-center justify-center p-8 text-center text-2xl">
        {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-950 text-white p-4 font-sans">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-3xl font-black tracking-widest uppercase">Comandas</h1>
        <div className="flex items-center gap-3 text-sm">
          <span>{active.length} en preparación · {ready.length} listas</span>
          <span className={`w-3 h-3 rounded-full ${error ? 'bg-red-500' : 'bg-emerald-500 animate-pulse'}`} />
          {error && <span className="text-red-300">{error}</span>}
        </div>
      </div>

      {active.length === 0 && ready.length === 0 ? (
        <div className="text-center text-3xl text-stone-500 mt-32">Sin comandas pendientes</div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 lg:grid-cols-2 gap-4">
          {active.map((o) => card(o, false))}
          {ready.map((o) => card(o, true))}
        </div>
      )}
    </div>
  );
};
