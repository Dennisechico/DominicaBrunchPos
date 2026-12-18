import React, { useState } from 'react';
import { InventoryItem, Product, Category, RecipeItem } from '../types';
import { INITIAL_CATEGORIES } from '../data/initialData';
import { DishCostingManager } from './DishCostingManager';
import { IngredientsManager } from './IngredientsManager';
import { ProductEditModal } from './ProductEditModal';
import type { RecetarioResumen } from '../utils/importRecetario';
import {
  Boxes,
  Calculator,
  PieChart,
  AlertTriangle,
  ArrowDownRight,
  TrendingUp,
  Plus,
  RefreshCw,
  Info,
  CheckCircle,
  HelpCircle,
  UtensilsCrossed,
  Tag,
  Trash2,
  Edit,
  Camera,
  Layers,
  Sparkles,
  Scale
} from 'lucide-react';

interface InventoryAppProps {
  inventory: InventoryItem[];
  products: Product[];
  categories?: Category[];
  onUpdateStock: (inventoryId: string, newStock: number) => void;
  onUpdateInventoryItem?: (inventoryId: string, updatedFields: Partial<InventoryItem>) => void;
  onAddInventoryItem?: (newItem: Omit<InventoryItem, 'id'> & { id?: string }) => void;
  onDeleteInventoryItem?: (inventoryId: string) => void;
  onAddProduct?: (newProduct: Omit<Product, 'id'> & { id?: string }) => void;
  onUpdateProduct?: (id: string, updatedFields: Partial<Product>) => void;
  onDeleteProduct?: (id: string) => void;
  onUpdateRecipe?: (productId: string, newRecipe: RecipeItem[], isOriginal?: boolean, recipeYieldPortions?: number) => void;
  onClearAllData?: () => void;
  onLoadSampleTemplates?: () => void;
  onImportRecetario?: () => RecetarioResumen;
}

export const InventoryApp: React.FC<InventoryAppProps> = ({
  inventory,
  products,
  categories = INITIAL_CATEGORIES,
  onUpdateStock,
  onUpdateInventoryItem,
  onAddInventoryItem,
  onDeleteInventoryItem,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateRecipe,
  onClearAllData,
  onLoadSampleTemplates,
  onImportRecetario
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'costing' | 'catalog' | 'ingredients' | 'matrix' | 'stock'>('costing');
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [tempStockValue, setTempStockValue] = useState<string>('');

  // Product Edit / Create Modal State
  const [isProductModalOpen, setIsProductModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Success Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleStartEditStock = (item: InventoryItem) => {
    setEditingStockId(item.id);
    setTempStockValue(item.currentStock.toString());
  };

  const handleSaveStock = (id: string) => {
    const val = parseFloat(tempStockValue);
    if (!isNaN(val)) {
      onUpdateStock(id, val);
      showToast('Nivel de stock actualizado.');
    }
    setEditingStockId(null);
  };

  const handleOpenCreateProduct = () => {
    setEditingProduct(null);
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setIsProductModalOpen(true);
  };

  const handleSaveProductModal = (productData: Omit<Product, 'id'> & { id?: string }) => {
    if (editingProduct && onUpdateProduct) {
      onUpdateProduct(editingProduct.id, productData);
      showToast(`Platillo "${productData.name}" actualizado exitosamente.`);
    } else if (onAddProduct) {
      onAddProduct(productData);
      showToast(`Nuevo platillo "${productData.name}" agregado al menú.`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 font-sans">
      
      {/* GLOBAL TOAST */}
      {toastMessage && (
        <div className="fixed top-16 right-6 z-50 bg-[#1400B9] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 text-xs font-bold animate-in slide-in-from-top-4">
          <CheckCircle className="w-5 h-5 text-emerald-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl border border-stone-200 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#1400B9] bg-[#1400B9]/10 px-2.5 py-0.5 rounded-full">
              SISTEMA DE GESTIÓN & COSTEO BOM
            </span>
            <span className="text-xs text-stone-400 font-mono">Dominica Brunch</span>
          </div>
          <h1 className="font-serif font-black text-2xl text-stone-900 tracking-tight">
            Ingeniería de Insumos, Escandallo & Rentabilidad Neta
          </h1>
          <p className="text-xs text-stone-500 max-w-2xl">
            Calcula costos por kg, por caja y rebanadas. Formula porciones por lote (ej. 1kg harina = 6 waffles), compara Receta Original vs. En Uso y sube fotos reales de tus platillos terminados.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <button
            onClick={handleOpenCreateProduct}
            className="py-2.5 px-4 bg-[#1400B9] hover:bg-[#100096] text-white rounded-2xl font-bold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>+ Nuevo Platillo</span>
          </button>

          {onImportRecetario && (
            <button
              onClick={() => {
                if (
                  confirm(
                    '¿Cargar el recetario de Dominica?\n\nSe actualizan precios, recetas y costos de los platillos que ya tienes (sin tocar sus fotos) y se agregan las bebidas y platillos que faltan, con sus insumos.'
                  )
                ) {
                  const r = onImportRecetario();
                  const faltan = r.insumosSinPrecio.length
                    ? `\n\nInsumos sin precio (captúralos en Insumos): ${r.insumosSinPrecio.join(', ')}.`
                    : '';
                  alert(
                    `Recetario cargado.\n\n${r.actualizados.length} platillos actualizados y ${r.nuevos.length} nuevos.\n${r.insumosNuevos} insumos nuevos y ${r.insumosActualizados} actualizados.${faltan}`
                  );
                  showToast('Recetario de Dominica cargado.');
                }
              }}
              className="py-2.5 px-4 bg-white hover:bg-[#1400B9]/5 text-[#1400B9] border border-[#1400B9]/30 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              title="Carga precios, recetas e insumos del recetario de Dominica"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Importar recetario</span>
            </button>
          )}

          {onClearAllData && (
            <button
              onClick={() => {
                if (confirm('¿Deseas eliminar toda la información de prueba para empezar de cero con tus datos reales?')) {
                  onClearAllData();
                  showToast('Sistema reiniciado desde cero. Listo para cargar datos reales.');
                }
              }}
              className="py-2.5 px-4 bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              title="Borrar todo para empezar de cero"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Empezar de Cero</span>
            </button>
          )}

          {products.length === 0 && onLoadSampleTemplates && (
            <button
              onClick={() => {
                if (confirm('¿Deseas cargar la plantilla de ejemplo de platillos e insumos de Dominica Brunch?')) {
                  onLoadSampleTemplates();
                  showToast('Plantilla de ejemplo cargada.');
                }
              }}
              className="py-2.5 px-3.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              title="Cargar catálogo de ejemplo para referencia"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Plantilla Ejemplo</span>
            </button>
          )}
        </div>
      </div>

      {/* NAVIGATION SUBTABS */}
      <div className="flex border-b border-stone-200 overflow-x-auto scrollbar-none gap-2">
        
        {/* Tab 1: Escandallo & Costeo BOM */}
        <button
          onClick={() => setActiveSubTab('costing')}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-bold text-xs uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'costing'
              ? 'border-[#1400B9] text-[#1400B9] bg-white rounded-t-2xl shadow-2xs'
              : 'border-transparent text-stone-500 hover:text-stone-900'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Escandallo & Costeo BOM</span>
        </button>

        {/* Tab 2: Catálogo & Edición */}
        <button
          onClick={() => setActiveSubTab('catalog')}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-bold text-xs uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'catalog'
              ? 'border-[#1400B9] text-[#1400B9] bg-white rounded-t-2xl shadow-2xs'
              : 'border-transparent text-stone-500 hover:text-stone-900'
          }`}
        >
          <UtensilsCrossed className="w-4 h-4" />
          <span>Catálogo & Fotos Reales</span>
          <span className="text-[10px] bg-stone-200 text-stone-700 px-1.5 py-0.5 rounded-full font-mono">
            {products.length}
          </span>
        </button>

        {/* Tab 3: Insumos & Presentaciones */}
        <button
          onClick={() => setActiveSubTab('ingredients')}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-bold text-xs uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'ingredients'
              ? 'border-[#1400B9] text-[#1400B9] bg-white rounded-t-2xl shadow-2xs'
              : 'border-transparent text-stone-500 hover:text-stone-900'
          }`}
        >
          <Boxes className="w-4 h-4" />
          <span>Insumos & Presentaciones (Kg/Caja)</span>
          <span className="text-[10px] bg-stone-200 text-stone-700 px-1.5 py-0.5 rounded-full font-mono">
            {inventory.length}
          </span>
        </button>

        {/* Tab 4: Stock Físico */}
        <button
          onClick={() => setActiveSubTab('stock')}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-bold text-xs uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'stock'
              ? 'border-[#1400B9] text-[#1400B9] bg-white rounded-t-2xl shadow-2xs'
              : 'border-transparent text-stone-500 hover:text-stone-900'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Control de Stock Físico</span>
        </button>

        {/* Tab 5: Matriz BCG */}
        <button
          onClick={() => setActiveSubTab('matrix')}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-bold text-xs uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'matrix'
              ? 'border-[#1400B9] text-[#1400B9] bg-white rounded-t-2xl shadow-2xs'
              : 'border-transparent text-stone-500 hover:text-stone-900'
          }`}
        >
          <PieChart className="w-4 h-4" />
          <span>Ingeniería de Menú (BCG)</span>
        </button>
      </div>

      {/* SUBTAB 1: ESCANDALLO & COSTEO BOM */}
      {activeSubTab === 'costing' && (
        <DishCostingManager
          products={products}
          inventory={inventory}
          onUpdateProduct={onUpdateProduct || (() => {})}
          onUpdateRecipe={onUpdateRecipe || (() => {})}
          onOpenEditDishModal={handleOpenEditProduct}
          onAddInventoryItem={onAddInventoryItem}
        />
      )}

      {/* SUBTAB 2: CATÁLOGO & FOTOS REALES */}
      {activeSubTab === 'catalog' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-stone-200 pb-4">
              <div>
                <span className="text-xs font-bold text-[#1400B9] uppercase tracking-wider">
                  CATÁLOGO INTEGRAL DEL MENÚ
                </span>
                <h3 className="font-serif font-black text-xl text-stone-900">
                  Platillos Activos, Costos Reales & Fotos Terminadas
                </h3>
                <p className="text-xs text-stone-500">
                  Haz clic en "Editar Platillo" para subir una foto real desde tu dispositivo o ajustar precio y modificadores.
                </p>
              </div>

              <button
                onClick={handleOpenCreateProduct}
                className="py-2 px-4 rounded-xl bg-[#1400B9] hover:bg-[#100096] text-white font-bold text-xs flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Agregar Platillo</span>
              </button>
            </div>

            {/* Grid of Dishes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {products.map((p) => {
                const foodCostRatio = p.price > 0 ? (p.cost / p.price) * 100 : 0;
                const grossProfit = p.price - p.cost;
                const categoryObj = categories.find((c) => c.id === p.categoryId);
                const hasRecipe = p.recipe && p.recipe.length > 0;

                return (
                  <div
                    key={p.id}
                    className="bg-[#FAF8F5] rounded-3xl border border-stone-200 p-4 space-y-3 flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden group"
                  >
                    {/* Top Image & Badges */}
                    <div className="relative w-full h-44 rounded-2xl overflow-hidden bg-stone-200">
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=600&auto=format&fit=crop&q=80';
                        }}
                      />
                      <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                        <span className="text-[10px] font-black bg-[#1400B9] text-white px-2 py-0.5 rounded-full shadow-2xs">
                          {p.engineeringCategory || 'Estrella'}
                        </span>
                        <span className="text-[10px] font-bold bg-white/90 text-stone-800 backdrop-blur-xs px-2 py-0.5 rounded-full shadow-2xs">
                          {categoryObj?.name || 'Menú'}
                        </span>
                      </div>

                      {/* Photo Upload Shortcut Button on Image */}
                      <button
                        onClick={() => handleOpenEditProduct(p)}
                        className="absolute bottom-2.5 right-2.5 p-2 bg-white/90 hover:bg-white text-[#1400B9] rounded-xl shadow-md flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer"
                        title="Subir o cambiar foto real del platillo"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Foto</span>
                      </button>
                    </div>

                    {/* Content */}
                    <div className="space-y-2 flex-1">
                      <div className="flex justify-between items-start">
                        <h4 className="font-serif font-black text-base text-stone-900 leading-snug">
                          {p.name}
                        </h4>
                        <span className="font-mono font-black text-lg text-stone-900 ml-2 shrink-0">
                          ${p.price.toFixed(2)}
                        </span>
                      </div>

                      <p className="text-xs text-stone-500 line-clamp-2">
                        {p.description}
                      </p>

                      {/* Costing breakdown pills */}
                      <div className="grid grid-cols-3 gap-2 bg-white p-2.5 rounded-xl border border-stone-200 text-center font-mono">
                        <div>
                          <span className="text-[9px] text-stone-400 block font-bold uppercase">Food Cost</span>
                          <span className="font-bold text-stone-700">${p.cost.toFixed(2)}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-stone-400 block font-bold uppercase">% FC</span>
                          <span className={`font-bold ${foodCostRatio <= 30 ? 'text-emerald-600' : 'text-amber-600'}`}>
                            {foodCostRatio.toFixed(1)}%
                          </span>
                        </div>
                        <div>
                          <span className="text-[9px] text-stone-400 block font-bold uppercase">G. Bruta</span>
                          <span className="font-bold text-stone-900">${grossProfit.toFixed(2)}</span>
                        </div>
                      </div>

                      {/* Recipe status */}
                      <div className="flex items-center justify-between text-[11px] text-stone-600 pt-1">
                        <span className="flex items-center gap-1">
                          <Boxes className="w-3.5 h-3.5 text-[#1400B9]" />
                          <span>
                            {hasRecipe
                              ? `${p.recipe?.length} insumos formulados`
                              : 'Sin escandallo detallado'}
                          </span>
                        </span>
                        {p.optionGroups && p.optionGroups.length > 0 && (
                          <span className="text-stone-400 font-medium">
                            {p.optionGroups.length} extras
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Bottom Actions */}
                    <div className="pt-2 border-t border-stone-200 flex justify-between items-center gap-2">
                      <button
                        onClick={() => {
                          setActiveSubTab('costing');
                        }}
                        className="text-xs text-[#1400B9] font-bold flex items-center gap-1 hover:underline"
                      >
                        <Calculator className="w-3.5 h-3.5" />
                        <span>Ver Costeo BOM</span>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEditProduct(p)}
                          className="py-1 px-3 bg-white hover:bg-stone-100 border border-stone-300 rounded-xl font-bold text-xs text-stone-700 flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Edit className="w-3.5 h-3.5 text-[#1400B9]" />
                          <span>Editar</span>
                        </button>

                        {onDeleteProduct && (
                          <button
                            onClick={() => {
                              if (confirm(`¿Deseas eliminar "${p.name}" del menú?`)) {
                                onDeleteProduct(p.id);
                                showToast(`Platillo "${p.name}" eliminado.`);
                              }
                            }}
                            className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                            title="Eliminar platillo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: INSUMOS & PRESENTACIONES */}
      {activeSubTab === 'ingredients' && (
        <IngredientsManager
          inventory={inventory}
          onUpdateInventoryItem={onUpdateInventoryItem || (() => {})}
          onAddInventoryItem={onAddInventoryItem || (() => {})}
          onDeleteInventoryItem={onDeleteInventoryItem}
          onUpdateStock={onUpdateStock}
        />
      )}

      {/* SUBTAB 4: CONTROL DE STOCK FÍSICO */}
      {activeSubTab === 'stock' && (
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-stone-200 pb-4">
            <div>
              <span className="text-xs font-bold text-[#1400B9] uppercase tracking-wider">
                CONTROL DE EXISTENCIAS
              </span>
              <h3 className="font-serif font-black text-xl text-stone-900">
                Inventario Físico & Puntos de Reorden
              </h3>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-stone-200">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-stone-100 text-stone-700 font-bold uppercase tracking-wider border-b border-stone-200">
                  <th className="p-3">Insumo</th>
                  <th className="p-3">Categoría</th>
                  <th className="p-3">Stock Actual</th>
                  <th className="p-3">Stock Mínimo</th>
                  <th className="p-3">Estado</th>
                  <th className="p-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {inventory.map((item) => {
                  const isLow = item.currentStock <= item.minStock;
                  const isEditing = editingStockId === item.id;

                  return (
                    <tr key={item.id} className="hover:bg-stone-50">
                      <td className="p-3 font-bold text-stone-900">{item.name}</td>
                      <td className="p-3 text-stone-500">{item.category}</td>
                      <td className="p-3 font-mono">
                        {isEditing ? (
                          <input
                            type="number"
                            step="any"
                            min="0"
                            value={tempStockValue}
                            onChange={(e) => setTempStockValue(e.target.value)}
                            className="w-20 p-1 border rounded font-mono font-bold"
                          />
                        ) : (
                          <span className="font-bold">
                            {item.currentStock} {item.unit}
                          </span>
                        )}
                      </td>
                      <td className="p-3 font-mono text-stone-500">
                        {item.minStock} {item.unit}
                      </td>
                      <td className="p-3">
                        {isLow ? (
                          <span className="px-2 py-0.5 rounded-full font-bold bg-rose-100 text-rose-700 text-[10px]">
                            Reorden Urgente
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-700 text-[10px]">
                            Óptimo
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        {isEditing ? (
                          <button
                            onClick={() => handleSaveStock(item.id)}
                            className="px-2.5 py-1 bg-[#1400B9] text-white rounded font-bold text-xs"
                          >
                            Guardar
                          </button>
                        ) : (
                          <button
                            onClick={() => handleStartEditStock(item)}
                            className="px-2.5 py-1 border border-stone-300 rounded font-bold text-xs hover:bg-stone-100"
                          >
                            Ajustar
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 5: MATRIZ BCG */}
      {activeSubTab === 'matrix' && (
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-6">
          <div>
            <span className="text-xs font-bold text-[#1400B9] uppercase tracking-wider">
              INGENIERÍA DE MENÚ - MATRIZ BCG RECEPTIVA
            </span>
            <h3 className="font-serif font-black text-xl text-stone-900">
              Clasificación de Productos por Volumen de Venta y Margen de Contribución
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              Evaluación continua para maximizar la rentabilidad sin deteriorar la percepción del consumidor.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* ESTRELLAS */}
            <div className="bg-emerald-50/80 border-2 border-emerald-300 rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-serif font-bold text-emerald-900 text-lg flex items-center gap-2">
                  ⭐ ESTRELLAS
                </span>
                <span className="text-[10px] font-bold bg-emerald-600 text-white px-2.5 py-0.5 rounded-full">
                  Alta Popularidad + Alto Margen
                </span>
              </div>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Combinan alta demanda del comensal y margen elevado. Requieren mantener estrictamente la estandarización de la receta.
              </p>
              <div className="bg-white/80 p-3 rounded-2xl space-y-1 text-xs">
                <p className="font-bold text-emerald-950">Platillos en esta categoría:</p>
                <ul className="list-disc list-inside text-stone-700 space-y-0.5 text-[11px]">
                  {products
                    .filter((p) => p.engineeringCategory === 'Estrella')
                    .map((p) => (
                      <li key={p.id}>{p.name} (${p.price.toFixed(2)})</li>
                    ))}
                </ul>
              </div>
            </div>

            {/* CABALLOS DE BATALLA */}
            <div className="bg-amber-50/80 border-2 border-amber-300 rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-serif font-bold text-amber-900 text-lg flex items-center gap-2">
                  🐎 CABALLOS DE BATALLA
                </span>
                <span className="text-[10px] font-bold bg-amber-600 text-white px-2.5 py-0.5 rounded-full">
                  Alta Popularidad + Menor Margen
                </span>
              </div>
              <p className="text-xs text-amber-800 leading-relaxed">
                Alto volumen de venta pero menor margen relativo. La estrategia es ajustar porcionamientos o sustituir insumos sin alterar calidad.
              </p>
              <div className="bg-white/80 p-3 rounded-2xl space-y-1 text-xs">
                <p className="font-bold text-amber-950">Platillos en esta categoría:</p>
                <ul className="list-disc list-inside text-stone-700 space-y-0.5 text-[11px]">
                  {products
                    .filter((p) => p.engineeringCategory === 'Caballo de Batalla')
                    .map((p) => (
                      <li key={p.id}>{p.name} (${p.price.toFixed(2)})</li>
                    ))}
                </ul>
              </div>
            </div>

            {/* ROMPECABEZAS */}
            <div className="bg-blue-50/80 border-2 border-blue-300 rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-serif font-bold text-blue-900 text-lg flex items-center gap-2">
                  🧩 ROMPECABEZAS
                </span>
                <span className="text-[10px] font-bold bg-blue-600 text-white px-2.5 py-0.5 rounded-full">
                  Baja Popularidad + Alto Margen
                </span>
              </div>
              <p className="text-xs text-blue-800 leading-relaxed">
                Ofrecen elevado margen pero menor frecuencia de pedido. Se recomienda impulsar su visibilidad con fotos en la Web App.
              </p>
              <div className="bg-white/80 p-3 rounded-2xl space-y-1 text-xs">
                <p className="font-bold text-blue-950">Platillos en esta categoría:</p>
                <ul className="list-disc list-inside text-stone-700 space-y-0.5 text-[11px]">
                  {products
                    .filter((p) => p.engineeringCategory === 'Rompecabezas')
                    .map((p) => (
                      <li key={p.id}>{p.name} (${p.price.toFixed(2)})</li>
                    ))}
                </ul>
              </div>
            </div>

            {/* PERROS */}
            <div className="bg-rose-50/80 border-2 border-rose-300 rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-serif font-bold text-rose-900 text-lg flex items-center gap-2">
                  🐶 PERROS
                </span>
                <span className="text-[10px] font-bold bg-rose-600 text-white px-2.5 py-0.5 rounded-full">
                  Baja Popularidad + Reducido Margen
                </span>
              </div>
              <p className="text-xs text-rose-800 leading-relaxed">
                Platillos con poca rotación y baja rentabilidad. Considera reformular la receta con insumos de menor costo o retirarlos del menú.
              </p>
              <div className="bg-white/80 p-3 rounded-2xl space-y-1 text-xs">
                <p className="font-bold text-rose-950">Platillos en esta categoría:</p>
                <ul className="list-disc list-inside text-stone-700 space-y-0.5 text-[11px]">
                  {products
                    .filter((p) => p.engineeringCategory === 'Perro')
                    .map((p) => (
                      <li key={p.id}>{p.name} (${p.price.toFixed(2)})</li>
                    ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCT EDIT / CREATE MODAL */}
      <ProductEditModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        product={editingProduct}
        categories={categories}
        onSave={handleSaveProductModal}
      />

    </div>
  );
};
