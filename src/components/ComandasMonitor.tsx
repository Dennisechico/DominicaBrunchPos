import React, { useCallback, useEffect, useRef, useState } from 'react';
import { KdsApp } from './KdsApp';
import type { Order, OrderStatus } from '../types';

// Pantalla remota de cocina: es la misma pantalla KDS de la caja (estaciones,
// "marcar lista"), pero abierta desde otro lugar con /comandas?k=CODIGO.
// Lo que se marque aquí se guarda en el servidor y llega a la caja.

const POLL_MS = 3000;

export const ComandasMonitor: React.FC<{ area?: 'cocina' | 'barra' }> = ({ area }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const pending = useRef(0); // cambios enviados que el servidor aún no confirma
  const token = new URLSearchParams(window.location.search).get('k') || '';

  useEffect(() => {
    let stop = false;
    const load = async () => {
      try {
        const res = await fetch(`/api/comandas?k=${encodeURIComponent(token)}${area ? `&area=${area}` : ''}`, { cache: 'no-store' });
        const data = await res.json().catch(() => ({}));
        if (stop || pending.current > 0) return;
        if (!res.ok) {
          setError(data?.error || 'No se pudo cargar.');
          return;
        }
        const list = (Array.isArray(data.orders) ? data.orders : []).map((o: any) => ({
          subtotal: 0,
          tax: 0,
          total: 0,
          paymentMethod: 'cash',
          paymentStatus: 'paid',
          updatedAt: o.createdAt,
          ...o,
          items: (o.items || []).map((i: any) => ({
            productId: i.id,
            unitPrice: 0,
            selectedOptions: [],
            ...i
          }))
        })) as Order[];
        setOrders(list);
        setLoaded(true);
        setError(null);
      } catch {
        if (!stop) setError('Sin conexión. Reintentando…');
      }
    };
    load();
    const t = setInterval(load, POLL_MS);
    return () => {
      stop = true;
      clearInterval(t);
    };
  }, [token, area]);

  const updateStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      // Se refleja al instante y se avisa al servidor.
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status, updatedAt: new Date().toISOString() } : o
        )
      );
      pending.current += 1;
      fetch(`/api/comandas/status?k=${encodeURIComponent(token)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status, area })
      })
        .catch(() => setError('No se pudo guardar el cambio. Reintenta.'))
        .finally(() => {
          pending.current -= 1;
        });
    },
    [token, area]
  );

  const toggleItem = useCallback(
    (orderId: string, itemId: string, done: boolean) => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                updatedAt: new Date().toISOString(),
                items: o.items.map((i) => (i.id === itemId ? { ...i, isCompleted: done } : i))
              }
            : o
        )
      );
      pending.current += 1;
      fetch(`/api/comandas/item?k=${encodeURIComponent(token)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, itemId, done })
      })
        .catch(() => setError('No se pudo guardar el cambio. Reintenta.'))
        .finally(() => {
          pending.current -= 1;
        });
    },
    [token]
  );

  if (!loaded && error) {
    return (
      <div className="min-h-screen bg-stone-950 text-white flex items-center justify-center p-8 text-center text-2xl">
        {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-950">
      {error && (
        <div className="bg-red-700 text-white text-center text-sm py-1">{error}</div>
      )}
      <KdsApp
        orders={orders}
        onUpdateOrderStatus={updateStatus}
        onToggleItem={toggleItem}
        area={area}
        sonido
        cargado={loaded}
      />
    </div>
  );
};
