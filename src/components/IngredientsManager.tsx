import React, { useState } from 'react';
import { InventoryItem, PackageType } from '../types';
import { calculateInventoryItemUnitCost } from '../utils/costingCalculator';
import {
  Boxes,
  Plus,
  Edit2,
  Trash2,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Tag,
  Search,
  Scale,
  RefreshCw,
  Sparkles,
  Info,
  X,
  Check
} from 'lucide-react';

interface IngredientsManagerProps {
  inventory: InventoryItem[];
  onUpdateInventoryItem: (id: string, updatedFields: Partial<InventoryItem>) => void;
  onAddInventoryItem: (newItem: Omit<InventoryItem, 'id'> & { id?: string }) => void;
  onDeleteInventoryItem?: (id: string) => void;
  onUpdateStock?: (id: string, newStock: number) => void;
}

const CATEGORIES = [
  'Todas',
  'Panadería',
  'Harinas & Masas',
  'Lácteos & Huevos',
  'Cafetería & Polvos',
  'Frutas & Verduras',
  'Proteínas',
  'Salsas',
  'Empaques'
];

export const IngredientsManager: React.FC<IngredientsManagerProps> = ({
  inventory,
  onUpdateInventoryItem,
  onAddInventoryItem,
  onDeleteInventoryItem,
  onUpdateStock
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modal State for Add / Edit Insumo
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Harinas & Masas');
  const [packageType, setPackageType] = useState<PackageType>('saco');
  const [packageCost, setPackageCost] = useState('28.00');
  const [packageContent, setPackageContent] = useState('1000');
  const [packageUnit, setPackageUnit] = useState<'gr' | 'ml' | 'rebanada' | 'pza' | 'kg' | 'lt'>('gr');
  const [approxPiecesPerPackage, setApproxPiecesPerPackage] = useState('');
  const [yieldPercent, setYieldPercent] = useState('100');
  const [currentStock, setCurrentStock] = useState('10');
  const [minStock, setMinStock] = useState('2');

  // Quick edit stock inline
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [quickStockVal, setQuickStockVal] = useState('');

  // Notification Toast
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const openAddModal = () => {
    setEditingItem(null);
    setName('');
    setCategory('Panadería');
    setPackageType('caja');
    setPackageCost('56.00');
    setPackageContent('16');
    setPackageUnit('rebanada');
    setApproxPiecesPerPackage('');
    setYieldPercent('100');
    setCurrentStock('10');
    setMinStock('2');
    setIsModalOpen(true);
  };

  const openEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    setName(item.name);
    setCategory(item.category || 'Harinas & Masas');
    setPackageType(item.packageType || 'kg');
    setPackageCost((item.packageCost || item.costPerUnit || 0).toString());
    setPackageContent((item.packageContent || 1).toString());
    setPackageUnit((item.packageUnit as any) || (item.unit === 'kg' ? 'gr' : item.unit === 'lt' ? 'ml' : item.unit) || 'pza');
    setApproxPiecesPerPackage(item.approxPiecesPerPackage ? item.approxPiecesPerPackage.toString() : '');
    setYieldPercent((item.yieldPercent || 100).toString());
    setCurrentStock(item.currentStock.toString());
    setMinStock(item.minStock.toString());
    setIsModalOpen(true);
  };

  const handleSaveInsumo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Ingresa el nombre del insumo');
      return;
    }

    const pkgCostNum = parseFloat(packageCost) || 0;
    const pkgContentNum = parseFloat(packageContent) || 1;
    const approxPiecesNum = parseFloat(approxPiecesPerPackage);
    const yieldNum = parseFloat(yieldPercent) || 100;
    const stockNum = parseFloat(currentStock) || 0;
    const minStockNum = parseFloat(minStock) || 0;

    const baseUnitCost = pkgCostNum / pkgContentNum;
    const realCost = baseUnitCost / (yieldNum / 100);

    const payload: Partial<InventoryItem> = {
      name: name.trim(),
      category,
      packageType,
      packageCost: pkgCostNum,
      packageContent: pkgContentNum,
      packageUnit,
      approxPiecesPerPackage: !isNaN(approxPiecesNum) && approxPiecesNum > 0 ? approxPiecesNum : undefined,
      unit: (packageUnit === 'gr' ? 'kg' : packageUnit === 'ml' ? 'lt' : packageUnit) as any,
      costPerUnit: baseUnitCost,
      yieldPercent: yieldNum,
      realCostPerUnit: realCost,
      currentStock: stockNum,
      minStock: minStockNum
    };

    if (editingItem) {
      onUpdateInventoryItem(editingItem.id, payload);
      showToast(`Insumo "${name}" actualizado. Se recalcularon los platillos que lo utilizan.`);
    } else {
      onAddInventoryItem(payload as any);
      showToast(`Nuevo insumo "${name}" agregado al catálogo.`);
    }

    setIsModalOpen(false);
  };

  const filteredInventory = inventory.filter((item) => {
    const matchesCat = selectedCategory === 'Todas' || item.category === selectedCategory;
    const matchesQuery = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  return (
    <div className="space-y-6">

      {/* TOAST */}
      {toastMsg && (
        <div className="fixed top-16 right-6 z-50 bg-[#1400B9] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 text-xs font-bold animate-in slide-in-from-top-4">
          <CheckCircle className="w-5 h-5 text-emerald-300" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* HEADER & FILTERS */}
      <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <span className="text-[10px] font-bold text-[#1400B9] uppercase tracking-wider block">
              GESTIÓN DE COSTOS DE MATERIA PRIMA
            </span>
            <h3 className="font-serif font-black text-xl text-stone-900">
              Catálogo de Insumos & Presentaciones de Compra
            </h3>
            <p className="text-xs text-stone-500">
              Configura costos por caja, saco, garrafa, bote o kilo, piezas por paquete y porcentaje de merma.
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Buscar insumo..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-300 text-xs focus:outline-hidden focus:ring-2 focus:ring-[#1400B9]"
              />
            </div>
            <button
              onClick={openAddModal}
              className="py-2 px-4 rounded-xl bg-[#1400B9] hover:bg-[#100096] text-white font-bold text-xs flex items-center gap-1.5 shadow-md cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Insumo</span>
            </button>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                selectedCategory === cat
                  ? 'bg-stone-900 text-white shadow-2xs'
                  : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* INVENTORY TABLE */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xl overflow-hidden p-6 space-y-4">
        <div className="overflow-x-auto rounded-2xl border border-stone-200">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-stone-100 text-stone-700 font-bold uppercase tracking-wider border-b border-stone-200">
                <th className="p-3">Insumo / Materia Prima</th>
                <th className="p-3">Categoría</th>
                <th className="p-3">Presentación de Compra</th>
                <th className="p-3">Costo Unitario Base</th>
                <th className="p-3">Aprovechamiento / Merma</th>
                <th className="p-3">Costo Real Limpio</th>
                <th className="p-3">Stock Actual</th>
                <th className="p-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-stone-500">
                    <div className="max-w-md mx-auto space-y-3">
                      <div className="w-12 h-12 bg-[#1400B9]/10 text-[#1400B9] rounded-2xl flex items-center justify-center mx-auto">
                        <Boxes className="w-6 h-6" />
                      </div>
                      <h4 className="font-bold text-stone-900 text-sm">No hay insumos registrados aún</h4>
                      <p className="text-xs text-stone-500">
                        Comienza a registrar las materias primas que compras con tus proveedores (Harinas por saco, Panes por caja, Leche por garrafa, Huevos por cono, Frutas y Verduras por kg).
                      </p>
                      <button
                        type="button"
                        onClick={openAddModal}
                        className="py-2.5 px-5 rounded-xl bg-[#1400B9] hover:bg-[#100096] text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-md cursor-pointer transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>+ Registrar Mi Primer Insumo de Compra</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredInventory.map((item) => {
                  const { baseUnitCost, realUnitCost } = calculateInventoryItemUnitCost(item);
                  const pkgType = item.packageType || 'pza';
                  const pkgCost = item.packageCost ?? item.costPerUnit;
                  const pkgContent = item.packageContent ?? 1;
                  const pkgUnit = item.packageUnit || item.unit;
                  const yieldPct = item.yieldPercent || 100;
                  const isLowStock = item.currentStock <= item.minStock;

                  return (
                    <tr key={item.id} className="hover:bg-stone-50 transition-colors">
                      {/* Name */}
                      <td className="p-3">
                        <span className="font-bold text-stone-900 block text-xs">{item.name}</span>
                        <span className="text-[10px] text-stone-400 font-mono">ID: {item.id}</span>
                      </td>

                      {/* Category */}
                      <td className="p-3">
                        <span className="text-[10px] font-bold bg-stone-100 text-stone-700 px-2 py-0.5 rounded-full">
                          {item.category}
                        </span>
                      </td>

                      {/* Purchase Presentation */}
                      <td className="p-3">
                        <span className="font-bold text-stone-800 capitalize">
                          {pkgType} de {pkgContent} {pkgUnit}s
                        </span>
                        <span className="text-[11px] text-stone-500 font-mono block">
                          ${pkgCost.toFixed(2)} MXN / {pkgType}
                        </span>
                      </td>

                      {/* Base Unit Cost */}
                      <td className="p-3 font-mono text-stone-700 font-semibold text-xs">
                        ${baseUnitCost.toFixed(4)} / {pkgUnit}
                      </td>

                      {/* Yield / Merma */}
                      <td className="p-3">
                        <span className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                          yieldPct === 100
                            ? 'bg-stone-100 text-stone-700'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {yieldPct}%
                        </span>
                        {yieldPct < 100 && (
                          <span className="text-[10px] text-stone-400 block font-medium">
                            {100 - yieldPct}% merma
                          </span>
                        )}
                      </td>

                      {/* Real Clean Cost */}
                      <td className="p-3 font-mono font-black text-[#1400B9] text-xs">
                        ${realUnitCost.toFixed(4)} / {pkgUnit}
                      </td>

                      {/* Current Stock */}
                      <td className="p-3 font-mono">
                        {editingStockId === item.id ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              value={quickStockVal}
                              onChange={(e) => setQuickStockVal(e.target.value)}
                              className="w-16 p-1 rounded border border-stone-300 text-xs font-bold bg-white"
                            />
                            <button
                              onClick={() => {
                                const val = parseFloat(quickStockVal);
                                if (!isNaN(val) && onUpdateStock) {
                                  onUpdateStock(item.id, val);
                                }
                                setEditingStockId(null);
                              }}
                              className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div
                            onClick={() => {
                              setEditingStockId(item.id);
                              setQuickStockVal(item.currentStock.toString());
                            }}
                            className="cursor-pointer group flex items-center gap-1.5"
                            title="Haz clic para ajustar stock"
                          >
                            <span className={`font-bold ${isLowStock ? 'text-rose-600' : 'text-stone-800'}`}>
                              {item.currentStock} {item.unit}
                            </span>
                            {isLowStock && (
                              <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                            )}
                          </div>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => openEditModal(item)}
                            className="p-1.5 text-[#1400B9] hover:bg-[#1400B9]/10 rounded-lg transition-colors cursor-pointer"
                            title="Editar insumo o precio de compra"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          {onDeleteInventoryItem && (
                            <button
                              onClick={() => {
                                if (confirm(`¿Eliminar el insumo "${item.name}"?`)) {
                                  onDeleteInventoryItem(item.id);
                                }
                              }}
                              className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title="Eliminar insumo"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Informative footer */}
        <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200 flex items-start gap-2.5 text-xs text-stone-600">
          <Info className="w-4 h-4 text-[#1400B9] shrink-0 mt-0.5" />
          <p>
            <span className="font-bold text-stone-800">Recálculo automático de costos:</span> Cuando cambies el precio de compra de la leche, las frutas, verduras o polvos saborizantes, el sistema recalculará en tiempo real el Food Cost y la ganancia neta de cada platillo del menú que los utilice.
          </p>
        </div>
      </div>

      {/* ADD / EDIT INSUMO MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-lg border border-stone-200 shadow-2xl overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-200">
            
            <div className="p-5 border-b border-stone-200 flex justify-between items-center bg-[#FAF8F5]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-[#1400B9]/10 text-[#1400B9] flex items-center justify-center">
                  <Boxes className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-black text-lg text-stone-900">
                    {editingItem ? 'Editar Insumo / Materia Prima' : 'Registrar Nuevo Insumo'}
                  </h3>
                  <p className="text-xs text-stone-500">
                    Define la presentación de compra, piezas por paquete y merma
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-200 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveInsumo} className="p-6 space-y-4 text-xs">
              
              <div className="space-y-1">
                <label className="font-bold text-stone-800">Nombre del Insumo *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Harina de Trigo, Pan de Masa Madre, Fresa Fresca..."
                  className="w-full p-2.5 rounded-xl border border-stone-300 font-medium text-xs focus:ring-2 focus:ring-[#1400B9]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-stone-800">Categoría</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-stone-300 bg-white font-medium text-xs"
                  >
                    {CATEGORIES.filter((c) => c !== 'Todas').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-800">Tipo de Presentación</label>
                  <select
                    value={packageType}
                    onChange={(e) => setPackageType(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-stone-300 bg-white font-medium text-xs capitalize"
                  >
                    <option value="caja">Caja / Paquete</option>
                    <option value="saco">Saco / Bulto</option>
                    <option value="garrafa">Garrafa</option>
                    <option value="bote">Bote / Lata</option>
                    <option value="bolsa">Bolsa</option>
                    <option value="cono">Cono de Huevo</option>
                    <option value="kg">Por Kilo</option>
                    <option value="lt">Por Litro</option>
                    <option value="pza">Por Pieza</option>
                  </select>
                </div>
              </div>

              {/* Package cost & content */}
              <div className="bg-[#FAF8F5] p-3.5 rounded-2xl border border-stone-200 space-y-3">
                <span className="font-bold text-[11px] text-[#1400B9] uppercase tracking-wider block">
                  DATOS DE COMPRA CON PROVEEDOR
                </span>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-stone-800">Costo Total Compra ($) *</label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-2.5 font-bold text-stone-400">$</span>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        required
                        value={packageCost}
                        onChange={(e) => setPackageCost(e.target.value)}
                        className="w-full pl-6 p-2 rounded-xl border border-stone-300 font-mono font-bold bg-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-stone-800">Contenido / Cantidad *</label>
                    <div className="flex gap-1.5">
                      <input
                        type="number"
                        step="any"
                        min="0"
                        required
                        value={packageContent}
                        onChange={(e) => setPackageContent(e.target.value)}
                        placeholder="Ej. 16, 1000..."
                        className="w-20 p-2 rounded-xl border border-stone-300 font-mono font-bold bg-white"
                      />
                      <select
                        value={packageUnit}
                        onChange={(e) => setPackageUnit(e.target.value as any)}
                        className="flex-1 p-2 rounded-xl border border-stone-300 bg-white font-bold text-xs"
                      >
                        <option value="rebanada">Rebanadas</option>
                        <option value="gr">Gramos (gr)</option>
                        <option value="ml">Mililitros (ml)</option>
                        <option value="pza">Piezas (pza)</option>
                        <option value="kg">Kilos (kg)</option>
                        <option value="lt">Litros (lt)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Optional Approx Pieces per package */}
                <div className="space-y-1">
                  <label className="font-bold text-stone-700 text-[11px]">
                    Equivalencia aprox. en piezas (opcional — ej. si compras por kilo, ¿cuántos huevos o piezas trae?):
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={approxPiecesPerPackage}
                    onChange={(e) => setApproxPiecesPerPackage(e.target.value)}
                    placeholder="Ej. 16 huevos por kilo, 18 piezas por caja..."
                    className="w-full p-2 rounded-xl border border-stone-300 font-mono text-xs bg-white"
                  />
                </div>

                {/* Live Preview of Unit Cost */}
                <div className="p-2.5 bg-white rounded-xl border border-stone-200 flex flex-wrap justify-between items-center gap-2 text-xs">
                  <span className="text-stone-500 font-medium">Costo unitario calculado:</span>
                  <div className="text-right">
                    <span className="font-mono font-black text-[#1400B9] block">
                      ${((parseFloat(packageCost) || 0) / (parseFloat(packageContent) || 1)).toFixed(4)} por {packageUnit}
                    </span>
                    {parseFloat(approxPiecesPerPackage) > 0 && (
                      <span className="font-mono font-bold text-emerald-700 text-[11px] block">
                        ${((parseFloat(packageCost) || 0) / parseFloat(approxPiecesPerPackage)).toFixed(2)} aprox. por pieza ({approxPiecesPerPackage} pzas)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Yield & Merma */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-stone-800">% Aprovechamiento (Rendimiento)</label>
                  <div className="relative">
                    <input
                      type="number"
                      step="any"
                      min="1"
                      max="100"
                      value={yieldPercent}
                      onChange={(e) => setYieldPercent(e.target.value)}
                      className="w-full pr-7 p-2 rounded-xl border border-stone-300 font-mono font-bold bg-white"
                    />
                    <span className="absolute right-2.5 top-2 font-bold text-stone-400">%</span>
                  </div>
                  <span className="text-[10px] text-stone-400 block">
                    (Ej. Fresa 85%, Aguacate 75%, Harina 100%)
                  </span>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-800">Stock Actual</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={currentStock}
                    onChange={(e) => setCurrentStock(e.target.value)}
                    className="w-full p-2 rounded-xl border border-stone-300 font-mono font-bold bg-white"
                  />
                  <span className="text-[10px] text-stone-400 block">
                    Alerta si baja de {minStock} unidades
                  </span>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="pt-4 border-t border-stone-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 font-bold hover:bg-stone-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#1400B9] hover:bg-[#100096] text-white font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingItem ? 'Guardar Cambios' : 'Registrar Insumo'}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
