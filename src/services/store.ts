import { useState, useEffect, useCallback } from 'react';
import {
  Order,
  OrderStatus,
  Product,
  InventoryItem,
  OrderItem,
  PaymentMethod,
  LuckyReward,
  RecipeItem,
  Plataforma
} from '../types';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_INVENTORY,
  INITIAL_RECIPES
} from '../data/initialData';
import { calculateDishCostSummary } from '../utils/costingCalculator';
import { aplicarRecetario } from '../utils/importRecetario';
import type { Recetario } from '../recetario/recetarioDominica';
import type { CambiosVenta } from '../components/HistorialVentas';

const STORAGE_KEYS = {
  ORDERS: 'domenica_real_orders_v3',
  PRODUCTS: 'domenica_real_products_v4',
  INVENTORY: 'domenica_real_inventory_v3',
  ACTIVE_CLIENT_ORDER_ID: 'domenica_active_order_id_v3',
  TICKET_COUNTER: 'domenica_ticket_counter_v3',
  LUCKY_TARGET_IN_CYCLE: 'domenica_lucky_target_in_cycle_v3',
  CLEAN_INITIALIZED: 'domenica_clean_slate_initialized_v3'
};

// Check if old mock data needs to be cleared for fresh real start
function ensureCleanSlate() {
  try {
    if (typeof window === 'undefined') return;
    if (!localStorage.getItem(STORAGE_KEYS.CLEAN_INITIALIZED)) {
      // Clear legacy sample keys
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith('domenica_')) {
          localStorage.removeItem(key);
        }
      });
      localStorage.setItem(STORAGE_KEYS.CLEAN_INITIALIZED, 'true');
    }
  } catch (err) {
    console.warn('Clean slate initialization notice:', err);
  }
}

ensureCleanSlate();

/**
 * Calculates whether this ticket wins the random 50-ticket lottery reward
 * Every batch of 50 tickets (1-50, 51-100, etc.) randomly awards a 10%, 15% or 20% discount coupon
 */
export function generateLuckyRewardIfWinner(forceWin = false): LuckyReward | undefined {
  try {
    let count = parseInt(localStorage.getItem(STORAGE_KEYS.TICKET_COUNTER) || '0', 10);
    count += 1;
    localStorage.setItem(STORAGE_KEYS.TICKET_COUNTER, count.toString());

    // Position in cycle of 50 (1 to 50)
    const positionInCycle = ((count - 1) % 50) + 1;

    // Retrieve or establish random target ticket in current 50 cycle
    let target = parseInt(localStorage.getItem(STORAGE_KEYS.LUCKY_TARGET_IN_CYCLE) || '0', 10);
    if (!target || target < 1 || target > 50) {
      target = Math.floor(Math.random() * 50) + 1;
      localStorage.setItem(STORAGE_KEYS.LUCKY_TARGET_IN_CYCLE, target.toString());
    }

    const isWinner = forceWin || positionInCycle === target;

    if (isWinner) {
      // Pick random discount percentage: 10, 15, or 20
      const discountOptions: Array<10 | 15 | 20> = [10, 15, 20];
      const discountPercentage = discountOptions[Math.floor(Math.random() * discountOptions.length)];
      const randomCode = Math.floor(1000 + Math.random() * 9000);
      const couponCode = `DOMINICA-LUCKY-${discountPercentage}-${randomCode}`;

      // Reset random target for next 50-ticket cycle
      const nextTarget = Math.floor(Math.random() * 50) + 1;
      localStorage.setItem(STORAGE_KEYS.LUCKY_TARGET_IN_CYCLE, nextTarget.toString());

      const expDate = new Date();
      expDate.setDate(expDate.getDate() + 30);

      return {
        isWinner: true,
        ticketMilestone: positionInCycle,
        discountPercentage,
        couponCode,
        expiresAt: expDate.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
      };
    }
  } catch (err) {
    console.warn('Lucky reward error:', err);
  }
  return undefined;
}

const broadcastChannel = typeof window !== 'undefined' && 'BroadcastChannel' in window
  ? new BroadcastChannel('domenica_brunch_channel')
  : null;

// Initial sample orders so KDS & Turnero start with active orders
const SAMPLE_INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-101',
    orderNumber: 101,
    tableNumber: 'Mesa 4',
    tipo_servicio: 'comedor',
    customerName: 'Valeria M.',
    status: 'in_preparation',
    paymentMethod: 'digital_card',
    paymentStatus: 'paid',
    subtotal: 280.00,
    tax: 0.00,
    total: 280.00,
    luckyReward: {
      isWinner: true,
      ticketMilestone: 50,
      discountPercentage: 15,
      couponCode: 'DOMINICA-LUCKY-15-7842',
      expiresAt: '20 Sep 2026'
    },
    createdAt: new Date(Date.now() - 6 * 60 * 1000).toISOString(), // 6 mins ago
    updatedAt: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
    items: [
      {
        id: 'item-101-1',
        productId: 'p-josefa-ortiz',
        productName: 'Josefa Ortiz de Domínguez (Chilaquiles Verdes)',
        unitPrice: 145.00,
        quantity: 1,
        station: 'kitchen',
        area_destino: 'cocina',
        selectedOptions: [
          { groupId: 'og-proteina', groupName: 'Elige tu Proteína', optionId: 'opt-pollo', optionName: 'Pechuga de Pollo Deshebrada (120g)', priceExtra: 0 }
        ],
        notes: 'Salsa bien caliente y sin cebolla, por favor.'
      },
      {
        id: 'item-101-2',
        productId: 'p-rosario-castellanos',
        productName: 'Rosario Castellanos (Toast Aguacate & Huevo Poché)',
        unitPrice: 135.00,
        quantity: 1,
        station: 'kitchen',
        area_destino: 'cocina',
        selectedOptions: [
          { groupId: 'og-huevo-poche', groupName: 'Término del Pochado', optionId: 'opt-tierno', optionName: 'Poché Tierno (Yema cremosa)', priceExtra: 0 }
        ]
      }
    ]
  },
  {
    id: 'ord-102',
    orderNumber: 102,
    tableNumber: 'Mesa 2',
    tipo_servicio: 'comedor',
    customerName: 'Santiago G.',
    status: 'in_preparation',
    paymentMethod: 'pos_card',
    paymentStatus: 'paid',
    subtotal: 225.00,
    tax: 0.00,
    total: 225.00,
    createdAt: new Date(Date.now() - 11 * 60 * 1000).toISOString(), // 11 mins ago (Yellow warning)
    updatedAt: new Date(Date.now() - 11 * 60 * 1000).toISOString(),
    items: [
      {
        id: 'item-102-1',
        productId: 'p-frida-kahlo',
        productName: 'Frida Kahlo (Sandwich Serrano & Manchego)',
        unitPrice: 165.00,
        quantity: 1,
        station: 'kitchen',
        area_destino: 'cocina',
        selectedOptions: [],
        notes: 'Pan bien dorado en la plancha.'
      },
      {
        id: 'item-102-2',
        productId: 'p-cappuccino',
        productName: 'Cappuccino de Especialidad',
        unitPrice: 60.00,
        quantity: 1,
        station: 'bar',
        area_destino: 'barra',
        selectedOptions: []
      }
    ]
  },
  {
    id: 'ord-103',
    orderNumber: 103,
    tableNumber: 'Para Llevar',
    tipo_servicio: 'para_llevar',
    customerName: 'Ana Paula',
    status: 'ready',
    paymentMethod: 'cash',
    paymentStatus: 'paid',
    subtotal: 160.00,
    tax: 0.00,
    total: 160.00,
    createdAt: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    readyAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    items: [
      {
        id: 'item-103-1',
        productId: 'p-carlota-belgica',
        productName: 'Carlota de Bélgica (Baguette Serrano & Manchego)',
        unitPrice: 160.00,
        quantity: 1,
        station: 'kitchen',
        area_destino: 'cocina',
        selectedOptions: []
      }
    ]
  }
];

export function useDomenicaStore() {
  // Navigation mode
  const [activeTab, setActiveTab] = useState<'client' | 'pos' | 'kds' | 'patio' | 'inventory' | 'reports' | 'ventas' | 'propinas' | 'corte' | 'promos' | 'timeclock' | 'tribute'>('client');

  // Orders State (Empty for real production orders)
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Active Client Order ID
  const [activeClientOrderId, setActiveClientOrderId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.ACTIVE_CLIENT_ORDER_ID) || null;
    } catch {
      return null;
    }
  });

  // Products State (Clean slate for real menu)
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Persist Products
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    } catch (e) {
      console.warn('LocalStorage products save error:', e);
    }
  }, [products]);

  // Inventory State (Clean slate for real raw materials)
  const [inventory, setInventory] = useState<InventoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.INVENTORY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Persist Orders
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch (e) {
      console.warn('LocalStorage save error:', e);
    }
  }, [orders]);

  // Persist Active Client Order ID
  useEffect(() => {
    try {
      if (activeClientOrderId) {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_CLIENT_ORDER_ID, activeClientOrderId);
      } else {
        localStorage.removeItem(STORAGE_KEYS.ACTIVE_CLIENT_ORDER_ID);
      }
    } catch (e) {
      console.warn('LocalStorage active order save error:', e);
    }
  }, [activeClientOrderId]);

  // Persist Inventory
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(inventory));
    } catch (e) {
      console.warn('LocalStorage inventory save error:', e);
    }
  }, [inventory]);

  // Deduct Inventory automatically on order placement
  const deductInventoryForOrder = useCallback((orderItems: OrderItem[]) => {
    setInventory((prevInv) => {
      const updatedInv = [...prevInv];
      orderItems.forEach((item) => {
        if (item.ajuste) return;
        // Find BOM recipes for this product
        const boms = INITIAL_RECIPES.filter((r) => r.productId === item.productId);
        boms.forEach((bom) => {
          const invIdx = updatedInv.findIndex((i) => i.id === bom.inventoryItemId);
          if (invIdx !== -1) {
            const current = updatedInv[invIdx];
            const required = bom.quantityRequired * item.quantity;
            updatedInv[invIdx] = {
              ...current,
              currentStock: Math.max(0, Number((current.currentStock - required).toFixed(3)))
            };
          }
        });
      });
      return updatedInv;
    });
  }, []);

  // Sync across tabs via BroadcastChannel
  useEffect(() => {
    if (!broadcastChannel) return;

    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'SYNC_ORDERS') {
        setOrders(event.data.orders);
      }
    };

    broadcastChannel.addEventListener('message', handleMessage);
    return () => {
      broadcastChannel.removeEventListener('message', handleMessage);
    };
  }, []);

  const broadcastSync = (newOrders: Order[]) => {
    if (broadcastChannel) {
      broadcastChannel.postMessage({ type: 'SYNC_ORDERS', orders: newOrders });
    }
  };

  // Add new Order (Client or POS)
  const createOrder = useCallback(
    (
      tableNumber: string,
      items: OrderItem[],
      paymentMethod: PaymentMethod,
      customerName?: string,
      tipPercentage: number = 0,
      tipAmount: number = 0,
      splitBill?: any,
      opciones?: { pendiente?: boolean; cuentaId?: string; cuentaNombre?: string; plataforma?: Plataforma }
    ): Order => {
      const nextNum = orders.length > 0 ? Math.max(...orders.map((o) => o.orderNumber)) + 1 : 101;
      const subtotal = items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
      const finalTotal = subtotal + tipAmount;

      const luckyReward = generateLuckyRewardIfWinner();

      const newOrder: Order = {
        id: `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        orderNumber: nextNum,
        tableNumber: tableNumber || 'Mesa 1',
        customerName: customerName || 'Comensal',
        status: 'in_preparation',
        items,
        subtotal,
        tipPercentage,
        tipAmount,
        tax: 0,
        total: finalTotal,
        splitBill,
        luckyReward,
        paymentMethod,
        paymentStatus: opciones?.pendiente ? 'pending' : 'paid',
        ...(opciones?.cuentaId ? { cuentaId: opciones.cuentaId, cuentaNombre: opciones.cuentaNombre } : {}),
        ...(opciones?.plataforma ? { plataforma: opciones.plataforma } : {}),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const updated = [newOrder, ...orders];
      setOrders(updated);
      setActiveClientOrderId(newOrder.id);
      deductInventoryForOrder(items);
      broadcastSync(updated);

      return newOrder;
    },
    [orders, deductInventoryForOrder]
  );

  // Cobrar una cuenta abierta: todas sus rondas pendientes quedan pagadas.
  // La propina se guarda en la ronda más reciente. Regresa la cuenta junta para el ticket.
  const cobrarCuenta = useCallback(
    (
      cuentaId: string,
      paymentMethod: PaymentMethod,
      tipPercentage: number,
      tipAmount: number,
      itemsPorRonda?: Record<string, OrderItem[]>
    ): Order | null => {
      const rondasOrig = orders
        .filter((o) => o.cuentaId === cuentaId && o.paymentStatus === 'pending' && o.status !== 'cancelled')
        .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
      if (rondasOrig.length === 0) return null;
      // Si al cobrar se aplicó un código de descuento, cada ronda trae sus platillos con precio nuevo.
      const rondas = rondasOrig.map((r) => {
        const items = itemsPorRonda?.[r.id];
        if (!items) return r;
        const subtotal = Math.round(items.reduce((a, i) => a + i.unitPrice * i.quantity, 0) * 100) / 100;
        return { ...r, items, subtotal };
      });
      const porId = new Map<string, Order>(rondas.map((r) => [r.id, r]));
      const ultima = rondas[rondas.length - 1].id;
      const now = new Date().toISOString();
      const ids = new Set(rondas.map((r) => r.id));
      const updated = orders.map((o) => {
        if (!ids.has(o.id)) return o;
        const tip = o.id === ultima ? tipAmount : 0;
        const r = porId.get(o.id)!;
        return {
          ...o,
          items: r.items,
          subtotal: r.subtotal,
          paymentMethod,
          paymentStatus: 'paid' as const,
          tipPercentage,
          tipAmount: tip,
          total: r.subtotal + tip,
          updatedAt: now
        };
      });
      setOrders(updated);
      broadcastSync(updated);
      const subtotal = rondas.reduce((a, r) => a + r.subtotal, 0);
      return {
        ...rondas[0],
        items: rondas.flatMap((r) => r.items),
        subtotal,
        tipPercentage,
        tipAmount,
        total: subtotal + tipAmount,
        paymentMethod,
        paymentStatus: 'paid',
        updatedAt: now
      };
    },
    [orders]
  );

  // Eliminar una cuenta abierta (por error): sus rondas pendientes quedan canceladas,
  // salen de cocina/barra y no cuentan como venta.
  const eliminarCuenta = useCallback((cuentaId: string, motivo?: string) => {
    setOrders((prev) => {
      const now = new Date().toISOString();
      const updated = prev.map((o) =>
        o.cuentaId === cuentaId && o.paymentStatus === 'pending' && o.status !== 'cancelled'
          ? { ...o, status: 'cancelled' as const, motivoCancelacion: motivo?.trim() || undefined, updatedAt: now }
          : o
      );
      broadcastSync(updated);
      return updated;
    });
  }, []);

  // Corregir una venta ya cobrada (precios, método de pago, propina) o cancelarla.
  const editarVenta = useCallback((orderId: string, c: CambiosVenta) => {
    setOrders((prev) => {
      const now = new Date().toISOString();
      const updated = prev.map((o) => {
        if (o.id !== orderId) return o;
        if (c.cancelar) return { ...o, status: 'cancelled' as const, motivoCancelacion: c.nota?.trim() || 'Cancelada desde historial', updatedAt: now };
        if (c.metodosPersonas && o.splitBill?.persons?.length) {
          const persons = o.splitBill.persons.map((p, k) => ({ ...p, paymentMethod: c.metodosPersonas![k] ?? p.paymentMethod }));
          return { ...o, splitBill: { ...o.splitBill, persons }, paymentMethod: persons[0].paymentMethod, updatedAt: now };
        }
        const items = c.items ?? o.items;
        const subtotal = Math.round(items.reduce((a, i) => a + i.unitPrice * i.quantity, 0) * 100) / 100;
        const tipAmount = c.tipAmount ?? o.tipAmount ?? 0;
        return {
          ...o,
          items,
          subtotal,
          tipAmount,
          tipPercentage: subtotal > 0 ? Math.round((tipAmount / subtotal) * 1000) / 10 : 0,
          total: Math.round((subtotal + tipAmount) * 100) / 100,
          paymentMethod: c.paymentMethod ?? o.paymentMethod,
          updatedAt: now
        };
      });
      broadcastSync(updated);
      return updated;
    });
  }, []);

  // Update order status (KDS or Admin)
  const updateOrderStatus = useCallback((orderId: string, newStatus: OrderStatus) => {
    setOrders((prev) => {
      const updated = prev.map((ord) => {
        if (ord.id === orderId) {
          const isReadyNow = newStatus === 'ready' && ord.status !== 'ready';
          if (isReadyNow) {
            if (broadcastChannel) {
              broadcastChannel.postMessage({ type: 'ORDER_READY', orderId });
            }
          }
          return {
            ...ord,
            status: newStatus,
            updatedAt: new Date().toISOString(),
            readyAt: newStatus === 'ready' ? new Date().toISOString() : ord.readyAt
          };
        }
        return ord;
      });
      broadcastSync(updated);
      return updated;
    });
  }, []);

  // Tachar / destachar un platillo en la pantalla de cocina (se sincroniza con la remota).
  const toggleOrderItem = useCallback((orderId: string, itemId: string, done: boolean) => {
    setOrders((prev) => {
      const updated = prev.map((ord) =>
        ord.id === orderId
          ? {
              ...ord,
              updatedAt: new Date().toISOString(),
              items: ord.items.map((i) => (i.id === itemId ? { ...i, isCompleted: done } : i))
            }
          : ord
      );
      broadcastSync(updated);
      return updated;
    });
  }, []);

  // Cambios hechos en la pantalla remota de cocina: se aplican si son más recientes.
  const applyRemoteOrders = useCallback((remote: Order[]) => {
    setOrders((prev) => {
      const byId = new Map(remote.map((o) => [o.id, o]));
      let changed = false;
      const next = prev.map((o) => {
        const r = byId.get(o.id);
        if (r && Date.parse(r.updatedAt) > Date.parse(o.updatedAt)) {
          const doneById = new Map(r.items.map((i) => [i.id, !!i.isCompleted]));
          const itemsChanged = o.items.some(
            (i) => doneById.has(i.id) && doneById.get(i.id) !== !!i.isCompleted
          );
          const areasChanged =
            (r.readyAreas ?? []).slice().sort().join() !== (o.readyAreas ?? []).slice().sort().join();
          const pagoChanged =
            r.paymentStatus !== o.paymentStatus || r.paymentMethod !== o.paymentMethod || (r.tipAmount ?? 0) !== (o.tipAmount ?? 0);
          // Venta corregida desde el historial en otra caja (precios, productos, cuenta dividida).
          const ventaEditada =
            (r.subtotal ?? 0) !== (o.subtotal ?? 0) ||
            r.items.length !== o.items.length ||
            JSON.stringify(r.splitBill?.persons?.map((x) => x.paymentMethod) ?? []) !==
              JSON.stringify(o.splitBill?.persons?.map((x) => x.paymentMethod) ?? []);
          if (r.status === o.status && !itemsChanged && !areasChanged && !pagoChanged && !ventaEditada) return o;
          changed = true;

          return {
            ...o,
            status: r.status,
            paymentStatus: r.paymentStatus ?? o.paymentStatus,
            paymentMethod: r.paymentMethod ?? o.paymentMethod,
            tipPercentage: r.tipPercentage ?? o.tipPercentage,
            tipAmount: r.tipAmount ?? o.tipAmount,
            total: r.total ?? o.total,
            updatedAt: r.updatedAt,
            readyAt: r.readyAt,
            readyAreas: r.readyAreas,
            ...(ventaEditada
              ? { subtotal: r.subtotal, splitBill: r.splitBill, motivoCancelacion: r.motivoCancelacion }
              : { motivoCancelacion: r.motivoCancelacion ?? o.motivoCancelacion }),
            items: ventaEditada ? r.items : o.items.map((i) => ({
              ...i,
              isCompleted: doneById.has(i.id) ? doneById.get(i.id) : i.isCompleted
            }))
          };
        }
        return o;
      });
      // Comandas hechas desde otras cajas: se agregan a ésta (las más nuevas primero).
      const localIds = new Set(prev.map((o) => o.id));
      const added = remote.filter((r) => !localIds.has(r.id));
      if (!changed && added.length === 0) return prev;
      const merged =
        added.length > 0
          ? [...next, ...added].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
          : next;
      broadcastSync(merged);
      return merged;
    });
  }, []);

  // Update Inventory item stock manually
  const updateStock = useCallback((inventoryId: string, newStock: number) => {
    setInventory((prev) =>
      prev.map((item) => (item.id === inventoryId ? { ...item, currentStock: Math.max(0, newStock) } : item))
    );
  }, []);

  // Update Inventory item details (e.g. price, package cost, yield, content)
  // and automatically recalculate costs on all affected products
  const updateInventoryItem = useCallback((id: string, updatedFields: Partial<InventoryItem>) => {
    setInventory((prevInv) => {
      const updatedInv = prevInv.map((item) => {
        if (item.id === id) {
          const merged = { ...item, ...updatedFields };
          // If package cost & content provided, update costPerUnit
          if (merged.packageCost && merged.packageContent && merged.packageContent > 0) {
            merged.costPerUnit = Number((merged.packageCost / merged.packageContent).toFixed(4));
          }
          if (merged.yieldPercent && merged.yieldPercent > 0) {
            merged.realCostPerUnit = Number((merged.costPerUnit / (merged.yieldPercent / 100)).toFixed(4));
          }
          return merged;
        }
        return item;
      });

      // Recalculate product costs that depend on this inventory item
      setProducts((prevProds) =>
        prevProds.map((prod) => {
          if (!prod.recipe || prod.recipe.length === 0) return prod;
          const usesItem = prod.recipe.some((r) => r.inventoryItemId === id);
          if (!usesItem) return prod;

          const summary = calculateDishCostSummary(
            prod.recipe,
            updatedInv,
            prod.price,
            prod.packagingCost || 3.50,
            prod.indirectCostPercent || 5.0
          );
          return {
            ...prod,
            cost: summary.foodCost
          };
        })
      );

      return updatedInv;
    });
  }, []);

  // Add new inventory item
  const addInventoryItem = useCallback((newItem: Omit<InventoryItem, 'id'> & { id?: string }) => {
    const item: InventoryItem = {
      ...newItem,
      id: newItem.id || `inv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      currentStock: newItem.currentStock !== undefined ? newItem.currentStock : 10,
      minStock: newItem.minStock !== undefined ? newItem.minStock : 2,
      costPerUnit: newItem.costPerUnit || (newItem.packageCost && newItem.packageContent ? newItem.packageCost / newItem.packageContent : 10),
      yieldPercent: newItem.yieldPercent || 100
    };
    if (item.yieldPercent && item.yieldPercent > 0) {
      item.realCostPerUnit = Number((item.costPerUnit / (item.yieldPercent / 100)).toFixed(4));
    }
    setInventory((prev) => [item, ...prev]);
    return item;
  }, []);

  // Delete inventory item
  const deleteInventoryItem = useCallback((id: string) => {
    setInventory((prev) => prev.filter((i) => i.id !== id));
  }, []);

  // Add a new product to menu
  const addProduct = useCallback((newProd: Omit<Product, 'id'> & { id?: string }) => {
    const prod: Product = {
      ...newProd,
      id: newProd.id || `prod-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      isActive: newProd.isActive !== undefined ? newProd.isActive : true,
      cost: newProd.cost || 30.0,
      packagingCost: newProd.packagingCost !== undefined ? newProd.packagingCost : 3.50,
      indirectCostPercent: newProd.indirectCostPercent !== undefined ? newProd.indirectCostPercent : 5.0,
      recipe: newProd.recipe || [],
      originalRecipe: newProd.originalRecipe || newProd.recipe || []
    };
    setProducts((prev) => [prod, ...prev]);
    return prod;
  }, []);

  // Update existing product
  const updateProduct = useCallback((id: string, updatedFields: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const merged = { ...p, ...updatedFields };
          // If recipe was updated, recalculate cost automatically
          if (updatedFields.recipe && updatedFields.recipe.length > 0) {
            const portions = merged.recipeYieldPortions || 1;
            const summary = calculateDishCostSummary(
              updatedFields.recipe,
              inventory,
              merged.price,
              merged.packagingCost || 3.50,
              merged.indirectCostPercent || 5.0,
              portions
            );
            merged.cost = summary.foodCost;
          }
          return merged;
        }
        return p;
      })
    );
  }, [inventory]);

  // Update Recipe (Active or Original) for a product with batch yield portions
  const updateRecipeForProduct = useCallback((
    productId: string,
    newRecipe: RecipeItem[],
    isOriginal: boolean = false,
    recipeYieldPortions?: number
  ) => {
    setProducts((prevProds) =>
      prevProds.map((prod) => {
        if (prod.id !== productId) return prod;

        if (isOriginal) {
          const portions = recipeYieldPortions ?? (prod.originalRecipeYieldPortions || 1);
          const summary = calculateDishCostSummary(
            newRecipe,
            inventory,
            prod.price,
            prod.packagingCost || 3.50,
            prod.indirectCostPercent || 5.0,
            portions
          );
          return {
            ...prod,
            originalRecipe: newRecipe,
            originalRecipeYieldPortions: portions,
            originalCost: summary.foodCost
          };
        } else {
          const portions = recipeYieldPortions ?? (prod.recipeYieldPortions || 1);
          const summary = calculateDishCostSummary(
            newRecipe,
            inventory,
            prod.price,
            prod.packagingCost || 3.50,
            prod.indirectCostPercent || 5.0,
            portions
          );
          return {
            ...prod,
            recipe: newRecipe,
            recipeYieldPortions: portions,
            cost: summary.foodCost
          };
        }
      })
    );
  }, [inventory]);

  // Delete product
  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  // Carga el recetario de Dominica (insumos, recetas, precios y bebidas nuevas)
  const importRecetario = useCallback((recetario?: Recetario) => {
    const result = aplicarRecetario(products, inventory, recetario);
    setInventory(result.inventory);
    setProducts(result.products);
    return result.resumen;
  }, [products, inventory]);

  // Completely clear all data to start from scratch with real data
  const clearAllData = useCallback(() => {
    setOrders([]);
    setInventory([]);
    setProducts([]);
    setActiveClientOrderId(null);
    localStorage.removeItem(STORAGE_KEYS.ORDERS);
    localStorage.removeItem(STORAGE_KEYS.INVENTORY);
    localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_CLIENT_ORDER_ID);
    localStorage.removeItem(STORAGE_KEYS.TICKET_COUNTER);
    if (broadcastChannel) {
      broadcastChannel.postMessage({ type: 'SYNC_ORDERS', orders: [] });
    }
    // También se vacían las comandas guardadas en el servidor (pantalla remota y otras cajas).
    fetch('/api/pos/orders/clear', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: '{}'
    }).catch(() => {
      /* sin conexión */
    });
  }, []);

  // Optional: Load sample templates for reference
  const loadSampleTemplates = useCallback(() => {
    setOrders([]);
    setProducts(INITIAL_PRODUCTS);
    setInventory(INITIAL_INVENTORY);
    setActiveClientOrderId(null);
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
    localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(INITIAL_INVENTORY));
  }, []);

  // Reset system clears everything for real production
  const resetSystem = useCallback(() => {
    clearAllData();
  }, [clearAllData]);

  const activeClientOrder = orders.find((o) => o.id === activeClientOrderId) || null;

  return {
    activeTab,
    setActiveTab,
    categories: INITIAL_CATEGORIES,
    products,
    inventory,
    orders,
    activeClientOrderId,
    setActiveClientOrderId,
    activeClientOrder,
    createOrder,
    cobrarCuenta,
    eliminarCuenta,
    editarVenta,
    updateOrderStatus,
    applyRemoteOrders,
    toggleOrderItem,
    updateStock,
    updateInventoryItem,
    addInventoryItem,
    deleteInventoryItem,
    addProduct,
    updateProduct,
    deleteProduct,
    updateRecipeForProduct,
    clearAllData,
    loadSampleTemplates,
    resetSystem,
    replaceProducts: setProducts,
    importRecetario
  };
}
