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
  totalTurnoverMinutes: number;
  tableOccupationRate: number;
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
};

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  'digital_card': 'Tarjeta Online / Web',
  'pos_card': 'Terminal Tarjeta POS',
  'mercado_pago': 'Mercado Pago QR',
  'spei': 'Transferencia SPEI',
  'cash': 'Efectivo en Caja',
};

export function generateAnalytics(
  period: TimePeriod,
  liveOrders: Order[],
  products: Product[],
  categories: Category[],
  customDateRange?: { start: string; end: string }
): AnalyticsSummary {
  const categoryMap = new Map(categories.map(c => [c.id, c.name]));
  const productMap = new Map(products.map(p => [p.id, p]));

  // Determine scaling multiplier and base metrics based on time period
  let multiplier = 1;
  let periodLabel = 'Hoy (En Vivo)';
  let daysCount = 1;
  let growth = 12.4;

  switch (period) {
    case 'today':
      multiplier = 1;
      periodLabel = 'Hoy — Jornada Actual';
      daysCount = 1;
      growth = 8.5;
      break;
    case 'yesterday':
      multiplier = 1.15;
      periodLabel = 'Ayer';
      daysCount = 1;
      growth = -3.2;
      break;
    case 'last_7_days':
      multiplier = 6.8;
      periodLabel = 'Últimos 7 Días';
      daysCount = 7;
      growth = 14.8;
      break;
    case 'this_month':
      multiplier = 27.5;
      periodLabel = 'Este Mes en Curso';
      daysCount = 30;
      growth = 18.2;
      break;
    case 'last_month':
      multiplier = 25.8;
      periodLabel = 'Mes Anterior';
      daysCount = 30;
      growth = 9.4;
      break;
    case 'season_spring':
      multiplier = 82;
      periodLabel = 'Temporada Primavera Brunch & Terrazas';
      daysCount = 90;
      growth = 24.6;
      break;
    case 'season_summer':
      multiplier = 88;
      periodLabel = 'Temporada Verano & Especialidades';
      daysCount = 90;
      growth = 21.0;
      break;
    case 'season_fall':
      multiplier = 79;
      periodLabel = 'Temporada Otoño & Panadería Caliente';
      daysCount = 90;
      growth = 16.5;
      break;
    case 'season_festive':
      multiplier = 98;
      periodLabel = 'Temporada Alta Brunch & Fiestas (Q4/Ferial)';
      daysCount = 90;
      growth = 31.8;
      break;
    case 'custom':
      multiplier = 14;
      periodLabel = customDateRange ? `${customDateRange.start} al ${customDateRange.end}` : 'Rango Personalizado';
      daysCount = 14;
      growth = 11.2;
      break;
  }

  // Base units sold per product calculation
  // We incorporate live orders if available, plus baseline proportional historical demand
  const productStats: Record<string, { units: number; revenue: number; cost: number }> = {};
  products.forEach(p => {
    productStats[p.id] = { units: 0, revenue: 0, cost: 0 };
  });

  // Calculate from live orders
  let liveGross = 0;
  let liveTips = 0;
  let liveOrdersCount = liveOrders.length;
  let liveItemsCount = 0;

  liveOrders.forEach(o => {
    liveGross += o.subtotal;
    liveTips += o.tipAmount || (o.total - o.subtotal) || (o.subtotal * 0.12);
    o.items.forEach(i => {
      liveItemsCount += i.quantity;
      if (productStats[i.productId]) {
        productStats[i.productId].units += i.quantity;
        productStats[i.productId].revenue += i.unitPrice * i.quantity;
        const prod = productMap.get(i.productId);
        const unitCost = prod?.cost || (i.unitPrice * 0.28);
        productStats[i.productId].cost += unitCost * i.quantity;
      }
    });
  });

  // Benchmark multiplier if live orders are few or looking at multi-day periods
  // We apply rich, realistic menu demand distribution
  const PRODUCT_BENCHMARK_WEIGHTS: Record<string, number> = {
    'p-josefa-ortiz': 28, // High star chilaquiles
    'p-rosario-castellanos': 22, // Toast aguacate
    'p-frida-kahlo': 19, // Sandwich serrano
    'p-leona-vicario': 24, // Chilaquiles rojos
    'p-sor-juana': 16, // Toast brioche dulce
    'p-cappuccino': 36, // Top beverage
    'p-dirty-chai': 20, // Specialty chai
    'p-carlota-belgica': 14,
    'p-elena-garro': 15,
    'p-hot-cakes': 18,
    'p-americano': 32,
    'p-cold-brew': 17,
    'p-latte-vainilla': 21,
    'p-matcha-latte': 16,
    'p-jugo-verde': 25,
    'p-pozole-dominguero': 26, // Special weekend
    'p-menudo-estilo-ags': 20,
    'p-chile-relleno': 15,
  };

  const scaleFactor = Math.max(1, multiplier);

  products.forEach(p => {
    const baseDailyUnits = PRODUCT_BENCHMARK_WEIGHTS[p.id] || 12;
    const additionalUnits = Math.round(baseDailyUnits * scaleFactor * (0.85 + Math.random() * 0.3));
    productStats[p.id].units += additionalUnits;
    productStats[p.id].revenue += additionalUnits * p.price;
    productStats[p.id].cost += additionalUnits * p.cost;
  });

  // Aggregate Product Profitability
  let totalRevenue = 0;
  let totalCost = 0;
  let totalItemsSold = 0;

  const productProfitabilityList: ProductProfitabilityItem[] = products.map(p => {
    const stat = productStats[p.id];
    const marginAmount = p.price - p.cost;
    const marginPercent = p.price > 0 ? (marginAmount / p.price) * 100 : 0;
    const totalProfit = stat.revenue - stat.cost;

    totalRevenue += stat.revenue;
    totalCost += stat.cost;
    totalItemsSold += stat.units;

    // Menu Engineering matrix classification:
    // High margin: marginPercent >= 68%
    // High popularity: units >= average
    return {
      productId: p.id,
      productName: p.name,
      categoryId: p.categoryId,
      categoryName: categoryMap.get(p.categoryId) || 'General',
      unitsSold: stat.units,
      salePrice: p.price,
      unitCost: p.cost,
      marginAmount,
      marginPercent,
      totalRevenue: stat.revenue,
      totalCost: stat.cost,
      totalProfit,
      shareOfSales: 0, // calculated below
      engineeringClass: 'Estrella'
    };
  });

  // Calculate share of sales and BCG matrix classification
  const avgUnits = totalItemsSold / Math.max(1, products.length);
  const avgMargin = (totalRevenue - totalCost) / Math.max(1, totalRevenue) * 100;

  productProfitabilityList.forEach(item => {
    item.shareOfSales = totalRevenue > 0 ? (item.totalRevenue / totalRevenue) * 100 : 0;
    const isHighPopularity = item.unitsSold >= avgUnits;
    const isHighProfitability = item.marginPercent >= avgMargin;

    if (isHighPopularity && isHighProfitability) {
      item.engineeringClass = 'Estrella';
    } else if (isHighPopularity && !isHighProfitability) {
      item.engineeringClass = 'Caballo de Batalla';
    } else if (!isHighPopularity && isHighProfitability) {
      item.engineeringClass = 'Rompecabezas';
    } else {
      item.engineeringClass = 'Perro';
    }
  });

  // Sort by revenue descending by default
  productProfitabilityList.sort((a, b) => b.totalRevenue - a.totalRevenue);

  // Overall financial metrics
  const grossSales = Math.round(totalRevenue);
  const foodCostTotal = Math.round(totalCost);
  const grossProfit = grossSales - foodCostTotal;
  const profitMarginPercent = grossSales > 0 ? (grossProfit / grossSales) * 100 : 0;
  
  // Total orders calculation (approx 2.4 items per order average in brunch)
  const avgItemsPerOrder = 2.45;
  const totalOrders = Math.max(liveOrdersCount, Math.round(totalItemsSold / avgItemsPerOrder));
  const avgTicket = totalOrders > 0 ? Math.round((grossSales / totalOrders) * 100) / 100 : 0;
  
  // Tips: approx 13.8% average on brunch services
  const avgTipPercent = 14.2;
  const totalTips = Math.round(grossSales * (avgTipPercent / 100));
  const netSales = grossSales; // in Mexico standard ticket includes taxes/net

  // Top products
  const topSellingProduct = productProfitabilityList[0]?.productName || 'Chilaquiles Josefa Ortiz';
  const mostProfitableProduct = [...productProfitabilityList].sort((a, b) => b.totalProfit - a.totalProfit)[0]?.productName || 'Chilaquiles Josefa Ortiz';

  // -------------------------------------------------------------
  // HOURLY SALES & PEAK HOURS DISTRIBUTION (07:00 to 17:00 Brunch)
  // -------------------------------------------------------------
  const HOURS_CONFIG = [
    { hour: '07:00', display: '7:00 AM', share: 0.04, peak: false },
    { hour: '08:00', display: '8:00 AM', share: 0.08, peak: false },
    { hour: '09:00', display: '9:00 AM', share: 0.14, peak: false },
    { hour: '10:00', display: '10:00 AM', share: 0.22, peak: true },  // Peak Brunch 1
    { hour: '11:00', display: '11:00 AM', share: 0.24, peak: true },  // Peak Brunch 2
    { hour: '12:00', display: '12:00 PM', share: 0.15, peak: true },  // Peak Brunch 3
    { hour: '13:00', display: '1:00 PM', share: 0.07, peak: false },
    { hour: '14:00', display: '2:00 PM', share: 0.04, peak: false },
    { hour: '15:00', display: '3:00 PM', share: 0.03, peak: false },
    { hour: '16:00', display: '4:00 PM', share: 0.02, peak: false },
    { hour: '17:00', display: '5:00 PM', share: 0.01, peak: false },
  ];

  const hourlyData: HourlySalesData[] = HOURS_CONFIG.map(hc => {
    const hourSales = Math.round(grossSales * hc.share);
    const hourOrders = Math.round(totalOrders * hc.share);
    const hourItems = Math.round(totalItemsSold * hc.share);
    const hourTicket = hourOrders > 0 ? Math.round(hourSales / hourOrders) : 0;
    return {
      hour: hc.hour,
      displayHour: hc.display,
      sales: hourSales,
      ordersCount: hourOrders,
      avgTicket: hourTicket,
      itemsCount: hourItems,
      isPeakHour: hc.peak
    };
  });

  const peakHourObj = hourlyData.reduce((max, curr) => curr.sales > max.sales ? curr : max, hourlyData[0]);
  const peakHourLabel = `${peakHourObj.displayHour} - ${peakHourObj.hour === '11:00' ? '12:00 PM' : '1:00 PM'} (Brunch Prime)`;
  const peakHourSales = peakHourObj.sales;
  const peakHourOrders = peakHourObj.ordersCount;

  // -------------------------------------------------------------
  // DAILY TREND (Daily points for weeks, months, or seasons)
  // -------------------------------------------------------------
  const dailyTrend: DailyTrendData[] = [];
  const trendPointsCount = Math.min(daysCount, 14);
  const now = new Date();

  for (let i = trendPointsCount - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(now.getDate() - i);
    const isWeekend = d.getDay() === 0 || d.getDay() === 6; // Saturday or Sunday is massive brunch day in Mexico
    const dayWeight = isWeekend ? 1.6 : 0.8;
    const baseDaySales = Math.round((grossSales / daysCount) * dayWeight * (0.9 + Math.random() * 0.2));
    const dayOrders = Math.round(baseDaySales / (avgTicket || 165));
    const dayProfit = Math.round(baseDaySales * (profitMarginPercent / 100));
    const dayTips = Math.round(baseDaySales * 0.14);

    const dayName = d.toLocaleDateString('es-MX', { weekday: 'short' });
    const dayNum = d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });

    dailyTrend.push({
      date: d.toISOString().split('T')[0],
      dayLabel: `${dayName.toUpperCase()} ${dayNum}`,
      sales: baseDaySales,
      orders: dayOrders,
      profit: dayProfit,
      tips: dayTips,
      avgTicket: dayOrders > 0 ? Math.round(baseDaySales / dayOrders) : 0
    });
  }

  // -------------------------------------------------------------
  // PAYMENT METHODS BREAKDOWN
  // -------------------------------------------------------------
  const paymentWeights: Record<PaymentMethod, number> = {
    'pos_card': 0.42,      // 42% Card POS
    'digital_card': 0.26,  // 26% Digital QR
    'spei': 0.18,          // 18% SPEI / Transfer
    'cash': 0.11,          // 11% Cash
    'mercado_pago': 0.03,  // 3% MP
  };

  const paymentBreakdown: PaymentBreakdown[] = (Object.keys(paymentWeights) as PaymentMethod[]).map(pm => {
    const weight = paymentWeights[pm];
    const amount = Math.round(grossSales * weight);
    const count = Math.round(totalOrders * weight);
    return {
      method: pm,
      label: PAYMENT_LABELS[pm] || pm,
      amount,
      count,
      percentage: Math.round(weight * 100),
      color: PAYMENT_COLORS[pm] || '#1400B9'
    };
  });

  // -------------------------------------------------------------
  // SALES BY CATEGORY
  // -------------------------------------------------------------
  const categorySalesMap: Record<string, { sales: number; units: number }> = {};
  productProfitabilityList.forEach(item => {
    if (!categorySalesMap[item.categoryId]) {
      categorySalesMap[item.categoryId] = { sales: 0, units: 0 };
    }
    categorySalesMap[item.categoryId].sales += item.totalRevenue;
    categorySalesMap[item.categoryId].units += item.unitsSold;
  });

  const categorySales: CategorySalesData[] = Object.entries(categorySalesMap).map(([catId, data]) => {
    return {
      categoryId: catId,
      categoryName: categoryMap.get(catId) || 'Otras Categorías',
      sales: data.sales,
      units: data.units,
      percentage: grossSales > 0 ? Math.round((data.sales / grossSales) * 100) : 0,
      color: CATEGORY_COLORS[catId] || '#64748B'
    };
  }).sort((a, b) => b.sales - a.sales);

  // -------------------------------------------------------------
  // OPERATIONS & KDS PERFORMANCE
  // -------------------------------------------------------------
  const operations: OperationsMetrics = {
    avgPrepTimeMinutes: 11.4,
    kitchenPrepTime: 12.8,
    barPrepTime: 4.2,
    dineInPercentage: 84,
    takeoutPercentage: 16,
    totalTurnoverMinutes: 48,
    tableOccupationRate: 78.5
  };

  return {
    period,
    periodLabel,
    startDate: dailyTrend[0]?.date || new Date().toISOString(),
    endDate: dailyTrend[dailyTrend.length - 1]?.date || new Date().toISOString(),
    grossSales,
    netSales,
    foodCostTotal,
    grossProfit,
    profitMarginPercent: Math.round(profitMarginPercent * 10) / 10,
    totalOrders,
    avgTicket,
    totalItemsSold,
    avgItemsPerOrder,
    totalTips,
    avgTipPercent,
    peakHourLabel,
    peakHourSales,
    peakHourOrders,
    topSellingProduct,
    mostProfitableProduct,
    growthVsPreviousPeriod: growth,
    hourlyData,
    dailyTrend,
    productProfitability: productProfitabilityList,
    paymentBreakdown,
    categorySales,
    operations
  };
}
