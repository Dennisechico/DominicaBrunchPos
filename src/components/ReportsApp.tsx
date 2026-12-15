import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Receipt,
  ShoppingBag,
  Clock,
  PieChart as PieChartIcon,
  BarChart3,
  Flame,
  ArrowUpRight,
  Download,
  Printer,
  Calendar,
  Layers,
  Sparkles,
  Percent,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Coffee,
  UtensilsCrossed,
  ArrowRight,
  Info
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line
} from 'recharts';
import { Order, Product, Category } from '../types';
import {
  generateAnalytics,
  TimePeriod,
  ProductProfitabilityItem,
  HourlySalesData,
  DailyTrendData
} from '../services/analyticsService';

interface ReportsAppProps {
  orders: Order[];
  products: Product[];
  categories: Category[];
  reportsStartAt?: string | null;
  onResetReports?: () => void;
}

export const ReportsApp: React.FC<ReportsAppProps> = ({
  orders,
  products,
  categories,
  reportsStartAt,
  onResetReports
}) => {
  // Time period filter state
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('today');
  const [activeReportSection, setActiveReportSection] = useState<'sales' | 'products' | 'hours' | 'simulator'>('sales');
  
  // Custom date range state
  const [customStart, setCustomStart] = useState<string>(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`; });
  const [customEnd, setCustomEnd] = useState<string>(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
  
  // Product profitability filters
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [selectedMatrixFilter, setSelectedMatrixFilter] = useState<string>('all');
  const [productSearchQuery, setProductSearchQuery] = useState<string>('');
  const [productSortBy, setProductSortBy] = useState<'revenue' | 'units' | 'margin' | 'profit'>('revenue');

  // Simulator what-if state
  const [simulatedPriceDelta, setSimulatedPriceDelta] = useState<number>(0);
  const [simulatedCostReduction, setSimulatedCostReduction] = useState<number>(0);
  const [simulatedVolumeIncrease, setSimulatedVolumeIncrease] = useState<number>(0);

  // Generate analytics dataset memoized
  const analytics = useMemo(() => {
    return generateAnalytics(
      selectedPeriod,
      orders,
      products,
      categories,
      selectedPeriod === 'custom' ? { start: customStart, end: customEnd } : undefined,
      reportsStartAt
    );
  }, [selectedPeriod, orders, products, categories, customStart, customEnd, reportsStartAt]);

  // Filtered product profitability list
  const filteredProducts = useMemo(() => {
    return analytics.productProfitability.filter(item => {
      const matchesCategory = selectedCategoryFilter === 'all' || item.categoryId === selectedCategoryFilter;
      const matchesMatrix = selectedMatrixFilter === 'all' || item.engineeringClass === selectedMatrixFilter;
      const matchesSearch = item.productName.toLowerCase().includes(productSearchQuery.toLowerCase());
      return matchesCategory && matchesMatrix && matchesSearch;
    }).sort((a, b) => {
      if (productSortBy === 'revenue') return b.totalRevenue - a.totalRevenue;
      if (productSortBy === 'units') return b.unitsSold - a.unitsSold;
      if (productSortBy === 'margin') return b.marginPercent - a.marginPercent;
      if (productSortBy === 'profit') return b.totalProfit - a.totalProfit;
      return 0;
    });
  }, [analytics.productProfitability, selectedCategoryFilter, selectedMatrixFilter, productSearchQuery, productSortBy]);

  // Simulation calculations
  const simulationResults = useMemo(() => {
    const baseRevenue = analytics.grossSales;
    const baseProfit = analytics.grossProfit;
    const baseUnits = analytics.totalItemsSold;

    const adjustedUnits = baseUnits * (1 + simulatedVolumeIncrease / 100);
    const avgPrice = baseUnits > 0 ? baseRevenue / baseUnits : 0;
    const newAvgPrice = avgPrice + simulatedPriceDelta;

    const avgCost = baseUnits > 0 ? analytics.foodCostTotal / baseUnits : 0;
    const newAvgCost = avgCost * (1 - simulatedCostReduction / 100);

    const projectedRevenue = adjustedUnits * newAvgPrice;
    const projectedCost = adjustedUnits * newAvgCost;
    const projectedProfit = projectedRevenue - projectedCost;
    const profitDifference = projectedProfit - baseProfit;
    const profitIncreasePercent = baseProfit > 0 ? (profitDifference / baseProfit) * 100 : 0;

    return {
      projectedRevenue,
      projectedProfit,
      profitDifference,
      profitIncreasePercent,
      projectedMargin: projectedRevenue > 0 ? (projectedProfit / projectedRevenue) * 100 : 0
    };
  }, [analytics, simulatedPriceDelta, simulatedCostReduction, simulatedVolumeIncrease]);

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ['Producto', 'Categoria', 'Unidades Vendidas', 'Precio Venta', 'Costo Unitario', 'Margen %', 'Ingresos Totales', 'Utilidad Bruta', 'Clasificacion'];
    const rows = analytics.productProfitability.map(p => [
      `"${p.productName}"`,
      `"${p.categoryName}"`,
      p.unitsSold,
      p.salePrice.toFixed(2),
      p.unitCost.toFixed(2),
      p.marginPercent.toFixed(1) + '%',
      p.totalRevenue.toFixed(2),
      p.totalProfit.toFixed(2),
      `"${p.engineeringClass}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `dominica_reporte_${selectedPeriod}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Trigger Print View
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#403F3F] pb-24">
      {/* ========================================================================= */}
      {/* HEADER & BUSINESS INTELLIGENCE CONTROLS */}
      {/* ========================================================================= */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#1400B9]/10 flex items-center justify-center text-[#1400B9]">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <div>
                  <h1 className="text-xl font-black text-stone-900 font-serif tracking-tight">
                    Reportes & Business Intelligence
                  </h1>
                  <p className="text-xs text-stone-500">
                    Análisis integral de ventas, rentabilidad, propinas y horas pico de Dominica Brunch Club
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Export & Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportCSV}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 flex items-center gap-1.5 transition cursor-pointer"
                title="Descargar archivo Excel / CSV"
              >
                <Download className="w-3.5 h-3.5 text-[#1400B9]" />
                <span>Exportar CSV</span>
              </button>

              <button
                onClick={handlePrint}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 flex items-center gap-1.5 transition cursor-pointer"
                title="Imprimir resumen ejecutivo"
              >
                <Printer className="w-3.5 h-3.5 text-[#1400B9]" />
                <span>Imprimir</span>
              </button>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* PERIOD SELECTOR TABS (Día / Mes / Temporada) */}
          {/* ========================================================================= */}
          <div className="mt-4 pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
            
            {/* Primary Period Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-stone-500 uppercase flex items-center gap-1 mr-1">
                <Calendar className="w-3 h-3 text-[#1400B9]" />
                <span>Periodo:</span>
              </span>

              {/* Por Día */}
              <button
                onClick={() => setSelectedPeriod('today')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  selectedPeriod === 'today'
                    ? 'bg-[#1400B9] text-white border-[#1400B9] shadow-xs'
                    : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                }`}
              >
                Hoy
              </button>
              <button
                onClick={() => setSelectedPeriod('yesterday')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  selectedPeriod === 'yesterday'
                    ? 'bg-[#1400B9] text-white border-[#1400B9] shadow-xs'
                    : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                }`}
              >
                Ayer
              </button>
              <button
                onClick={() => setSelectedPeriod('last_7_days')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  selectedPeriod === 'last_7_days'
                    ? 'bg-[#1400B9] text-white border-[#1400B9] shadow-xs'
                    : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                }`}
              >
                Últimos 7 Días
              </button>

              <div className="h-4 w-px bg-stone-300 mx-1 hidden sm:block" />

              {/* Por Mes */}
              <button
                onClick={() => setSelectedPeriod('this_month')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  selectedPeriod === 'this_month'
                    ? 'bg-[#1400B9] text-white border-[#1400B9] shadow-xs'
                    : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                }`}
              >
                Este Mes
              </button>
              <button
                onClick={() => setSelectedPeriod('last_month')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  selectedPeriod === 'last_month'
                    ? 'bg-[#1400B9] text-white border-[#1400B9] shadow-xs'
                    : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                }`}
              >
                Mes Anterior
              </button>

              <div className="h-4 w-px bg-stone-300 mx-1 hidden sm:block" />

              {/* Por Temporada */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setSelectedPeriod('season_spring')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    selectedPeriod === 'season_spring'
                      ? 'bg-[#1400B9] text-white border-[#1400B9] shadow-xs'
                      : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                  }`}
                >
                  🌸 Primavera
                </button>
                <button
                  onClick={() => setSelectedPeriod('season_summer')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    selectedPeriod === 'season_summer'
                      ? 'bg-[#1400B9] text-white border-[#1400B9] shadow-xs'
                      : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                  }`}
                >
                  ☀️ Verano
                </button>
                <button
                  onClick={() => setSelectedPeriod('season_fall')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    selectedPeriod === 'season_fall'
                      ? 'bg-[#1400B9] text-white border-[#1400B9] shadow-xs'
                      : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                  }`}
                >
                  🍂 Otoño
                </button>
                <button
                  onClick={() => setSelectedPeriod('season_festive')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    selectedPeriod === 'season_festive'
                      ? 'bg-[#1400B9] text-white border-[#1400B9] shadow-xs'
                      : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                  }`}
                >
                  🎉 Alta Brunch / Ferial
                </button>
              </div>

              {/* Custom Date Range Toggle */}
              <button
                onClick={() => setSelectedPeriod('custom')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  selectedPeriod === 'custom'
                    ? 'bg-[#1400B9] text-white border-[#1400B9] shadow-xs'
                    : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                }`}
              >
                Personalizado
              </button>
            </div>

            {/* Reiniciar estadísticas: no borra pedidos, solo mueve la fecha de inicio */}
            {onResetReports && (
              <div className="flex items-center gap-2">
                {reportsStartAt && (
                  <span className="text-[11px] text-stone-500">
                    Contando desde {new Date(reportsStartAt).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })}
                  </span>
                )}
                <button
                  onClick={() => {
                    if (
                      window.confirm(
                        '¿Reiniciar las estadísticas en cero?\n\nLos reportes solo contarán las ventas desde este momento. Los pedidos NO se borran: cocina, barra y caja siguen igual.'
                      )
                    ) {
                      onResetReports();
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg text-[11px] font-bold border border-rose-300 text-rose-700 bg-rose-50 hover:bg-rose-100 transition"
                >
                  Reiniciar estadísticas
                </button>
              </div>
            )}

            {/* Growth indicator badge */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-stone-500 font-medium">{analytics.periodLabel}</span>
              {analytics.hasPreviousData ? (
                <span className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full ${
                  analytics.growthVsPreviousPeriod >= 0
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-rose-100 text-rose-800'
                }`}>
                  {analytics.growthVsPreviousPeriod >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  <span>{analytics.growthVsPreviousPeriod >= 0 ? `+${analytics.growthVsPreviousPeriod}%` : `${analytics.growthVsPreviousPeriod}%`} vs anterior</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-stone-100 text-stone-500">
                  Sin periodo anterior para comparar
                </span>
              )}
            </div>

          </div>

          {/* Custom Date Range Inputs (Shown when custom is selected) */}
          {selectedPeriod === 'custom' && (
            <div className="mt-3 p-3 bg-stone-50 rounded-xl border border-stone-200 flex flex-wrap items-center gap-3 text-xs">
              <span className="font-bold text-stone-700">Rango de Fechas:</span>
              <div className="flex items-center gap-2">
                <label className="text-stone-500">Desde:</label>
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="bg-white border border-stone-300 rounded-lg px-2.5 py-1 text-xs font-mono font-bold"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-stone-500">Hasta:</label>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="bg-white border border-stone-300 rounded-lg px-2.5 py-1 text-xs font-mono font-bold"
                />
              </div>
            </div>
          )}

        </div>
      </header>

      {/* ========================================================================= */}
      {/* MAIN ANALYTICS DASHBOARD CONTAINER */}
      {/* ========================================================================= */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">

        {/* ========================================================================= */}
        {/* 1. TOP EXECUTIVE KPI CARDS */}
        {/* ========================================================================= */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          
          {/* Card 1: Ventas Totales */}
          <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col justify-between space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wide">Ventas Totales</span>
              <div className="w-6 h-6 rounded-lg bg-[#1400B9]/10 text-[#1400B9] flex items-center justify-center">
                <DollarSign className="w-3.5 h-3.5" />
              </div>
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black text-stone-900 font-serif">
                ${analytics.grossSales.toLocaleString('es-MX')}
              </span>
              <span className="text-[10px] text-stone-400 block font-sans">MXN Brutos</span>
            </div>
            <div className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md inline-block w-max">
              {analytics.hasPreviousData
                ? `${analytics.growthVsPreviousPeriod >= 0 ? '+' : ''}${analytics.growthVsPreviousPeriod}% vs periodo anterior`
                : 'Sin periodo anterior'}
            </div>
          </div>

          {/* Card 2: Ticket Promedio */}
          <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col justify-between space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wide">Ticket Promedio</span>
              <div className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-700 flex items-center justify-center">
                <Receipt className="w-3.5 h-3.5" />
              </div>
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black text-stone-900 font-serif">
                ${analytics.avgTicket.toFixed(2)}
              </span>
              <span className="text-[10px] text-stone-400 block font-sans">Por comanda</span>
            </div>
            <div className="text-[10px] text-stone-600">
              Objetivo Brunch: <span className="font-bold text-stone-800">$160 MXN</span>
            </div>
          </div>

          {/* Card 3: Órdenes Totales */}
          <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col justify-between space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wide">Órdenes / Comandas</span>
              <div className="w-6 h-6 rounded-lg bg-blue-500/10 text-blue-700 flex items-center justify-center">
                <ShoppingBag className="w-3.5 h-3.5" />
              </div>
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black text-stone-900 font-serif">
                {analytics.totalOrders.toLocaleString('es-MX')}
              </span>
              <span className="text-[10px] text-stone-400 block font-sans">Comandas pagadas</span>
            </div>
            <div className="text-[10px] text-stone-600">
              {analytics.operations.dineInPercentage}% Comedor / {analytics.operations.takeoutPercentage}% Llevar
            </div>
          </div>

          {/* Card 4: Ítems Vendidos */}
          <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col justify-between space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wide">Platillos Despachados</span>
              <div className="w-6 h-6 rounded-lg bg-purple-500/10 text-purple-700 flex items-center justify-center">
                <UtensilsCrossed className="w-3.5 h-3.5" />
              </div>
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black text-stone-900 font-serif">
                {analytics.totalItemsSold.toLocaleString('es-MX')}
              </span>
              <span className="text-[10px] text-stone-400 block font-sans">Ítems totales</span>
            </div>
            <div className="text-[10px] text-stone-600">
              ~{analytics.avgItemsPerOrder.toFixed(1)} platillos por mesa
            </div>
          </div>

          {/* Card 5: Propinas */}
          <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col justify-between space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wide">Propinas Staff</span>
              <div className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-700 flex items-center justify-center">
                <Percent className="w-3.5 h-3.5" />
              </div>
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black text-emerald-800 font-serif">
                ${analytics.totalTips.toLocaleString('es-MX')}
              </span>
              <span className="text-[10px] text-stone-400 block font-sans">Recaudado</span>
            </div>
            <div className="text-[10px] font-bold text-emerald-700">
              {analytics.avgTipPercent}% promedio
            </div>
          </div>

          {/* Card 6: Utilidad & Rentabilidad */}
          <div className="bg-white p-4 rounded-2xl border border-[#1400B9]/20 shadow-xs flex flex-col justify-between space-y-2 bg-gradient-to-b from-white to-[#1400B9]/5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-[#1400B9] uppercase tracking-wide">Utilidad Bruta</span>
              <div className="w-6 h-6 rounded-lg bg-[#1400B9] text-white flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black text-[#1400B9] font-serif">
                ${analytics.grossProfit.toLocaleString('es-MX')}
              </span>
              <span className="text-[10px] text-stone-500 block font-sans">Margen: {analytics.profitMarginPercent}%</span>
            </div>
            <div className="text-[10px] text-stone-600">
              Food Cost: <span className="font-bold text-stone-800">${analytics.foodCostTotal.toLocaleString('es-MX')}</span>
            </div>
          </div>

        </section>

        {/* ========================================================================= */}
        {/* 2. SECTION SUB-NAVIGATION TABS */}
        {/* ========================================================================= */}
        <div className="bg-white rounded-2xl border border-stone-200 p-1.5 shadow-xs flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            <button
              onClick={() => setActiveReportSection('sales')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                activeReportSection === 'sales'
                  ? 'bg-[#1400B9] text-white shadow-xs'
                  : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Ventas & Métodos de Pago</span>
            </button>

            <button
              onClick={() => setActiveReportSection('products')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                activeReportSection === 'products'
                  ? 'bg-[#1400B9] text-white shadow-xs'
                  : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>Rentabilidad por Producto (Ingeniería de Menú)</span>
            </button>

            <button
              onClick={() => setActiveReportSection('hours')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                activeReportSection === 'hours'
                  ? 'bg-[#1400B9] text-white shadow-xs'
                  : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Órdenes por Hora & Horas Pico</span>
            </button>

            <button
              onClick={() => setActiveReportSection('simulator')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                activeReportSection === 'simulator'
                  ? 'bg-[#1400B9] text-white shadow-xs'
                  : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Simulador de Rentabilidad & What-If</span>
            </button>
          </div>

          <div className="px-3 py-1 bg-stone-50 rounded-xl border border-stone-200 text-[11px] text-stone-500 hidden lg:flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Actualizado en tiempo real • Aguascalientes</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* VIEW 1: VENTAS & METODOS DE PAGO */}
        {/* ========================================================================= */}
        {activeReportSection === 'sales' && (
          <div className="space-y-6">
            
            {/* Top Row: Trend Chart + Peak summary */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Daily Sales Trend Chart (2 cols) */}
              <div className="lg:col-span-2 bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-stone-900 font-serif">
                      Tendencia de Ventas & Utilidad Diaria
                    </h2>
                    <p className="text-xs text-stone-500">
                      Comportamiento de ingresos brutos y margen neto durante el periodo
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="flex items-center gap-1 text-[#1400B9] font-bold">
                      <span className="w-3 h-3 rounded-full bg-[#1400B9]"></span>
                      <span>Ventas ($)</span>
                    </span>
                    <span className="flex items-center gap-1 text-emerald-600 font-bold">
                      <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                      <span>Utilidad ($)</span>
                    </span>
                  </div>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analytics.dailyTrend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#1400B9" stopOpacity={0.25}/>
                          <stop offset="95%" stopColor="#1400B9" stopOpacity={0.0}/>
                        </linearGradient>
                        <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={0.25}/>
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0.0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                      <XAxis dataKey="dayLabel" stroke="#94A3B8" fontSize={10} tickLine={false} />
                      <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} tickFormatter={(v) => `$${v}`} />
                      <Tooltip
                        formatter={(value: any) => [`$${Number(value).toLocaleString('es-MX')} MXN`, '']}
                        labelStyle={{ fontWeight: 'bold', color: '#1E293B' }}
                        contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                      />
                      <Area type="monotone" dataKey="sales" name="Ventas" stroke="#1400B9" strokeWidth={2.5} fillOpacity={1} fill="url(#colorSales)" />
                      <Area type="monotone" dataKey="profit" name="Utilidad Neta" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorProfit)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Peak Hour & Performance Highlights Card */}
              <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-amber-700 font-bold text-xs uppercase tracking-wide">
                    <Flame className="w-4 h-4" />
                    <span>Momento Cumbre de Venta</span>
                  </div>
                  <h3 className="text-xl font-black text-stone-900 font-serif mt-1">
                    {analytics.peakHourLabel}
                  </h3>
                  <p className="text-xs text-stone-500 mt-1">
                    Horario de mayor densidad de tickets y afluencia en comedor.
                  </p>
                </div>

                <div className="space-y-2.5 bg-amber-50/70 p-3.5 rounded-2xl border border-amber-200/80 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-stone-600 font-medium">Venta en Hora Pico:</span>
                    <span className="font-mono font-bold text-amber-900">${analytics.peakHourSales.toLocaleString('es-MX')} MXN</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-stone-600 font-medium">Órdenes concentradas:</span>
                    <span className="font-mono font-bold text-amber-900">{analytics.peakHourOrders} comandas</span>
                  </div>
                </div>

                {/* Top Selling Products quick banner */}
                <div className="space-y-2 pt-2 border-t border-stone-100 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500">Platillo #1 en Ventas:</span>
                    <span className="font-bold text-[#1400B9] text-right truncate max-w-[170px]">{analytics.topSellingProduct}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500">Mayor Margen $:</span>
                    <span className="font-bold text-emerald-700 text-right truncate max-w-[170px]">{analytics.mostProfitableProduct}</span>
                  </div>
                </div>

                <button
                  onClick={() => setActiveReportSection('hours')}
                  className="w-full py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <span>Ver Desglose de Horas Pico</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

              </div>

            </div>

            {/* Bottom Row: Payment Methods & Category Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Payment Methods Distribution */}
              <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-stone-900 font-serif">
                      Desglose de Métodos de Pago
                    </h3>
                    <p className="text-xs text-stone-500">
                      Distribución de pagos omnicanal (Terminal POS, QR Web, SPEI, Efectivo)
                    </p>
                  </div>
                  <div className="w-8 h-8 rounded-xl bg-[#1400B9]/10 text-[#1400B9] flex items-center justify-center">
                    <PieChartIcon className="w-4 h-4" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics.paymentBreakdown}
                          dataKey="amount"
                          nameKey="label"
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={75}
                          paddingAngle={3}
                        >
                          {analytics.paymentBreakdown.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(val: any) => [`$${Number(val).toLocaleString('es-MX')} MXN`, 'Total']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-2 text-xs">
                    {analytics.paymentBreakdown.map((pm) => (
                      <div key={pm.method} className="flex items-center justify-between p-2 rounded-xl bg-stone-50 border border-stone-100">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: pm.color }} />
                          <span className="font-bold text-stone-800">{pm.label}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-bold text-stone-900">${pm.amount.toLocaleString('es-MX')}</span>
                          <span className="text-[10px] text-stone-500 ml-1.5 font-bold">({pm.percentage}%)</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sales by Food Category */}
              <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-stone-900 font-serif">
                      Ventas por Categoría de Menú
                    </h3>
                    <p className="text-xs text-stone-500">
                      Participación de Chilaquiles, Toasts, Sandwiches, Dulces y Barra
                    </p>
                  </div>
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-700 flex items-center justify-center">
                    <Layers className="w-4 h-4" />
                  </div>
                </div>

                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.categorySales} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                      <XAxis type="number" tickFormatter={(v) => `$${v}`} stroke="#94A3B8" fontSize={10} />
                      <YAxis dataKey="categoryName" type="category" width={100} stroke="#64748B" fontSize={10} tickLine={false} />
                      <Tooltip formatter={(val: any) => [`$${Number(val).toLocaleString('es-MX')} MXN`, 'Ventas']} />
                      <Bar dataKey="sales" name="Ingresos" fill="#1400B9" radius={[0, 6, 6, 0]}>
                        {analytics.categorySales.map((entry, index) => (
                          <Cell key={`cat-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 2: RENTABILIDAD POR PRODUCTO (INGENIERIA DE MENU) */}
        {/* ========================================================================= */}
        {activeReportSection === 'products' && (
          <div className="space-y-6">
            
            {/* BCG Matrix Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              
              {/* Estrellas */}
              <button
                onClick={() => setSelectedMatrixFilter(selectedMatrixFilter === 'Estrella' ? 'all' : 'Estrella')}
                className={`p-4 rounded-2xl border text-left transition ${
                  selectedMatrixFilter === 'Estrella'
                    ? 'bg-amber-50 border-amber-400 shadow-sm ring-2 ring-amber-400'
                    : 'bg-white border-stone-200 hover:border-amber-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                    <span>⭐</span>
                    <span>Platillos Estrella</span>
                  </span>
                  <span className="text-[10px] font-bold bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded-full">
                    {analytics.productProfitability.filter(p => p.engineeringClass === 'Estrella').length}
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 mt-1">
                  Alta Popularidad & Alto Margen. Mantener calidad rigurosa e impulsar visibilidad.
                </p>
              </button>

              {/* Caballos de Batalla */}
              <button
                onClick={() => setSelectedMatrixFilter(selectedMatrixFilter === 'Caballo de Batalla' ? 'all' : 'Caballo de Batalla')}
                className={`p-4 rounded-2xl border text-left transition ${
                  selectedMatrixFilter === 'Caballo de Batalla'
                    ? 'bg-blue-50 border-blue-400 shadow-sm ring-2 ring-blue-400'
                    : 'bg-white border-stone-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                    <span>🐎</span>
                    <span>Caballos de Batalla</span>
                  </span>
                  <span className="text-[10px] font-bold bg-blue-200/80 text-blue-900 px-2 py-0.5 rounded-full">
                    {analytics.productProfitability.filter(p => p.engineeringClass === 'Caballo de Batalla').length}
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 mt-1">
                  Alta Popularidad & Margen Ajustado. Optimizar costeo de ingredientes o ajustar porción.
                </p>
              </button>

              {/* Rompecabezas */}
              <button
                onClick={() => setSelectedMatrixFilter(selectedMatrixFilter === 'Rompecabezas' ? 'all' : 'Rompecabezas')}
                className={`p-4 rounded-2xl border text-left transition ${
                  selectedMatrixFilter === 'Rompecabezas'
                    ? 'bg-purple-50 border-purple-400 shadow-sm ring-2 ring-purple-400'
                    : 'bg-white border-stone-200 hover:border-purple-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                    <span>🧩</span>
                    <span>Rompecabezas</span>
                  </span>
                  <span className="text-[10px] font-bold bg-purple-200/80 text-purple-900 px-2 py-0.5 rounded-full">
                    {analytics.productProfitability.filter(p => p.engineeringClass === 'Rompecabezas').length}
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 mt-1">
                  Baja Venta & Alto Margen. Reubicar en el menú, sugerir maridajes y degustaciones.
                </p>
              </button>

              {/* Perros */}
              <button
                onClick={() => setSelectedMatrixFilter(selectedMatrixFilter === 'Perro' ? 'all' : 'Perro')}
                className={`p-4 rounded-2xl border text-left transition ${
                  selectedMatrixFilter === 'Perro'
                    ? 'bg-rose-50 border-rose-400 shadow-sm ring-2 ring-rose-400'
                    : 'bg-white border-stone-200 hover:border-rose-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-rose-900 flex items-center gap-1.5">
                    <span>🐕</span>
                    <span>Perros / Retirada</span>
                  </span>
                  <span className="text-[10px] font-bold bg-rose-200/80 text-rose-900 px-2 py-0.5 rounded-full">
                    {analytics.productProfitability.filter(p => p.engineeringClass === 'Perro').length}
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 mt-1">
                  Baja Venta & Bajo Margen. Candidatos a reformulación o reemplazo de temporada.
                </p>
              </button>

            </div>

            {/* Filter and Search Bar for Products */}
            <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
                {/* Search */}
                <div className="relative flex-1 min-w-[180px]">
                  <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={productSearchQuery}
                    onChange={(e) => setProductSearchQuery(e.target.value)}
                    placeholder="Buscar platillo o bebida..."
                    className="w-full pl-8 pr-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#1400B9]"
                  />
                </div>

                {/* Category Filter */}
                <select
                  value={selectedCategoryFilter}
                  onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                  className="px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-700 focus:outline-none focus:ring-1 focus:ring-[#1400B9]"
                >
                  <option value="all">Todas las Categorías</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>

                {/* Sort selector */}
                <select
                  value={productSortBy}
                  onChange={(e) => setProductSortBy(e.target.value as any)}
                  className="px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-[#1400B9] focus:outline-none focus:ring-1 focus:ring-[#1400B9]"
                >
                  <option value="revenue">Ordenar por Mayor Ingreso ($)</option>
                  <option value="units">Ordenar por Más Vendidos (Uds)</option>
                  <option value="profit">Ordenar por Utilidad Bruta ($)</option>
                  <option value="margin">Ordenar por Margen Unitario (%)</option>
                </select>
              </div>

              <div className="text-stone-500 font-medium">
                Mostrando <span className="font-bold text-stone-900">{filteredProducts.length}</span> de {analytics.productProfitability.length} productos
              </div>
            </div>

            {/* Product Profitability Data Table */}
            <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase text-[10px]">
                      <th className="py-3 px-4">Producto & Matriz</th>
                      <th className="py-3 px-4">Categoría</th>
                      <th className="py-3 px-4 text-center">Unidades</th>
                      <th className="py-3 px-4 text-right">Precio Venta</th>
                      <th className="py-3 px-4 text-right">Costo (Food Cost)</th>
                      <th className="py-3 px-4 text-right">Margen Unitario</th>
                      <th className="py-3 px-4 text-right">Venta Total ($)</th>
                      <th className="py-3 px-4 text-right">Utilidad Bruta ($)</th>
                      <th className="py-3 px-4 text-center">% Ventas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredProducts.map((item) => {
                      const badgeClass =
                        item.engineeringClass === 'Estrella' ? 'bg-amber-100 text-amber-900 border-amber-300' :
                        item.engineeringClass === 'Caballo de Batalla' ? 'bg-blue-100 text-blue-900 border-blue-300' :
                        item.engineeringClass === 'Rompecabezas' ? 'bg-purple-100 text-purple-900 border-purple-300' :
                        'bg-rose-100 text-rose-900 border-rose-300';

                      return (
                        <tr key={item.productId} className="hover:bg-stone-50/80 transition">
                          <td className="py-3 px-4">
                            <div className="font-bold text-stone-900">{item.productName}</div>
                            <div className="mt-0.5">
                              <span className={`inline-flex items-center gap-1 text-[9px] font-extrabold px-2 py-0.5 rounded-md border ${badgeClass}`}>
                                <span>{item.engineeringClass === 'Estrella' ? '⭐' : item.engineeringClass === 'Caballo de Batalla' ? '🐎' : item.engineeringClass === 'Rompecabezas' ? '🧩' : '🐕'}</span>
                                <span>{item.engineeringClass}</span>
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-stone-600 font-medium">
                            {item.categoryName}
                          </td>
                          <td className="py-3 px-4 text-center font-mono font-bold text-stone-900">
                            {item.unitsSold.toLocaleString('es-MX')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-stone-700">
                            ${item.salePrice.toFixed(2)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-stone-500">
                            ${item.unitCost.toFixed(2)}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span className="font-mono font-bold text-emerald-700 block">${item.marginAmount.toFixed(2)}</span>
                            <span className="text-[10px] text-stone-400">({item.marginPercent.toFixed(1)}%)</span>
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-stone-900">
                            ${item.totalRevenue.toLocaleString('es-MX')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-black text-[#1400B9]">
                            ${item.totalProfit.toLocaleString('es-MX')}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <div className="inline-flex items-center gap-1">
                              <div className="w-12 bg-stone-200 rounded-full h-1.5 overflow-hidden">
                                <div
                                  className="bg-[#1400B9] h-1.5 rounded-full"
                                  style={{ width: `${Math.min(100, item.shareOfSales * 4)}%` }}
                                />
                              </div>
                              <span className="font-mono text-[10px] text-stone-600">{item.shareOfSales.toFixed(1)}%</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 3: ORDENES POR HORA & HORAS PICO */}
        {/* ========================================================================= */}
        {activeReportSection === 'hours' && (
          <div className="space-y-6">
            
            {/* Main Hourly Chart */}
            <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-stone-900 font-serif">
                    Distribución de Órdenes e Ingresos por Hora (07:00 – 17:00 hrs)
                  </h2>
                  <p className="text-xs text-stone-500">
                    Identificación de ventanas de saturación y capacidad operativa del brunch
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-lg bg-amber-100 text-amber-900 text-xs font-bold flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-700" />
                    <span>Peak Brunch: 10:00 AM – 1:00 PM</span>
                  </span>
                </div>
              </div>

              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.hourlyData} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                    <XAxis dataKey="displayHour" stroke="#94A3B8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      formatter={(val: any, name: any) => [
                        name === 'Ventas' ? `$${Number(val).toLocaleString('es-MX')} MXN` : val,
                        name
                      ]}
                      contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}
                    />
                    <Bar dataKey="sales" name="Ventas" fill="#1400B9" radius={[6, 6, 0, 0]}>
                      {analytics.hourlyData.map((entry, index) => (
                        <Cell key={`hour-cell-${index}`} fill={entry.isPeakHour ? '#D97706' : '#1400B9'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="flex items-center justify-center gap-6 text-xs pt-2 border-t border-stone-100">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-[#1400B9]" />
                  <span className="text-stone-700 font-medium">Horas Regulares</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-[#D97706]" />
                  <span className="text-amber-900 font-bold">Horas Pico (Peak Hours)</span>
                </span>
              </div>

            </div>

            {/* Hourly Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {analytics.hourlyData.map((h) => (
                <div
                  key={h.hour}
                  className={`p-3.5 rounded-2xl border transition ${
                    h.isPeakHour
                      ? 'bg-amber-50/80 border-amber-300 shadow-xs'
                      : 'bg-white border-stone-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-stone-800">{h.displayHour}</span>
                    {h.isPeakHour && <Flame className="w-3.5 h-3.5 text-amber-700" />}
                  </div>
                  <div className="font-mono font-black text-sm text-stone-900">
                    ${h.sales.toLocaleString('es-MX')}
                  </div>
                  <div className="text-[10px] text-stone-500 mt-1 flex justify-between">
                    <span>{h.ordersCount} comandas</span>
                    <span className="font-bold">${h.avgTicket} avg</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Kitchen and Station Operating Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs space-y-2">
                <span className="text-xs font-bold text-stone-500 uppercase">Tiempo Promedio Cocina</span>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-black text-stone-900 font-serif">
                    {analytics.operations.kitchenPrepTime > 0 ? `${analytics.operations.kitchenPrepTime} min` : '—'}
                  </span>
                </div>
                <p className="text-[11px] text-stone-500">Pedidos que solo llevan platillos de cocina (de que se piden a que quedan listos)</p>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs space-y-2">
                <span className="text-xs font-bold text-stone-500 uppercase">Tiempo Promedio Barra</span>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-black text-stone-900 font-serif">
                    {analytics.operations.barPrepTime > 0 ? `${analytics.operations.barPrepTime} min` : '—'}
                  </span>
                </div>
                <p className="text-[11px] text-stone-500">Pedidos que solo llevan bebidas de barra</p>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs space-y-2">
                <span className="text-xs font-bold text-stone-500 uppercase">Tiempo Promedio General</span>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-black text-stone-900 font-serif">
                    {analytics.operations.avgPrepTimeMinutes > 0 ? `${analytics.operations.avgPrepTimeMinutes} min` : '—'}
                  </span>
                </div>
                <p className="text-[11px] text-stone-500">Todos los pedidos, de que se piden a que quedan listos</p>
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 4: SIMULADOR FINANCIERO WHAT-IF */}
        {/* ========================================================================= */}
        {activeReportSection === 'simulator' && (
          <div className="space-y-6">
            
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-6">
              <div>
                <h2 className="text-lg font-black text-stone-900 font-serif flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#1400B9]" />
                  <span>Simulador Financiero de Rentabilidad (What-If)</span>
                </h2>
                <p className="text-xs text-stone-500 mt-1">
                  Proyecta cómo impactan las decisiones de precio, optimización de Food Cost y volumen de clientes sobre la utilidad del negocio.
                </p>
              </div>

              {/* Interactive Sliders */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-5 bg-stone-50 rounded-2xl border border-stone-200">
                
                {/* Slider 1: Ajuste de Precio Promedio */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-bold text-stone-800">Ajuste de Precio Promedio:</label>
                    <span className="font-mono font-bold text-[#1400B9] text-sm">
                      {simulatedPriceDelta >= 0 ? `+$${simulatedPriceDelta}` : `-$${Math.abs(simulatedPriceDelta)}`} MXN
                    </span>
                  </div>
                  <input
                    type="range"
                    min="-20"
                    max="30"
                    step="2"
                    value={simulatedPriceDelta}
                    onChange={(e) => setSimulatedPriceDelta(Number(e.target.value))}
                    className="w-full accent-[#1400B9] cursor-pointer"
                  />
                  <p className="text-[10px] text-stone-500">Ej. +$5 o +$10 a los platillos estrella</p>
                </div>

                {/* Slider 2: Reducción de Food Cost */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-bold text-stone-800">Reducción de Food Cost (Merma/Compras):</label>
                    <span className="font-mono font-bold text-emerald-700 text-sm">
                      -{simulatedCostReduction}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="15"
                    step="1"
                    value={simulatedCostReduction}
                    onChange={(e) => setSimulatedCostReduction(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                  <p className="text-[10px] text-stone-500">Ej. Negociar precio por volumen o estandarizar recetas</p>
                </div>

                {/* Slider 3: Aumento de Volumen */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-bold text-stone-800">Crecimiento en Comensales / Volumen:</label>
                    <span className="font-mono font-bold text-amber-700 text-sm">
                      +{simulatedVolumeIncrease}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="40"
                    step="5"
                    value={simulatedVolumeIncrease}
                    onChange={(e) => setSimulatedVolumeIncrease(Number(e.target.value))}
                    className="w-full accent-amber-600 cursor-pointer"
                  />
                  <p className="text-[10px] text-stone-500">Ej. Campaña de fin de semana o eventos brunch</p>
                </div>

              </div>

              {/* Simulation Output Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-1">
                  <span className="text-[10px] font-bold text-stone-500 uppercase">Ingresos Proyectados</span>
                  <div className="text-xl font-black text-stone-900 font-serif">
                    ${Math.round(simulationResults.projectedRevenue).toLocaleString('es-MX')} MXN
                  </div>
                  <span className="text-[10px] text-stone-500">
                    Actual: ${analytics.grossSales.toLocaleString('es-MX')}
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 space-y-1">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase">Nueva Utilidad Bruta</span>
                  <div className="text-xl font-black text-emerald-900 font-serif">
                    ${Math.round(simulationResults.projectedProfit).toLocaleString('es-MX')} MXN
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700">
                    Margen Proyectado: {simulationResults.projectedMargin.toFixed(1)}%
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#1400B9]/5 border border-[#1400B9]/20 space-y-1">
                  <span className="text-[10px] font-bold text-[#1400B9] uppercase">Ganancia Adicional Neta</span>
                  <div className="text-xl font-black text-[#1400B9] font-serif">
                    {simulationResults.profitDifference >= 0 ? `+$${Math.round(simulationResults.profitDifference).toLocaleString('es-MX')}` : `-$${Math.abs(Math.round(simulationResults.profitDifference)).toLocaleString('es-MX')}`} MXN
                  </div>
                  <span className="text-[10px] font-extrabold text-[#1400B9]">
                    {simulationResults.profitIncreasePercent >= 0 ? `+${simulationResults.profitIncreasePercent.toFixed(1)}%` : `${simulationResults.profitIncreasePercent.toFixed(1)}%`} sobre utilidad
                  </span>
                </div>
              </div>

              {/* Reset simulator button */}
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setSimulatedPriceDelta(0);
                    setSimulatedCostReduction(0);
                    setSimulatedVolumeIncrease(0);
                  }}
                  className="px-4 py-2 bg-stone-100 hover:bg-stone-200 rounded-xl text-xs font-bold text-stone-700 transition cursor-pointer"
                >
                  Restablecer Simulador
                </button>
              </div>

            </div>

          </div>
        )}

      </main>
    </div>
  );
};
