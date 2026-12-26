import { Order, Product, Category, PaymentMethod } from '../types';

export type TimePeriod = 
  | 'today'
  | 'yesterday'
  | 'last_7_days'
  | 'this_month'
  | 'last_month'
  | 'season_spring'
  | 'season_summer'
  | 'season_fall'
  | 'season_festive'
  | 'custom';

export interface ProductProfitabilityItem {
  productId: string;
  productName: string;
  categoryId: string;
  categoryName: string;
  unitsSold: number;
  salePrice: number;
  unitCost: number;
  marginAmount: number;
  marginPercent: number;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  shareOfSales: number;
  engineeringClass: 'Estrella' | 'Caballo de Batalla' | 'Rompecabezas' | 'Perro';
}

export interface HourlySalesData {
  hour: string;
  displayHour: string;
  sales: number;
  ordersCount: number;
  avgTicket: number;
  itemsCount: number;
  isPeakHour: boolean;
}

export interface DailyTrendData {
  date: string;
  dayLabel: string;
  sales: number;
  orders: number;
  profit: number;
  tips: number;
  avgTicket: number;
}

export interface PaymentBreakdown {
  method: PaymentMethod;
  label: string;
  amount: number;
  count: number;
  percentage: number;
  color: string;
}

export interface CategorySalesData {
  categoryId: string;
  categoryName: string;
  sales: number;
  units: number;
  percentage: number;
  color: string;
}

export interface OperationsMetrics {
  avgPrepTimeMinutes: number;
  kitchenPrepTime: number;
  barPrepTime: number;
  dineInPercentage: number;
  takeoutPercentage: number;
}

export interface AnalyticsSummary {
  period: TimePeriod;
  periodLabel: string;
  startDate: string;
  endDate: string;
  grossSales: number;
  netSales: number;
  foodCostTotal: number;
  grossProfit: number;
  profitMarginPercent: number;
  totalOrders: number;
  avgTicket: number;
  totalItemsSold: number;
  avgItemsPerOrder: number;
  totalTips: number;
  avgTipPercent: number;
  peakHourLabel: string;
  peakHourSales: number;
  peakHourOrders: number;
  topSellingProduct: string;
  mostProfitableProduct: string;
  growthVsPreviousPeriod: number; // percentage e.g. +14.5%
  hasPreviousData: boolean; // false si el periodo anterior no tuvo ventas (no hay con qué comparar)
  hourlyData: HourlySalesData[];
  dailyTrend: DailyTrendData[];
  productProfitability: ProductProfitabilityItem[];
  paymentBreakdown: PaymentBreakdown[];
  categorySales: CategorySalesData[];
  operations: OperationsMetrics;
}

const CATEGORY_COLORS: Record<string, string> = {
  'cat-chilaquiles': '#1400B9',
  'cat-sandwiches': '#0D9488',
  'cat-toasts': '#D97706',
  'cat-baguettes': '#B45309',
  'cat-ensaladas': '#15803D',
  'cat-dulces': '#E11D48',
  'cat-waffles': '#A16207',
  'cat-especiales': '#7C3AED',
  'cat-chai': '#EA580C',
  'cat-cafeteria': '#4F46E5',
};

const PAYMENT_COLORS: Record<PaymentMethod, string> = {
  'digital_card': '#1400B9',
  'pos_card': '#3B82F6',
  'mercado_pago': '#009EE3',
  'spei': '#8B5CF6',
  'cash': '#10B981',
  'plataforma': '#F97316',
};

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  'digital_card': 'Tarjeta Online / Web',
  'pos_card': 'Terminal Tarjeta POS',
  'mercado_pago': 'Mercado Pago QR',
  'spei': 'Transferencia SPEI',
  'cash': 'Efectivo en Caja',
  'plataforma': 'Rappi / Uber / DiDi',
};

// ---------------------------------------------------------------------------
// Estadísticas REALES: se calculan únicamente con los pedidos registrados en la
// caja (pagados y no cancelados). Sin pedidos, todo queda en cero.
// ---------------------------------------------------------------------------

const DAY_MS = 24 * 60 * 60 * 1000;

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parseDay = (v: string, fallback: Date) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : fallback;
};

// Rango [start, end) del periodo elegido, en hora local.
function periodRange(
  period: TimePeriod,
  custom?: { start: string; end: string }
): { start: Date; end: Date; label: string } {
  const now = new Date();
  const today = startOfDay(now);
  const tomorrow = addDays(today, 1);
  const y = now.getFullYear();
  switch (period) {
    case 'today':
      return { start: today, end: tomorrow, label: 'Hoy — Jornada Actual' };
    case 'yesterday':
      return { start: addDays(today, -1), end: today, label: 'Ayer' };
    case 'last_7_days':
      return { start: addDays(today, -6), end: tomorrow, label: 'Últimos 7 Días' };
    case 'this_month':
      return { start: new Date(y, now.getMonth(), 1), end: tomorrow, label: 'Este Mes en Curso' };
    case 'last_month':
      return {
        start: new Date(y, now.getMonth() - 1, 1),
        end: new Date(y, now.getMonth(), 1),
        label: 'Mes Anterior'
      };
    case 'season_spring':
      return { start: new Date(y, 2, 1), end: new Date(y, 5, 1), label: `Primavera ${y} (mar–may)` };
    case 'season_summer':
      return { start: new Date(y, 5, 1), end: new Date(y, 8, 1), label: `Verano ${y} (jun–ago)` };
    case 'season_fall':
      return { start: new Date(y, 8, 1), end: new Date(y, 11, 1), label: `Otoño ${y} (sep–nov)` };
    case 'season_festive':
      return { start: new Date(y, 9, 1), end: new Date(y + 1, 0, 1), label: `Temporada alta ${y} (oct–dic)` };
    case 'custom':
    default: {
      const s = parseDay(custom?.start ?? '', addDays(today, -13));
      const e = parseDay(custom?.end ?? '', today);
      const end = addDays(e < s ? s : e, 1);
      return {
        start: s,
        end,
        label: custom ? `${custom.start} al ${custom.end}` : 'Rango Personalizado'
      };
    }
  }
}

const isRealSale = (o: Order) => o.status !== 'cancelled' && o.paymentStatus !== 'pending';
const orderTime = (o: Order) => new Date(o.createdAt).getTime();
const isBarItem = (i: { area_destino?: string; station?: string }) =>
  i.area_destino === 'barra' || i.area_destino === 'cafeteria' || i.station === 'bar';
const fmtHour = (h: number) => `${h % 12 === 0 ? 12 : h % 12}:00 ${h < 12 ? 'AM' : 'PM'}`;
const avg = (nums: number[]) => (nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0);
const round1 = (n: number) => Math.round(n * 10) / 10;

export function generateAnalytics(
  period: TimePeriod,
  liveOrders: Order[],
  products: Product[],
  categories: Category[],
  customDateRange?: { start: string; end: string },
  reportsStartAt?: string | null
): AnalyticsSummary {
  const categoryMap = new Map(categories.map(c => [c.id, c.name]));
  const productMap = new Map(products.map(p => [p.id, p]));

  const range = periodRange(period, customDateRange);
  const startMs = range.start.getTime();
  const endMs = range.end.getTime();
  const spanMs = Math.max(DAY_MS, endMs - startMs);
  const daysCount = Math.max(1, Math.round(spanMs / DAY_MS));

  // Si se reinició la estadística, solo cuenta lo que pasó desde ese momento.
  const resetMs = reportsStartAt ? Date.parse(reportsStartAt) : NaN;
  const sales = liveOrders
    .filter(isRealSale)
    .filter(o => !Number.isFinite(resetMs) || orderTime(o) >= resetMs);
  const inRange = sales.filter(o => orderTime(o) >= startMs && orderTime(o) < endMs);
  const prevRange = sales.filter(o => orderTime(o) >= startMs - spanMs && orderTime(o) < startMs);

  // ---- Productos (solo lo realmente vendido) ----
  type Stat = { name: string; categoryId: string; price: number; cost: number; units: number; revenue: number; totalCost: number };
  const stats = new Map<string, Stat>();
  products.forEach(p => {
    stats.set(p.id, {
      name: p.name,
      categoryId: p.categoryId,
      price: p.price,
      cost: p.cost || 0,
      units: 0,
      revenue: 0,
      totalCost: 0
    });
  });

  let grossSales = 0;
  let totalTips = 0;
  let totalItemsSold = 0;

  inRange.forEach(o => {
    grossSales += o.subtotal || 0;
    totalTips += o.tipAmount || 0;
    o.items.forEach(i => {
      if (i.ajuste) return; // ajuste manual de caja: no es un platillo
      totalItemsSold += i.quantity;
      let st = stats.get(i.productId);
      if (!st) {
        // Platillo que ya no está en el menú: se cuenta con lo que se cobró.
        st = { name: i.productName, categoryId: '', price: i.unitPrice, cost: 0, units: 0, revenue: 0, totalCost: 0 };
        stats.set(i.productId, st);
      }
      const unitCost = productMap.get(i.productId)?.cost || 0;
      st.units += i.quantity;
      st.revenue += i.unitPrice * i.quantity;
      st.totalCost += unitCost * i.quantity;
    });
  });

  const totalRevenue = [...stats.values()].reduce((a, st) => a + st.revenue, 0);
  const totalCost = [...stats.values()].reduce((a, st) => a + st.totalCost, 0);

  const sold = [...stats.values()].filter(st => st.units > 0).length;
  const avgUnits = totalItemsSold / Math.max(1, sold);
  const avgMargin = totalRevenue > 0 ? ((totalRevenue - totalCost) / totalRevenue) * 100 : 0;

  const productProfitabilityList: ProductProfitabilityItem[] = [...stats.entries()].map(([id, st]) => {
    const marginAmount = st.price - st.cost;
    const marginPercent = st.price > 0 ? (marginAmount / st.price) * 100 : 0;
    const popular = st.units > 0 && st.units >= avgUnits;
    const profitable = marginPercent >= avgMargin;
    return {
      productId: id,
      productName: st.name,
      categoryId: st.categoryId,
      categoryName: categoryMap.get(st.categoryId) || 'General',
      unitsSold: st.units,
      salePrice: st.price,
      unitCost: st.cost,
      marginAmount,
      marginPercent,
      totalRevenue: st.revenue,
      totalCost: st.totalCost,
      totalProfit: st.revenue - st.totalCost,
      shareOfSales: totalRevenue > 0 ? (st.revenue / totalRevenue) * 100 : 0,
      engineeringClass: popular
        ? profitable ? 'Estrella' : 'Caballo de Batalla'
        : profitable ? 'Rompecabezas' : 'Perro'
    };
  });
  productProfitabilityList.sort((a, b) => b.totalRevenue - a.totalRevenue);

  const foodCostTotal = Math.round(totalCost);
  const roundedSales = Math.round(grossSales);
  const grossProfit = roundedSales - foodCostTotal;
  const profitMarginPercent = roundedSales > 0 ? (grossProfit / roundedSales) * 100 : 0;

  const totalOrders = inRange.length;
  const avgTicket = totalOrders > 0 ? Math.round((grossSales / totalOrders) * 100) / 100 : 0;
  const avgItemsPerOrder = totalOrders > 0 ? totalItemsSold / totalOrders : 0;
  const avgTipPercent = grossSales > 0 ? round1((totalTips / grossSales) * 100) : 0;

  const withSales = productProfitabilityList.filter(p => p.unitsSold > 0);
  const topSellingProduct = withSales[0]?.productName || 'Sin ventas aún';
  const mostProfitableProduct =
    [...withSales].sort((a, b) => b.totalProfit - a.totalProfit)[0]?.productName || 'Sin ventas aún';

  // ---- Crecimiento contra el periodo anterior de la misma duración ----
  const prevSales = prevRange.reduce((a, o) => a + (o.subtotal || 0), 0);
  const hasPreviousData = prevSales > 0;
  const growth = hasPreviousData ? round1(((grossSales - prevSales) / prevSales) * 100) : 0;

  // ---- Ventas por hora (hora local de cada pedido) ----
  const hourOf = (o: Order) => new Date(o.createdAt).getHours();
  const hoursPresent = inRange.map(hourOf);
  const firstHour = Math.min(7, ...hoursPresent);
  const lastHour = Math.max(17, ...hoursPresent);
  const hourlyData: HourlySalesData[] = [];
  for (let h = firstHour; h <= lastHour; h++) {
    const os = inRange.filter(o => hourOf(o) === h);
    const hourSales = Math.round(os.reduce((a, o) => a + (o.subtotal || 0), 0));
    hourlyData.push({
      hour: `${String(h).padStart(2, '0')}:00`,
      displayHour: fmtHour(h),
      sales: hourSales,
      ordersCount: os.length,
      avgTicket: os.length > 0 ? Math.round(hourSales / os.length) : 0,
      itemsCount: os.reduce((a, o) => a + o.items.reduce((n, i) => n + i.quantity, 0), 0),
      isPeakHour: false
    });
  }
  const maxHourSales = Math.max(0, ...hourlyData.map(h => h.sales));
  hourlyData.forEach(h => {
    h.isPeakHour = maxHourSales > 0 && h.sales >= maxHourSales * 0.8;
  });
  const peakHourObj = hourlyData.reduce((m, c) => (c.sales > m.sales ? c : m), hourlyData[0]);
  const peakHourNum = parseInt(peakHourObj.hour, 10);
  const peakHourLabel = maxHourSales > 0 ? `${fmtHour(peakHourNum)} - ${fmtHour(peakHourNum + 1)}` : 'Sin ventas aún';

  // ---- Tendencia diaria (hasta 14 días, terminando en el último día del periodo) ----
  const lastDay = startOfDay(new Date(Math.min(endMs - 1, Date.now())));
  const trendPoints = Math.min(daysCount, 14);
  const dailyTrend: DailyTrendData[] = [];
  for (let i = trendPoints - 1; i >= 0; i--) {
    const d = addDays(lastDay, -i);
    const key = dayKey(d);
    const os = inRange.filter(o => dayKey(new Date(o.createdAt)) === key);
    const daySales = Math.round(os.reduce((a, o) => a + (o.subtotal || 0), 0));
    const dayCost = os.reduce(
      (a, o) => a + o.items.reduce((n, it) => n + (productMap.get(it.productId)?.cost || 0) * it.quantity, 0),
      0
    );
    dailyTrend.push({
      date: key,
      dayLabel: `${d.toLocaleDateString('es-MX', { weekday: 'short' }).toUpperCase()} ${d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}`,
      sales: daySales,
      orders: os.length,
      profit: Math.round(daySales - dayCost),
      tips: Math.round(os.reduce((a, o) => a + (o.tipAmount || 0), 0)),
      avgTicket: os.length > 0 ? Math.round(daySales / os.length) : 0
    });
  }

  // ---- Formas de pago (cuentas divididas se reparten por persona) ----
  const payAmounts: Record<PaymentMethod, { amount: number; count: number }> = {
    pos_card: { amount: 0, count: 0 },
    digital_card: { amount: 0, count: 0 },
    spei: { amount: 0, count: 0 },
    cash: { amount: 0, count: 0 },
    mercado_pago: { amount: 0, count: 0 },
    plataforma: { amount: 0, count: 0 }
  };
  inRange.forEach(o => {
    const persons = o.splitBill?.persons ?? [];
    const personsSubtotal = persons.reduce((a, p) => a + (p.subtotal || 0), 0);
    if (persons.length > 0 && Math.abs(personsSubtotal - (o.subtotal || 0)) < 1) {
      persons.forEach(p => {
        if (payAmounts[p.paymentMethod]) {
          payAmounts[p.paymentMethod].amount += p.subtotal || 0;
          payAmounts[p.paymentMethod].count += 1;
        }
      });
    } else if (payAmounts[o.paymentMethod]) {
      payAmounts[o.paymentMethod].amount += o.subtotal || 0;
      payAmounts[o.paymentMethod].count += 1;
    }
  });
  const paymentBreakdown: PaymentBreakdown[] = (Object.keys(payAmounts) as PaymentMethod[]).map(pm => ({
    method: pm,
    label: PAYMENT_LABELS[pm] || pm,
    amount: Math.round(payAmounts[pm].amount),
    count: payAmounts[pm].count,
    percentage: grossSales > 0 ? Math.round((payAmounts[pm].amount / grossSales) * 100) : 0,
    color: PAYMENT_COLORS[pm] || '#1400B9'
  }));

  // ---- Ventas por categoría ----
  const categorySalesMap: Record<string, { sales: number; units: number }> = {};
  productProfitabilityList.forEach(item => {
    if (item.unitsSold <= 0) return;
    const c = (categorySalesMap[item.categoryId] ??= { sales: 0, units: 0 });
    c.sales += item.totalRevenue;
    c.units += item.unitsSold;
  });
  const categorySales: CategorySalesData[] = Object.entries(categorySalesMap)
    .map(([catId, data]) => ({
      categoryId: catId,
      categoryName: categoryMap.get(catId) || 'Otras Categorías',
      sales: data.sales,
      units: data.units,
      percentage: grossSales > 0 ? Math.round((data.sales / grossSales) * 100) : 0,
      color: CATEGORY_COLORS[catId] || '#64748B'
    }))
    .sort((a, b) => b.sales - a.sales);

  // ---- Operación: tiempos reales de pedido → listo, y comedor / para llevar ----
  const prepMinutes = (o: Order) =>
    o.readyAt ? (new Date(o.readyAt).getTime() - new Date(o.createdAt).getTime()) / 60000 : NaN;
  const valid = (n: number) => Number.isFinite(n) && n >= 0;
  const takeout = inRange.filter(
    o => o.tipo_servicio === 'para_llevar' || (o.tableNumber || '').toLowerCase().includes('llevar')
  ).length;
  const kitchenOnly = inRange.filter(o => o.items.length > 0 && o.items.every(i => !isBarItem(i)));
  const barOnly = inRange.filter(o => o.items.length > 0 && o.items.every(i => isBarItem(i)));
  const operations: OperationsMetrics = {
    avgPrepTimeMinutes: round1(avg(inRange.map(prepMinutes).filter(valid))),
    kitchenPrepTime: round1(avg(kitchenOnly.map(prepMinutes).filter(valid))),
    barPrepTime: round1(avg(barOnly.map(prepMinutes).filter(valid))),
    dineInPercentage: totalOrders > 0 ? Math.round(((totalOrders - takeout) / totalOrders) * 100) : 0,
    takeoutPercentage: totalOrders > 0 ? Math.round((takeout / totalOrders) * 100) : 0
  };

  return {
    period,
    periodLabel: range.label,
    startDate: range.start.toISOString(),
    endDate: new Date(endMs - 1).toISOString(),
    grossSales: roundedSales,
    netSales: roundedSales,
    foodCostTotal,
    grossProfit,
    profitMarginPercent: round1(profitMarginPercent),
    totalOrders,
    avgTicket,
    totalItemsSold,
    avgItemsPerOrder,
    totalTips: Math.round(totalTips),
    avgTipPercent,
    peakHourLabel,
    peakHourSales: peakHourObj.sales,
    peakHourOrders: peakHourObj.ordersCount,
    topSellingProduct,
    mostProfitableProduct,
    growthVsPreviousPeriod: growth,
    hasPreviousData,
    hourlyData,
    dailyTrend,
    productProfitability: productProfitabilityList,
    paymentBreakdown,
    categorySales,
    operations
  };
}
