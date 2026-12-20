import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ChefHat,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Bell,
  UtensilsCrossed,
  ShoppingBag,
  RotateCcw,
  Volume2,
  VolumeX,
  PlusCircle,
  Filter,
  Flame,
  CheckSquare,
  Square,
  Sparkles,
  Info,
  Timer
} from 'lucide-react';
import { Order, OrderStatus, OrderItem } from '../types';

/**
 * ============================================================================
 * MOCK DATA: Órdenes de prueba para Dominica Brunch KDS
 * Incluye:
 * 1. Órdenes con solo ítems de Cocina (area_destino === "cocina")
 * 2. Órdenes Mixtas (Cocina + Cafetería/Barra)
 * 3. Órdenes con solo ítems de Barra (ignora y filtra en pantalla de Cocina)
 * ============================================================================
 */
export const MOCK_KDS_ORDERS: Order[] = [
  {
    id: 'ord-kds-104',
    orderNumber: 104,
    tableNumber: 'Mesa 3',
    tipo_servicio: 'comedor',
    customerName: 'Mariana R.',
    status: 'in_preparation',
    paymentMethod: 'digital_card',
    paymentStatus: 'paid',
    subtotal: 280.0,
    tax: 0.0,
    total: 280.0,
    // Creada hace 18 minutos -> RANGO ROJO (> 15 min)
    createdAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    items: [
      {
        id: 'item-104-1',
        productId: 'p-josefa-ortiz',
        productName: 'Josefa Ortiz de Domínguez (Chilaquiles Verdes)',
        unitPrice: 145.0,
        quantity: 2,
        station: 'kitchen',
        area_destino: 'cocina',
        selectedOptions: [
          { groupId: 'og-proteina', groupName: 'Proteína', optionId: 'opt-pollo', optionName: 'Pechuga Deshebrada 120g', priceExtra: 0 }
        ],
        notes: '¡URGENTE! Sin cebolla morada y salsa extra caliente en salsera aparte.'
      },
      {
        id: 'item-104-2',
        productId: 'p-rosario-castellanos',
        productName: 'Rosario Castellanos (Toast Aguacate & Poché)',
        unitPrice: 135.0,
        quantity: 1,
        station: 'kitchen',
        area_destino: 'cocina',
        selectedOptions: [
          { groupId: 'og-huevo-poche', groupName: 'Término', optionId: 'opt-tierno', optionName: 'Huevo Poché Término Tierno', priceExtra: 0 }
        ],
        notes: 'Pizca de sal negra de Colima y hojuelas de chile seco.'
      }
    ]
  },
  {
    id: 'ord-kds-105',
    orderNumber: 105,
    tableNumber: 'Mesa 7',
    tipo_servicio: 'comedor',
    customerName: 'Carlos Benítez',
    status: 'in_preparation',
    paymentMethod: 'pos_card',
    paymentStatus: 'paid',
    subtotal: 415.0,
    tax: 0.0,
    total: 415.0,
    // Creada hace 11 minutos -> RANGO AMARILLO (8 - 15 min)
    // Orden MIXTA: Platillos de cocina + Bebidas de barra
    createdAt: new Date(Date.now() - 11 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 11 * 60 * 1000).toISOString(),
    items: [
      {
        id: 'item-105-1',
        productId: 'p-maria-izquierdo',
        productName: 'María Izquierdo (Hot Cakes Tradicionales)',
        unitPrice: 125.0,
        quantity: 2,
        station: 'kitchen',
        area_destino: 'cocina',
        selectedOptions: [],
        notes: 'Plátano bien fresco y mantequilla aparte.'
      },
      {
        id: 'item-105-2',
        productId: 'p-frida-kahlo',
        productName: 'Frida Kahlo (Sandwich Serrano & Manchego)',
        unitPrice: 165.0,
        quantity: 1,
        station: 'kitchen',
        area_destino: 'cocina',
        selectedOptions: [],
        notes: 'Pan de masa madre bien tostado.'
      },
      // ÍTEM DE BARRA -> IGNORADO EN COCINA
      {
        id: 'item-105-3',
        productId: 'p-consuelo-velazquez',
        productName: 'Consuelo Velázquez (Chai Tradicional con Avena)',
        unitPrice: 90.0,
        quantity: 2,
        station: 'bar',
        area_destino: 'barra',
        selectedOptions: [
          { groupId: 'og-leche-chai', groupName: 'Leche', optionId: 'opt-avena', optionName: 'Leche de Avena Barista', priceExtra: 15 }
        ]
      }
    ]
  },
  {
    id: 'ord-kds-106',
    orderNumber: 106,
    tableNumber: 'Para Llevar',
    tipo_servicio: 'para_llevar',
    customerName: 'Dra. Andrea Morales',
    status: 'in_preparation',
    paymentMethod: 'spei',
    paymentStatus: 'paid',
    subtotal: 155.0,
    tax: 0.0,
    total: 155.0,
    // Creada hace 4 minutos -> RANGO VERDE (< 8 min)
    createdAt: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
    items: [
      {
        id: 'item-106-1',
        productId: 'p-sor-juana',
        productName: 'Sor Juana Inés de la Cruz (Chilaquiles Mitad y Mitad)',
        unitPrice: 155.0,
        quantity: 1,
        station: 'kitchen',
        area_destino: 'cocina',
        selectedOptions: [
          { groupId: 'og-termino-huevo', groupName: 'Huevos', optionId: 'opt-tiernos', optionName: '2 Huevos Tiernos (Yema líquida)', priceExtra: 0 }
        ],
        notes: 'Empacar en contenedor biodegradable separado los totopos de las salsas.'
      }
    ]
  },
  {
    id: 'ord-kds-107',
    orderNumber: 107,
    tableNumber: 'Mesa 1',
    tipo_servicio: 'comedor',
    customerName: 'Héctor Soto',
    status: 'in_preparation',
    paymentMethod: 'cash',
    paymentStatus: 'paid',
    subtotal: 145.0,
    tax: 0.0,
    total: 145.0,
    // ORDEN SOLO DE BARRA / BEBIDAS -> NO DEBE MOSTRARSE EN LA COCINA
    createdAt: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
    items: [
      {
        id: 'item-107-1',
        productId: 'p-graciela-iturbide',
        productName: 'Graciela Iturbide (Golden Matcha Chai)',
        unitPrice: 85.0,
        quantity: 1,
        station: 'bar',
        area_destino: 'barra',
        selectedOptions: []
      },
      {
        id: 'item-107-2',
        productId: 'p-cappuccino',
        productName: 'Cappuccino de Especialidad',
        unitPrice: 60.0,
        quantity: 1,
        station: 'bar',
        area_destino: 'barra',
        selectedOptions: []
      }
    ]
  },
  {
    id: 'ord-kds-108',
    orderNumber: 108,
    tableNumber: 'Mesa 5',
    tipo_servicio: 'comedor',
    customerName: 'Familia Lozano',
    status: 'in_preparation',
    paymentMethod: 'pos_card',
    paymentStatus: 'paid',
    subtotal: 350.0,
    tax: 0.0,
    total: 350.0,
    // Creada hace 1.5 minutos -> RANGO VERDE (< 8 min)
    createdAt: new Date(Date.now() - 1.5 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1.5 * 60 * 1000).toISOString(),
    items: [
      {
        id: 'item-108-1',
        productId: 'p-leona-vicario',
        productName: 'Leona Vicario (Chilaquiles Chipotle Cremoso)',
        unitPrice: 150.0,
        quantity: 2,
        station: 'kitchen',
        area_destino: 'cocina',
        selectedOptions: [
          { groupId: 'og-proteina', groupName: 'Proteína', optionId: 'opt-huevo', optionName: '2 Huevos Orgánicos al Gusto', priceExtra: 0 }
        ],
        notes: 'Huevos bien cocidos (yema dura).'
      },
      // Ítem de barra en la misma orden
      {
        id: 'item-108-2',
        productId: 'p-mocha',
        productName: 'Mocha con Chocolate Mexicano',
        unitPrice: 68.0,
        quantity: 1,
        station: 'bar',
        area_destino: 'barra',
        selectedOptions: []
      }
    ]
  }
];

/**
 * Síntesis de Sonido Web Audio API para Kitchen Display System
 */
// Un solo AudioContext para toda la pantalla: el navegador lo deja sonar
// después del primer toque/clic en la página (ver unlockKitchenAudio).
let kitchenCtx: AudioContext | null = null;
const getKitchenCtx = (): AudioContext => {
  if (!kitchenCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    kitchenCtx = new AudioContextClass();
  }
  return kitchenCtx;
};
const unlockKitchenAudio = () => {
  try {
    const ctx = getKitchenCtx();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    /* sin audio */
  }
};

const playKitchenSound = (type: 'bell' | 'newOrder') => {
  try {
    const ctx = getKitchenCtx();
    if (ctx.state === 'suspended') void ctx.resume();
    const now = ctx.currentTime;

    if (type === 'bell') {
      // Doble timbre metálico de orden lista
      [880, 1174.66].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);

        gain.gain.setValueAtTime(0, now + idx * 0.12);
        gain.gain.linearRampToValueAtTime(0.4, now + idx * 0.12 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.6);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.65);
      });
    } else {
      // Chime de nueva comanda entrante (3 notas ascendentes)
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);

        gain.gain.setValueAtTime(0, now + idx * 0.1);
        gain.gain.linearRampToValueAtTime(0.35, now + idx * 0.1 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.5);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.55);
      });
    }

    if ('vibrate' in navigator) {
      navigator.vibrate([150, 80, 150]);
    }
  } catch (e) {
    console.warn('Web Audio KDS error:', e);
  }
};

interface KdsAppProps {
  orders?: Order[];
  onUpdateOrderStatus?: (orderId: string, status: OrderStatus) => void;
  // Si se da, los platillos tachados se guardan en la comanda y se sincronizan con otras pantallas.
  onToggleItem?: (orderId: string, itemId: string, done: boolean) => void;
  // Pantalla exclusiva de un área (links /cocina y /barra).
  area?: 'cocina' | 'barra';
  // Solo las pantallas remotas de cocina/barra suenan al entrar una comanda nueva.
  sonido?: boolean;
  // false mientras la pantalla remota no ha recibido la primera lista (para no sonar al abrir).
  cargado?: boolean;
}

export const KdsApp: React.FC<KdsAppProps> = ({
  orders: externalOrders,
  onUpdateOrderStatus,
  onToggleItem,
  area,
  sonido = false,
  cargado
}) => {
  // Solo se muestran las comandas reales de la caja (ya no las de ejemplo).
  const [ordersList, setOrdersList] = useState<Order[]>(() => externalOrders ?? []);

  // Estación de Cocina Activa: 'all' | 'plancha_caliente' | 'fria_reposteria' | 'barra_cafe' | 'expedicion'
  const [selectedStation, setSelectedStation] = useState<
    'all' | 'plancha_caliente' | 'fria_reposteria' | 'barra_cafe' | 'expedicion'
  >('all');

  // Ítems tachados individualmente por el cocinero (Set de IDs)
  const [completedItemIds, setCompletedItemIds] = useState<Set<string>>(new Set());

  // Pestaña activa: 'active' (Comandas en preparación) | 'completed' (Listas en cocina)
  const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active');

  // Control de sonido activado/desactivado
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Alerta visual de nueva comanda entrante
  const [newOrderAlert, setNewOrderAlert] = useState<{ show: boolean; orderNum?: number }>({
    show: false
  });

  // Tick para actualizar cronómetros cada segundo
  const [currentTime, setCurrentTime] = useState<number>(Date.now());
  // Comandas ya vistas: solo suena cuando aparece un id nuevo (no por cada actualización).
  const seenOrderIdsRef = useRef<Set<string> | null>(null);

  // Sincronizar si entran órdenes externas por props
  useEffect(() => {
    if (externalOrders) {
      setOrdersList(externalOrders);
      // En modo sincronizado, lo tachado viene guardado en cada platillo.
      if (onToggleItem) {
        const done = new Set<string>();
        externalOrders.forEach((o) =>
          o.items.forEach((i) => {
            if (i.isCompleted) done.add(i.id);
          })
        );
        setCompletedItemIds(done);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalOrders]);

  // Temporizador de alta precisión para cronómetros de cocina
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Helper para clasificar estación específica de un platillo
  const getItemStation = (item: OrderItem): 'plancha_caliente' | 'fria_reposteria' | 'barra_cafe' => {
    if (item.area_destino === 'barra' || item.area_destino === 'cafeteria' || item.station === 'bar') {
      return 'barra_cafe';
    }
    const nameLower = item.productName.toLowerCase();
    if (
      nameLower.includes('waffle') ||
      nameLower.includes('pan francés') ||
      nameLower.includes('french') ||
      nameLower.includes('bowl') ||
      nameLower.includes('acai') ||
      nameLower.includes('fruta') ||
      nameLower.includes('repostería') ||
      nameLower.includes('hot cake')
    ) {
      return 'fria_reposteria';
    }
    return 'plancha_caliente';
  };

  // Detectar comandas nuevas (por id) para lanzar banner y sonido una sola vez
  useEffect(() => {
    if (cargado === false) return;
    const lista = externalOrders ?? ordersList;
    if (!seenOrderIdsRef.current) {
      // Primera carga: lo que ya estaba en pantalla no suena.
      seenOrderIdsRef.current = new Set(lista.map((o) => o.id));
      return;
    }
    const seen = seenOrderIdsRef.current;
    const nuevas = lista.filter((o) => !seen.has(o.id));
    lista.forEach((o) => seen.add(o.id));
    const activas = nuevas.filter((o) => !['ready', 'completed', 'cancelled'].includes(o.status));
    if (activas.length === 0) return;
    setNewOrderAlert({ show: true, orderNum: activas[activas.length - 1].orderNumber });
    if (sonido && soundEnabled) {
      playKitchenSound('newOrder');
    }
  }, [externalOrders, ordersList, soundEnabled, sonido, cargado]);

  useEffect(() => {
    if (!newOrderAlert.show) return;
    const timeout = setTimeout(() => setNewOrderAlert({ show: false }), 5000);
    return () => clearTimeout(timeout);
  }, [newOrderAlert]);

  // El navegador solo deja sonar después de tocar la pantalla una vez.
  useEffect(() => {
    if (!sonido) return;
    const unlock = () => unlockKitchenAudio();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [sonido]);

  /**
   * Enrutamiento de Estaciones de Cocina:
   * Filtra platillos según la estación activa elegida por el operador.
   */
  const stationOrders = useMemo(() => {
    return ordersList
      .map((order) => {
        const platillos = order.items.filter((item) => !item.ajuste);
        let stationItems = platillos;

        if (selectedStation === 'plancha_caliente') {
          stationItems = platillos.filter((item) => getItemStation(item) === 'plancha_caliente');
        } else if (selectedStation === 'fria_reposteria') {
          stationItems = platillos.filter((item) => getItemStation(item) === 'fria_reposteria');
        } else if (selectedStation === 'barra_cafe') {
          stationItems = platillos.filter((item) => getItemStation(item) === 'barra_cafe');
        }

        return {
          ...order,
          stationItems,
          totalStationItemsCount: stationItems.reduce((acc, i) => acc + i.quantity, 0)
        };
      })
      .filter((order) => selectedStation === 'all' || selectedStation === 'expedicion' || order.stationItems.length > 0)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }, [ordersList, selectedStation]);

  // Órdenes activas (pendientes o en preparación)
  const activeStationOrders = useMemo(() => {
    return stationOrders.filter(
      (o) => o.status === 'in_preparation' || o.status === 'pending'
    );
  }, [stationOrders]);

  // Órdenes completadas
  const completedStationOrders = useMemo(() => {
    return stationOrders.filter(
      (o) => o.status === 'ready' || o.status === 'listo_cocina' || o.status === 'completed'
    );
  }, [stationOrders]);

  // Cálculo de tiempo transcurrido en minutos y segundos
  const getElapsedTime = (createdAtISO: string) => {
    const diffMs = Math.max(0, currentTime - new Date(createdAtISO).getTime());
    const totalMinutes = Math.floor(diffMs / 60000);
    const seconds = Math.floor((diffMs % 60000) / 1000);
    return {
      minutes: totalMinutes,
      seconds,
      formattedTimer: `${totalMinutes}:${seconds.toString().padStart(2, '0')}`
    };
  };

  /**
   * Código de colores de alta visibilidad según especificación KDS:
   * - Verde: < 8 min
   * - Amarillo: 8 - 15 min
   * - Rojo: > 15 min (Alerta crítica con pulso)
   */
  const getTimerTheme = (minutes: number) => {
    if (minutes < 8) {
      return {
        cardBorder: 'border-emerald-500/80',
        headerBg: 'bg-emerald-950/90 text-emerald-100 border-b border-emerald-500/40',
        badgeBg: 'bg-emerald-500 text-stone-950 font-black',
        timerText: 'text-emerald-400',
        glowRing: 'ring-1 ring-emerald-500/30',
        statusLabel: 'A TIEMPO (<8m)',
        isUrgent: false
      };
    }
    if (minutes <= 15) {
      return {
        cardBorder: 'border-amber-400',
        headerBg: 'bg-amber-950/90 text-amber-100 border-b border-amber-500/40',
        badgeBg: 'bg-amber-400 text-stone-950 font-black',
        timerText: 'text-amber-300 font-black',
        glowRing: 'ring-2 ring-amber-400/50 shadow-amber-900/40 shadow-lg',
        statusLabel: 'ATENCIÓN (8-15m)',
        isUrgent: false
      };
    }
    return {
      cardBorder: 'border-rose-500',
      headerBg: 'bg-rose-950 text-rose-50 border-b border-rose-500/60',
      badgeBg: 'bg-rose-600 text-white font-black animate-pulse',
      timerText: 'text-rose-400 font-black animate-pulse',
      glowRing: 'ring-4 ring-rose-600/60 shadow-rose-950/80 shadow-2xl animate-pulse',
      statusLabel: '¡DEMORA CRÍTICA! (>15m)',
      isUrgent: true
    };
  };

  // Alternar tachado de un ítem
  const handleToggleItemDone = (itemId: string) => {
    if (onToggleItem) {
      const owner = ordersList.find((o) => o.items.some((i) => i.id === itemId));
      if (owner) onToggleItem(owner.id, itemId, !completedItemIds.has(itemId));
    }
    setCompletedItemIds((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  };

  // Marcar orden completa como lista en cocina
  const handleMarkOrderReady = (orderId: string) => {

    // Actualizar estado local
    setOrdersList((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          return {
            ...ord,
            status: 'listo_cocina' as OrderStatus,
            readyAt: new Date().toISOString()
          };
        }
        return ord;
      })
    );

    // Notificar al handler de la aplicación general si existe
    if (onUpdateOrderStatus) {
      onUpdateOrderStatus(orderId, 'ready');
    }
  };

  // Reabrir orden completada por error
  const handleReopenOrder = (orderId: string) => {
    setOrdersList((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          return {
            ...ord,
            status: 'in_preparation' as OrderStatus
          };
        }
        return ord;
      })
    );

    if (onUpdateOrderStatus) {
      onUpdateOrderStatus(orderId, 'in_preparation');
    }
  };

  // Simular una nueva comanda de prueba para verificar filtros y alarmas en tiempo real
  const handleSimulateNewOrder = () => {
    const randomNum = Math.floor(100 + Math.random() * 900);
    const isTakeaway = Math.random() > 0.5;
    const tableStr = isTakeaway ? 'Para Llevar' : `Mesa ${Math.floor(1 + Math.random() * 8)}`;

    const newMockOrder: Order = {
      id: `ord-sim-${Date.now()}`,
      orderNumber: randomNum,
      tableNumber: tableStr,
      tipo_servicio: isTakeaway ? 'para_llevar' : 'comedor',
      customerName: isTakeaway ? 'Takeout Express' : 'Comensal Cocina',
      status: 'in_preparation',
      paymentMethod: 'pos_card',
      paymentStatus: 'paid',
      subtotal: 285.0,
      tax: 0.0,
      total: 285.0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      items: [
        {
          id: `item-sim-${Date.now()}-1`,
          productId: 'p-carmen-serdan',
          productName: 'Carmen Serdán (Chilaquiles Pollo & Aguacate)',
          unitPrice: 160.0,
          quantity: 2,
          station: 'kitchen',
          area_destino: 'cocina',
          selectedOptions: [],
          notes: 'Con aguacate extra, totopos bien crujientes.'
        },
        // Ítem de barra en la misma orden para verificar que se omite automáticamente
        {
          id: `item-sim-${Date.now()}-2`,
          productId: 'p-eulalia-carrillo',
          productName: 'Eulalia Carrillo (Dirty Chai - Omitido en Cocina)',
          unitPrice: 85.0,
          quantity: 1,
          station: 'bar',
          area_destino: 'barra',
          selectedOptions: []
        }
      ]
    };

    setOrdersList((prev) => [...prev, newMockOrder]);
  };

  // Métricas rápidas de cabecera
  const totalPendingDishes = activeStationOrders.reduce(
    (acc, ord) => acc + ord.totalStationItemsCount,
    0
  );

  const urgentOrdersCount = activeStationOrders.filter((ord) => {
    const diff = (currentTime - new Date(ord.createdAt).getTime()) / 60000;
    return diff > 15;
  }).length;

  const warningOrdersCount = activeStationOrders.filter((ord) => {
    const diff = (currentTime - new Date(ord.createdAt).getTime()) / 60000;
    return diff >= 8 && diff <= 15;
  }).length;

  const onTimeOrdersCount = activeStationOrders.filter((ord) => {
    const diff = (currentTime - new Date(ord.createdAt).getTime()) / 60000;
    return diff < 8;
  }).length;

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 font-sans p-3 sm:p-5 flex flex-col justify-between selection:bg-amber-500 selection:text-stone-950">
      
      {/* ========================================================================= */}
      {/* 1. TOP HEADER & METRICS BAR (Optimizada para pantalla de cocina) */}
      {/* ========================================================================= */}
      <header className="space-y-3 mb-4">
        
        {/* Banner de alerta cuando llega nueva orden */}
        {newOrderAlert.show && (
          <div className="bg-amber-500 text-stone-950 px-4 py-3 rounded-2xl flex items-center justify-between shadow-2xl font-black text-sm sm:text-base animate-bounce border-2 border-amber-300">
            <div className="flex items-center gap-3">
              <Bell className="w-6 h-6 animate-spin text-stone-950" />
              <span>🔔 ¡NUEVA COMANDA #{newOrderAlert.orderNum} RECIBIDA EN ESTACIÓN!</span>
            </div>
            <span className="bg-stone-950 text-amber-400 text-xs px-3 py-1 rounded-full uppercase tracking-wider">
              Enrutado Automático
            </span>
          </div>
        )}

        <div className="bg-stone-900 border border-stone-800 rounded-3xl p-4 sm:p-5 shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-4">
          
          {/* Logo & Kitchen Identity */}
          <div className="flex items-center gap-3.5 w-full lg:w-auto">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-stone-950 flex items-center justify-center font-black shadow-lg">
              <ChefHat className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                  DOMINICA KDS <span className="text-amber-400 font-serif italic">{area === 'barra' ? 'Barra' : area === 'cocina' ? 'Cocina' : 'Estaciones de Cocina'}</span>
                </h1>
                <span className="bg-emerald-950 text-emerald-400 border border-emerald-500/40 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-widest flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  EN LÍNEA
                </span>
              </div>
              <p className="text-xs text-stone-400 font-medium">
                Enrutamiento Inteligente por Estación de Cocina • KDS Dominica
              </p>
            </div>
          </div>

          {/* Quick Metrics Badges */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full lg:w-auto justify-start lg:justify-center">
            
            <div className="bg-stone-950 border border-stone-800 px-3.5 py-2 rounded-2xl flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <div>
                <span className="text-[10px] text-stone-400 block font-bold uppercase">Platillos en Estación</span>
                <span className="text-sm font-black text-amber-400">{totalPendingDishes} unidades</span>
              </div>
            </div>

            <div className="bg-emerald-950/60 border border-emerald-500/30 px-3 py-1.5 rounded-2xl text-center">
              <span className="text-[10px] text-emerald-400 block font-bold uppercase">&lt; 8 min</span>
              <span className="text-sm font-black text-emerald-300">{onTimeOrdersCount} tickets</span>
            </div>

            <div className="bg-amber-950/60 border border-amber-500/30 px-3 py-1.5 rounded-2xl text-center">
              <span className="text-[10px] text-amber-400 block font-bold uppercase">8 - 15 min</span>
              <span className="text-sm font-black text-amber-300">{warningOrdersCount} tickets</span>
            </div>

            <div className="bg-rose-950/60 border border-rose-500/30 px-3 py-1.5 rounded-2xl text-center">
              <span className="text-[10px] text-rose-400 block font-bold uppercase">&gt; 15 min</span>
              <span className="text-sm font-black text-rose-300">{urgentOrdersCount} críticos</span>
            </div>

          </div>

          {/* Action Bar & Tab Switcher */}
          <div className="flex items-center gap-2 w-full lg:w-auto justify-between lg:justify-end">
            
            {/* View Mode Tabs */}
            <div className="bg-stone-950 p-1 rounded-2xl border border-stone-800 flex items-center">
              <button
                onClick={() => setActiveTab('active')}
                className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                  activeTab === 'active'
                    ? 'bg-amber-500 text-stone-950 shadow-md'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                Activas ({activeStationOrders.length})
              </button>

              <button
                onClick={() => setActiveTab('completed')}
                className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                  activeTab === 'completed'
                    ? 'bg-amber-500 text-stone-950 shadow-md'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                Completadas ({completedStationOrders.length})
              </button>
            </div>

            {/* Sound Toggle */}
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              title={soundEnabled ? 'Sonido Activado' : 'Sonido Silenciado'}
              className={`p-2.5 rounded-2xl border transition-all ${
                soundEnabled
                  ? 'bg-stone-800 border-amber-500/40 text-amber-400 hover:bg-stone-700'
                  : 'bg-stone-950 border-stone-800 text-stone-500 hover:text-stone-300'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>

            {/* Live Test Simulator */}
            <button
              onClick={handleSimulateNewOrder}
              className="px-3.5 py-2 bg-stone-800 hover:bg-stone-700 text-amber-300 border border-amber-500/40 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">+ Simular Comanda</span>
            </button>

          </div>

        </div>

        {/* ========================================================================= */}
        {/* KITCHEN STATION ROUTING BAR */}
        {/* ========================================================================= */}
        <div className="bg-stone-900 border border-stone-800 p-2 rounded-2xl flex flex-wrap items-center gap-1.5 shadow-lg">
          <span className="text-[10px] font-black uppercase text-stone-400 px-3 tracking-wider">
            Estación de Trabajo:
          </span>

          {[
            { id: 'all', label: '📋 Todas las Estaciones', desc: 'Línea General' },
            { id: 'plancha_caliente', label: '🍳 Cocina Caliente / Plancha', desc: 'Chilaquiles & Huevos' },
            { id: 'fria_reposteria', label: '🥗 Cocina Fría & Repostería', desc: 'Bowls, Waffles & Toasts' },
            { id: 'barra_cafe', label: '☕ Barra & Cafetería', desc: 'Bebidas, Lattes & Tisanas' },
            { id: 'expedicion', label: '🛎️ Expeditador / Pase', desc: 'Pase a Sala & Control' }
          ]
            .filter((st) =>
              area === 'barra'
                ? st.id === 'all'
                : area === 'cocina'
                  ? st.id !== 'barra_cafe'
                  : true
            )
            .map((st) => (
            <button
              key={st.id}
              onClick={() =>
                setSelectedStation(
                  st.id as 'all' | 'plancha_caliente' | 'fria_reposteria' | 'barra_cafe' | 'expedicion'
                )
              }
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                selectedStation === st.id
                  ? 'bg-[#1400B9] text-white shadow-md ring-2 ring-blue-400'
                  : 'bg-stone-950/80 text-stone-300 hover:bg-stone-800 hover:text-white border border-stone-800'
              }`}
            >
              <span>{st.label}</span>
            </button>
          ))}
        </div>

      </header>

      {/* ========================================================================= */}
      {/* 2. MAIN KDS CARDS GRID (Órdenes Activas) */}
      {/* ========================================================================= */}
      <main className="flex-1 overflow-y-auto">
        
        {activeTab === 'active' && (
          <div>
            {activeStationOrders.length === 0 ? (
              <div className="bg-stone-900/60 border border-stone-800 rounded-3xl p-16 text-center space-y-4 max-w-2xl mx-auto my-12">
                <div className="w-20 h-20 bg-emerald-950 text-emerald-400 rounded-full flex items-center justify-center mx-auto border-2 border-emerald-500/40 shadow-xl">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h2 className="text-2xl font-black text-white">¡Estación al Día!</h2>
                <p className="text-stone-400 text-sm max-w-md mx-auto">
                  No hay platillos pendientes en esta estación de cocina en este momento.
                </p>
                <button
                  onClick={handleSimulateNewOrder}
                  className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-2xl font-black text-xs transition shadow-lg inline-flex items-center gap-2"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Simular Orden de Prueba</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 pb-8">
                {activeStationOrders.map((order, orderIndex) => {
                  const { minutes, formattedTimer } = getElapsedTime(order.createdAt);
                  const theme = getTimerTheme(minutes);
                  const isTakeaway =
                    order.tipo_servicio === 'para_llevar' ||
                    order.tableNumber.toLowerCase().includes('llevar');

                  // Calcular progreso de ítems tachados
                  const totalItemsInTicket = order.stationItems.length;
                  const completedItemsInTicket = order.stationItems.filter((i) =>
                    completedItemIds.has(i.id)
                  ).length;
                  const isFullyPrepped =
                    totalItemsInTicket > 0 && completedItemsInTicket === totalItemsInTicket;

                  return (
                    <div
                      key={order.id}
                      className={`bg-stone-900 rounded-3xl border-2 ${theme.cardBorder} ${theme.glowRing} flex flex-col justify-between overflow-hidden shadow-2xl transition-all duration-300 hover:scale-[1.01]`}
                    >
                      {/* ------------------------------------------------------------- */}
                      {/* CABECERA DE LA TARJETA */}
                      {/* ------------------------------------------------------------- */}
                      <div>
                        <div className={`p-4 ${theme.headerBg} flex items-center justify-between`}>
                          
                          {/* Folio & Orden de llegada */}
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-3xl font-black tracking-tight text-white">
                                #{order.orderNumber}
                              </span>
                              <span className="text-[10px] bg-stone-950/80 text-stone-300 px-2 py-0.5 rounded-full font-bold">
                                Turno #{orderIndex + 1}
                              </span>
                            </div>

                            {/* Tipo de servicio (Comedor / Para Llevar) */}
                            <div className="flex items-center gap-1.5 mt-1">
                              {isTakeaway ? (
                                <span className="inline-flex items-center gap-1 bg-amber-400 text-stone-950 font-black text-xs px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                                  <ShoppingBag className="w-3.5 h-3.5" />
                                  Para Llevar
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 bg-stone-800 text-stone-200 font-black text-xs px-2.5 py-0.5 rounded-full uppercase tracking-wider border border-stone-700">
                                  <UtensilsCrossed className="w-3.5 h-3.5 text-amber-400" />
                                  {order.tableNumber}
                                </span>
                              )}
                              {order.customerName && (
                                <span className="text-[11px] font-bold text-stone-300 truncate max-w-[120px]">
                                  • {order.customerName}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Cronómetro relativo & badge de color */}
                          <div className="text-right space-y-1">
                            <span className={`text-[10px] px-2.5 py-0.5 rounded-full block text-center ${theme.badgeBg}`}>
                              {theme.statusLabel}
                            </span>
                            <div className={`text-xl font-mono tracking-tight flex items-center justify-end gap-1.5 ${theme.timerText}`}>
                              <Timer className="w-4 h-4" />
                              <span>{formattedTimer}</span>
                            </div>
                          </div>

                        </div>

                        {/* Indicador de filtro de estación */}
                        <div className="bg-stone-950/70 px-4 py-1.5 border-b border-stone-800 flex items-center justify-between text-[11px] text-stone-400">
                          <span>
                            Platillos en estación: <strong className="text-amber-400">{order.totalStationItemsCount}</strong>
                          </span>
                          <span className="font-mono">
                            {completedItemsInTicket}/{totalItemsInTicket} listos
                          </span>
                        </div>

                        {/* ------------------------------------------------------------- */}
                        {/* CUERPO DE LA TARJETA: LISTA DE PLATILLOS */}
                        {/* ------------------------------------------------------------- */}
                        <div className="p-4 space-y-3 max-h-[380px] overflow-y-auto">
                          {order.stationItems.map((item) => {
                            const isDone = completedItemIds.has(item.id);
                            const stType = getItemStation(item);
                            const stLabel =
                              stType === 'barra_cafe'
                                ? '☕ Barra'
                                : stType === 'fria_reposteria'
                                ? '🥗 Cocina Fría'
                                : '🍳 Plancha';

                            return (
                              <div
                                key={item.id}
                                onClick={() => handleToggleItemDone(item.id)}
                                className={`p-3.5 rounded-2xl border transition-all cursor-pointer select-none ${
                                  isDone
                                    ? 'bg-stone-950/60 border-stone-800 text-stone-500 opacity-60'
                                    : 'bg-stone-800/90 border-stone-700 hover:border-amber-400/80 text-white shadow-md'
                                }`}
                              >
                                {/* Checkbox & Nombre del platillo */}
                                <div className="flex items-start gap-3">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleToggleItemDone(item.id);
                                    }}
                                    className="mt-0.5 text-amber-400 hover:text-amber-300 shrink-0"
                                  >
                                    {isDone ? (
                                      <CheckSquare className="w-6 h-6 text-emerald-400" />
                                    ) : (
                                      <Square className="w-6 h-6 text-stone-400" />
                                    )}
                                  </button>

                                  <div className="flex-1">
                                    <div className="flex items-baseline justify-between gap-2">
                                      <div className="flex items-baseline gap-2">
                                        <span
                                          className={`text-xl font-black ${
                                            isDone ? 'line-through text-stone-500' : 'text-amber-400'
                                          }`}
                                        >
                                          {item.quantity}x
                                        </span>
                                        <h3
                                          className={`text-base font-black leading-snug ${
                                            isDone ? 'line-through text-stone-500' : 'text-stone-100'
                                          }`}
                                        >
                                          {item.productName}
                                        </h3>
                                      </div>
                                      <span className="text-[10px] font-bold px-2 py-0.5 bg-stone-950 text-stone-300 rounded-full border border-stone-700 shrink-0">
                                        {stLabel}
                                      </span>
                                    </div>

                                    {/* Opciones seleccionadas / Término / Salsa */}
                                    {item.selectedOptions && item.selectedOptions.length > 0 && (
                                      <div className="mt-1.5 space-y-1">
                                        {item.selectedOptions.map((opt, idx) => (
                                          <div
                                            key={idx}
                                            className="text-xs bg-stone-950/90 text-amber-300 font-bold px-2 py-0.5 rounded-md inline-block mr-1.5 border-l-2 border-amber-400"
                                          >
                                            {opt.groupName}: {opt.optionName}
                                          </div>
                                        ))}
                                      </div>
                                    )}

                                    {/* Notas especiales de modificación en color contrastante */}
                                    {item.notes && (
                                      <div className="mt-2 bg-rose-950/90 text-rose-200 border border-rose-500/60 rounded-xl p-2 text-xs font-black flex items-start gap-1.5">
                                        <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                                        <span>NOTA: {item.notes}</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* ------------------------------------------------------------- */}
                      {/* BOTÓN PRINCIPAL: MARCAR ORDEN COMO LISTA */}
                      {/* ------------------------------------------------------------- */}
                      <div className="p-4 bg-stone-950 border-t border-stone-800">
                        <button
                          type="button"
                          onClick={() => handleMarkOrderReady(order.id)}
                          className={`w-full py-4 rounded-2xl font-black text-sm tracking-wide uppercase flex items-center justify-center gap-2 transition-all transform active:scale-95 shadow-xl ${
                            isFullyPrepped
                              ? 'bg-emerald-500 hover:bg-emerald-400 text-stone-950 ring-4 ring-emerald-500/40 animate-pulse'
                              : 'bg-amber-500 hover:bg-amber-400 text-stone-950'
                          }`}
                        >
                          <Bell className="w-5 h-5" />
                          <span>Marcar Lista en Estación ({selectedStation === 'all' ? 'Línea General' : selectedStation})</span>
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* 3. PESTAÑA DE ÓRDENES COMPLETADAS EN COCINA */}
        {/* ========================================================================= */}
        {activeTab === 'completed' && (
          <div className="space-y-4 max-w-5xl mx-auto pb-12">
            
            <div className="flex items-center justify-between bg-stone-900 p-4 rounded-2xl border border-stone-800">
              <div>
                <h3 className="text-lg font-black text-white">Historial de Comandas Listas en Cocina</h3>
                <p className="text-xs text-stone-400">
                  Tickets marcados como "listo_cocina" para despacho en barra o entrega a comensal.
                </p>
              </div>
              <span className="text-sm font-bold text-amber-400 bg-stone-950 px-3 py-1 rounded-full border border-stone-800">
                {completedStationOrders.length} terminadas
              </span>
            </div>

            {completedStationOrders.length === 0 ? (
              <div className="text-center py-12 text-stone-500 text-sm">
                No hay órdenes completadas recientemente en cocina.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {completedStationOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-stone-900/90 border border-emerald-500/30 rounded-3xl p-5 shadow-lg flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-center justify-between border-b border-stone-800 pb-2.5">
                        <span className="text-2xl font-black text-emerald-400">#{ord.orderNumber}</span>
                        <span className="text-xs font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 rounded-full uppercase">
                          ✓ Listo Cocina
                        </span>
                      </div>

                      <div className="mt-2 text-xs text-stone-300 space-y-1">
                        <p className="font-bold text-white">{ord.tableNumber} • {ord.customerName || 'Comensal'}</p>
                        <p className="text-stone-400 text-[11px]">
                          Platillos: {ord.stationItems.map((i) => `${i.quantity}x ${i.productName}`).join(', ')}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleReopenOrder(ord.id)}
                      className="w-full py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition border border-stone-700"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                      <span>Reabrir en Cocina (Deshacer)</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

          </div>
        )}

      </main>

      {/* ========================================================================= */}
      {/* 4. FOOTER INFORMATIVO & AYUDA DE ESTACIÓN */}
      {/* ========================================================================= */}
      <footer className="pt-3 border-t border-stone-800 text-[11px] text-stone-400 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong>KDS Cocina Caliente & Planchas</strong> • Toca cualquier platillo para tacharlo conforme se termine en la línea.
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> &lt;8m Verde
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span> 8-15m Amarillo
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> &gt;15m Rojo
          </span>
        </div>
      </footer>

    </div>
  );
};
