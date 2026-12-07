import React, { useState, useEffect } from 'react';
import { Product, InventoryItem, RecipeItem, PackageType } from '../types';
import {
  calculateDishCostSummary,
  calculateBatchPortion,
  calculateInventoryItemUnitCost,
  calculateRecipeItemCost,
  calculateLiquidSauceYield,
  LiquidSauceIngredientInput,
  LiquidSauceCalculation
} from '../utils/costingCalculator';
import {
  Calculator,
  Plus,
  Trash2,
  DollarSign,
  TrendingUp,
  Percent,
  Layers,
  Sparkles,
  ArrowRight,
  CheckCircle,
  HelpCircle,
  Tag,
  Boxes,
  Scale,
  RefreshCw,
  Copy,
  Save,
  AlertTriangle,
  X,
  Users,
  Eye,
  Droplets,
  Flame,
  ChefHat
} from 'lucide-react';

interface DishCostingManagerProps {
  products: Product[];
  inventory: InventoryItem[];
  onUpdateProduct: (id: string, updatedFields: Partial<Product>) => void;
  onUpdateRecipe: (productId: string, newRecipe: RecipeItem[], isOriginal?: boolean, recipeYieldPortions?: number) => void;
  onOpenEditDishModal?: (product: Product) => void;
  onAddInventoryItem?: (newItem: Omit<InventoryItem, 'id'> & { id?: string }) => void;
}

export const DishCostingManager: React.FC<DishCostingManagerProps> = ({
  products,
  inventory,
  onUpdateProduct,
  onUpdateRecipe,
  onOpenEditDishModal,
  onAddInventoryItem
}) => {
  // Currently selected product
  const [selectedProductId, setSelectedProductId] = useState<string>(products[0]?.id || '');
  const [searchFilter, setSearchFilter] = useState('');
  
  // Recipe version mode: 'active' (en uso) vs 'original' (base)
  const [recipeVersionMode, setRecipeVersionMode] = useState<'active' | 'original'>('active');

  // Display Table View: 'per_portion' (individual plate) vs 'batch_total' (whole batch)
  const [tableDisplayMode, setTableDisplayMode] = useState<'per_portion' | 'batch_total'>('per_portion');

  // Input Ingredient Scope: 'per_portion' (ej. 2 rebanadas) vs 'for_batch' (ej. 1kg harina para 6 waffles)
  const [ingredientScope, setIngredientScope] = useState<'per_portion' | 'for_batch'>('per_portion');

  // Add Ingredient Mode: 'manual' (simulador libre) vs 'catalog' (desde almacén)
  const [addMode, setAddMode] = useState<'manual' | 'catalog'>(inventory.length === 0 ? 'manual' : 'manual');

  // New Catalog Ingredient Draft State
  const [selectedInvId, setSelectedInvId] = useState<string>(inventory[0]?.id || '');
  const [inputQuantity, setInputQuantity] = useState<string>('100');
  const [inputUnit, setInputUnit] = useState<RecipeItem['unit']>('gr');

  // Manual Ingredient / Free Simulator Draft State
  const [manualName, setManualName] = useState<string>('');
  const [manualPurchasePrice, setManualPurchasePrice] = useState<string>('48');
  const [manualPurchaseQty, setManualPurchaseQty] = useState<string>('1');
  const [manualPurchaseUnit, setManualPurchaseUnit] = useState<'kg' | 'gr' | 'lt' | 'ml' | 'pza' | 'rebanada'>('kg');
  const [manualApproxPieces, setManualApproxPieces] = useState<string>('16'); // ej. 1kg tiene aprox 16 huevos
  const [manualUseQty, setManualUseQty] = useState<string>('2');
  const [manualUseUnit, setManualUseUnit] = useState<RecipeItem['unit']>('pza');
  const [manualYieldPct, setManualYieldPct] = useState<string>('100');
  const [manualAlsoSaveToInv, setManualAlsoSaveToInv] = useState<boolean>(false);

  // Expanded Row Inline Editor ID (for playing with cost/units directly on existing recipe rows)
  const [editingRowId, setEditingRowId] = useState<string | null>(null);

  // Batch Yield Assistant Drawer / Toggle State
  const [showBatchAssistant, setShowBatchAssistant] = useState<boolean>(false);
  const [batchAmount, setBatchAmount] = useState<string>('1');
  const [batchUnit, setBatchUnit] = useState<'kg' | 'lt' | 'caja' | 'paquete' | 'bote' | 'gr' | 'ml'>('kg');
  const [batchPortionsCount, setBatchPortionsCount] = useState<string>('6'); // ej. 6 waffles

  // Sauce & Liquids Assistant State (De Jitomate, Chiles y Cebolla a Mililitros por Platillo)
  const [showSauceAssistant, setShowSauceAssistant] = useState<boolean>(false);
  const [sauceName, setSauceName] = useState<string>('Salsa Roja de Jitomate & Serrano');
  const [sauceTotalLiquidMl, setSauceTotalLiquidMl] = useState<string>('1200');
  const [saucePortionMl, setSaucePortionMl] = useState<string>('180');
  const [sauceIngredients, setSauceIngredients] = useState<LiquidSauceIngredientInput[]>([
    { id: 'si-1', name: 'Jitomate Saladette', batchQuantity: 1, unit: 'kg', unitCost: 26.0, yieldPercent: 95 },
    { id: 'si-2', name: 'Chile Serrano', batchQuantity: 5, unit: 'pza', unitCost: 1.2, yieldPercent: 100 },
    { id: 'si-3', name: 'Cebolla Blanca', batchQuantity: 150, unit: 'gr', unitCost: 24.0, yieldPercent: 90 },
    { id: 'si-4', name: 'Diente de Ajo', batchQuantity: 2, unit: 'pza', unitCost: 1.5, yieldPercent: 100 },
    { id: 'si-5', name: 'Cilantro y Sal', batchQuantity: 40, unit: 'gr', unitCost: 20.0, yieldPercent: 100 }
  ]);
  const [newSauceIngName, setNewSauceIngName] = useState('');
  const [newSauceIngQty, setNewSauceIngQty] = useState('100');
  const [newSauceIngUnit, setNewSauceIngUnit] = useState<'kg' | 'gr' | 'pza' | 'ml' | 'lt'>('gr');
  const [newSauceIngCost, setNewSauceIngCost] = useState('15');

  // Quick Insumo Modal State
  const [isQuickInsumoModalOpen, setIsQuickInsumoModalOpen] = useState<boolean>(false);
  const [quickName, setQuickName] = useState('');
  const [quickCategory, setQuickCategory] = useState('Harinas y Granos');
  const [quickPackageType, setQuickPackageType] = useState<PackageType>('kg');
  const [quickPackageCost, setQuickPackageCost] = useState('28.00');
  const [quickPackageContent, setQuickPackageContent] = useState('1000');
  const [quickPackageUnit, setQuickPackageUnit] = useState<'gr' | 'ml' | 'rebanada' | 'pza' | 'kg' | 'lt'>('gr');
  const [quickApproxPieces, setQuickApproxPieces] = useState('');
  const [quickYieldPercent, setQuickYieldPercent] = useState('100');

  // Success Notification
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const triggerSuccessNotice = (msg: string) => {
    setSuccessNotice(msg);
    setTimeout(() => setSuccessNotice(null), 3500);
  };

  const currentProduct = products.find((p) => p.id === selectedProductId) || products[0];

  // Keep selectedInvId synced if inventory changes or was empty
  useEffect(() => {
    if ((!selectedInvId || !inventory.some((i) => i.id === selectedInvId)) && inventory.length > 0) {
      setSelectedInvId(inventory[0].id);
    }
  }, [inventory, selectedInvId]);

  // Close Quick Insumo modal on Escape
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isQuickInsumoModalOpen) {
        setIsQuickInsumoModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isQuickInsumoModalOpen]);

  if (!currentProduct) {
    return (
      <div className="bg-white p-10 rounded-3xl border border-stone-200 shadow-xl text-center space-y-4 max-w-xl mx-auto my-8 animate-in fade-in">
        <div className="w-16 h-16 bg-[#1400B9]/10 text-[#1400B9] rounded-2xl flex items-center justify-center mx-auto">
          <Calculator className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
            MODO PRODUCCIÓN REAL
          </span>
          <h3 className="font-serif font-black text-2xl text-stone-900 pt-1">
            Recetario Listo para Empezar de Cero
          </h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto leading-relaxed">
            Has limpiado la información previa. Comienza a registrar tus platillos reales (Waffles, Sandwiches, Cafetería, etc.) con sus costos reales de insumos.
          </p>
        </div>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => onOpenEditDishModal && onOpenEditDishModal({} as any)}
            className="px-6 py-3 bg-[#1400B9] hover:bg-[#100096] text-white rounded-xl font-bold text-xs inline-flex items-center gap-2 shadow-md cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>+ Crear Mi Primer Platillo Real</span>
          </button>
        </div>
      </div>
    );
  }

  // Active vs. Original Recipes & Yield Portions
  const activeRecipe = currentProduct.recipe || [];
  const originalRecipe = currentProduct.originalRecipe || currentProduct.recipe || [];
  const currentWorkingRecipe = recipeVersionMode === 'active' ? activeRecipe : originalRecipe;

  const currentYieldPortions = recipeVersionMode === 'active'
    ? (currentProduct.recipeYieldPortions || 1)
    : (currentProduct.originalRecipeYieldPortions || currentProduct.recipeYieldPortions || 1);

  // Financial Summaries for both
  const activeSummary = calculateDishCostSummary(
    activeRecipe,
    inventory,
    currentProduct.price,
    currentProduct.packagingCost ?? 3.50,
    currentProduct.indirectCostPercent ?? 5.0,
    currentProduct.recipeYieldPortions || 1
  );

  const originalSummary = calculateDishCostSummary(
    originalRecipe,
    inventory,
    currentProduct.price,
    currentProduct.packagingCost ?? 3.50,
    currentProduct.indirectCostPercent ?? 5.0,
    currentProduct.originalRecipeYieldPortions || currentProduct.recipeYieldPortions || 1
  );

  const workingSummary = recipeVersionMode === 'active' ? activeSummary : originalSummary;

  // Selected Insumo info for draft
  const currentSelectedInsumo = inventory.find((i) => i.id === selectedInvId) || inventory[0];

  // Helper to handle recipe yield portions update
  const handleUpdateYieldPortions = (newPortions: number) => {
    if (isNaN(newPortions) || newPortions < 1) return;
    const isOrig = recipeVersionMode === 'original';
    onUpdateRecipe(currentProduct.id, currentWorkingRecipe, isOrig, newPortions);
    triggerSuccessNotice(`Rendimiento actualizado a ${newPortions} porción(es) o persona(s).`);
  };

  // Helper to handle adding ingredient
  const handleAddIngredient = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentSelectedInsumo) {
      setIsQuickInsumoModalOpen(true);
      return;
    }

    const rawQty = parseFloat(inputQuantity);
    if (isNaN(rawQty) || rawQty <= 0) {
      alert('Ingresa una cantidad mayor a 0');
      return;
    }

    // If added as "for_batch" and yield portions > 1, calculate per portion
    let finalQty = rawQty;
    let noteText = '';

    if (ingredientScope === 'for_batch' && currentYieldPortions > 1) {
      finalQty = Number((rawQty / currentYieldPortions).toFixed(2));
      noteText = `${rawQty}${inputUnit} para lote de ${currentYieldPortions} porciones (${finalQty}${inputUnit} por platillo)`;
    } else {
      noteText = `${rawQty}${inputUnit} por porción`;
    }

    const newItem: RecipeItem = {
      id: `rec-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      inventoryItemId: currentSelectedInsumo.id,
      ingredientName: currentSelectedInsumo.name,
      quantity: finalQty,
      unit: inputUnit,
      yieldPercent: currentSelectedInsumo.yieldPercent || 100,
      notes: noteText,
      batchYieldInfo: {
        batchQuantity: rawQty,
        batchUnit: inputUnit,
        portionsProduced: currentYieldPortions
      }
    };

    const updatedRecipe = [...currentWorkingRecipe, newItem];
    onUpdateRecipe(currentProduct.id, updatedRecipe, recipeVersionMode === 'original', currentYieldPortions);
    triggerSuccessNotice(`"${currentSelectedInsumo.name}" (${finalQty} ${inputUnit}/platillo) agregado a la receta.`);
  };

  // Helper to build manual draft RecipeItem for live preview & saving
  const buildManualDraftItem = (): RecipeItem => {
    const pPrice = parseFloat(manualPurchasePrice) || 0;
    const pQty = parseFloat(manualPurchaseQty) || 1;
    const approxPcs = parseFloat(manualApproxPieces);
    const useQtyRaw = parseFloat(manualUseQty) || 0;
    const yieldPct = parseFloat(manualYieldPct) || 100;

    const perPortionQty =
      ingredientScope === 'for_batch' && currentYieldPortions > 1
        ? Number((useQtyRaw / currentYieldPortions).toFixed(3))
        : useQtyRaw;

    const approxNote = !isNaN(approxPcs) && approxPcs > 0 ? ` (≈${approxPcs} pzas/reb)` : '';
    const scopeNote =
      ingredientScope === 'for_batch' && currentYieldPortions > 1
        ? `${useQtyRaw} ${manualUseUnit} en lote de ${currentYieldPortions} porc. (${perPortionQty} ${manualUseUnit}/platillo)`
        : `${perPortionQty} ${manualUseUnit} por platillo`;

    return {
      id: `rec-manual-preview`,
      inventoryItemId: `manual-${Date.now()}`,
      ingredientName: manualName.trim() || 'Insumo Manual',
      quantity: perPortionQty > 0 ? perPortionQty : 0,
      unit: manualUseUnit,
      yieldPercent: yieldPct,
      manualCostConfig: {
        isManualMode: true,
        purchasePrice: pPrice,
        purchaseQuantity: pQty,
        purchaseUnit: manualPurchaseUnit,
        approxPiecesPerPackage: !isNaN(approxPcs) && approxPcs > 0 ? approxPcs : undefined
      },
      notes: `Compra: $${pPrice.toFixed(2)} / ${pQty}${manualPurchaseUnit}${approxNote} · Uso: ${scopeNote}`
    };
  };

  const manualDraftItem = buildManualDraftItem();
  const manualLivePreview = calculateRecipeItemCost(manualDraftItem);

  // Catalog live preview
  const catalogDraftQtyRaw = parseFloat(inputQuantity) || 0;
  const catalogDraftPerPortion =
    ingredientScope === 'for_batch' && currentYieldPortions > 1
      ? Number((catalogDraftQtyRaw / currentYieldPortions).toFixed(3))
      : catalogDraftQtyRaw;
  const catalogLivePreview = currentSelectedInsumo
    ? calculateRecipeItemCost(
        {
          id: 'preview',
          inventoryItemId: currentSelectedInsumo.id,
          ingredientName: currentSelectedInsumo.name,
          quantity: catalogDraftPerPortion,
          unit: inputUnit,
          yieldPercent: currentSelectedInsumo.yieldPercent || 100
        },
        currentSelectedInsumo
      )
    : null;

  // Apply Manual Preset Templates to play with
  const handleApplyManualPreset = (preset: 'huevo' | 'leche' | 'harina' | 'aguacate' | 'matcha') => {
    if (preset === 'huevo') {
      setManualName('Huevo Rojo');
      setManualPurchasePrice('48');
      setManualPurchaseQty('1');
      setManualPurchaseUnit('kg');
      setManualApproxPieces('16');
      setManualUseQty('2');
      setManualUseUnit('pza');
      setManualYieldPct('100');
      setIngredientScope('per_portion');
    } else if (preset === 'leche') {
      setManualName('Leche Entera / Vegetal');
      setManualPurchasePrice('28');
      setManualPurchaseQty('1');
      setManualPurchaseUnit('lt');
      setManualApproxPieces('');
      setManualUseQty('180');
      setManualUseUnit('ml');
      setManualYieldPct('100');
      setIngredientScope('per_portion');
    } else if (preset === 'harina') {
      setManualName('Harina Preparada Waffles');
      setManualPurchasePrice('34');
      setManualPurchaseQty('1');
      setManualPurchaseUnit('kg');
      setManualApproxPieces('');
      setManualUseQty('1000');
      setManualUseUnit('gr');
      setManualYieldPct('100');
      setIngredientScope('for_batch');
    } else if (preset === 'aguacate') {
      setManualName('Aguacate Hass');
      setManualPurchasePrice('78');
      setManualPurchaseQty('1');
      setManualPurchaseUnit('kg');
      setManualApproxPieces('5');
      setManualUseQty('90');
      setManualUseUnit('gr');
      setManualYieldPct('75');
      setIngredientScope('per_portion');
    } else if (preset === 'matcha') {
      setManualName('Polvo Matcha / Saborizante');
      setManualPurchasePrice('360');
      setManualPurchaseQty('500');
      setManualPurchaseUnit('gr');
      setManualApproxPieces('');
      setManualUseQty('15');
      setManualUseUnit('gr');
      setManualYieldPct('100');
      setIngredientScope('per_portion');
    }
  };

  // Add Manual Ingredient to Recipe (and optionally save to warehouse)
  const handleAddManualIngredient = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!manualName.trim()) {
      alert('Escribe el nombre del insumo (ej. Huevo, Leche, Harina)');
      return;
    }
    const useQty = parseFloat(manualUseQty);
    if (isNaN(useQty) || useQty <= 0) {
      alert('Ingresa una cantidad mayor a 0');
      return;
    }

    const pPrice = parseFloat(manualPurchasePrice) || 0;
    const pQty = parseFloat(manualPurchaseQty) || 1;
    const approxPcs = parseFloat(manualApproxPieces);
    const yieldPct = parseFloat(manualYieldPct) || 100;

    let finalInvId = `manual-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    if (manualAlsoSaveToInv && onAddInventoryItem) {
      const unitCost = pPrice / (pQty > 0 ? pQty : 1);
      onAddInventoryItem({
        id: finalInvId,
        name: manualName.trim(),
        category: 'Insumos de Receta',
        unit: manualPurchaseUnit === 'gr' ? 'kg' : manualPurchaseUnit === 'ml' ? 'lt' : manualPurchaseUnit,
        currentStock: pQty * 2,
        minStock: pQty * 0.5,
        costPerUnit: unitCost,
        packageType: manualPurchaseUnit === 'kg' ? 'kg' : manualPurchaseUnit === 'lt' ? 'lt' : 'paquete',
        packageCost: pPrice,
        packageContent: pQty,
        packageUnit: manualPurchaseUnit,
        approxPiecesPerPackage: !isNaN(approxPcs) && approxPcs > 0 ? approxPcs : undefined,
        yieldPercent: yieldPct,
        realCostPerUnit: unitCost / (yieldPct / 100)
      });
    }

    const draft = buildManualDraftItem();
    const newItem: RecipeItem = {
      ...draft,
      id: `rec-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      inventoryItemId: finalInvId
    };

    const updatedRecipe = [...currentWorkingRecipe, newItem];
    onUpdateRecipe(currentProduct.id, updatedRecipe, recipeVersionMode === 'original', currentYieldPortions);
    setManualName('');
    triggerSuccessNotice(`"${newItem.ingredientName}" agregado ($${manualLivePreview.cost.toFixed(2)} MXN/platillo).`);
  };

  // Helper from Batch Assistant: "De 1kg de harina salen 6 waffles"
  const handleApplyBatchPortion = () => {
    const bAmt = parseFloat(batchAmount) || 1;
    const bPortions = parseFloat(batchPortionsCount) || currentYieldPortions || 1;
    if (bPortions <= 0) return;

    if (!currentSelectedInsumo) {
      setIsQuickInsumoModalOpen(true);
      return;
    }

    const packageUnits = currentSelectedInsumo?.packageContent;
    const res = calculateBatchPortion(bAmt, batchUnit, bPortions, packageUnits);

    const note = `${res.quantity}${res.unit} por platillo (De ${bAmt}${batchUnit} rinden ${bPortions} porciones)`;

    const newItem: RecipeItem = {
      id: `rec-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      inventoryItemId: currentSelectedInsumo.id,
      ingredientName: currentSelectedInsumo.name,
      quantity: res.quantity,
      unit: res.unit,
      yieldPercent: currentSelectedInsumo.yieldPercent || 100,
      batchYieldInfo: {
        batchQuantity: bAmt,
        batchUnit,
        portionsProduced: bPortions
      },
      notes: note
    };

    const updatedRecipe = [...currentWorkingRecipe, newItem];
    onUpdateRecipe(currentProduct.id, updatedRecipe, recipeVersionMode === 'original', currentYieldPortions);
    setShowBatchAssistant(false);
    triggerSuccessNotice(`Calculado: ${note} agregado a la receta.`);
  };

  // Calculate Sauce and Liquid Yield in Real Time
  const currentSauceCalc = calculateLiquidSauceYield(
    sauceIngredients,
    parseFloat(sauceTotalLiquidMl) || 1200,
    parseFloat(saucePortionMl) || 180
  );

  // Sauce Assistant: Load popular presets
  const handleLoadSaucePreset = (type: 'roja_chilaquiles' | 'verde_chilaquiles' | 'pomodoro' | 'aderezo') => {
    if (type === 'roja_chilaquiles') {
      setSauceName('Salsa Roja para Chilaquiles (Jitomate & Serrano)');
      setSauceTotalLiquidMl('1200');
      setSaucePortionMl('180');
      setSauceIngredients([
        { id: `si-${Date.now()}-1`, name: 'Jitomate Saladette', batchQuantity: 1, unit: 'kg', unitCost: 26.0, yieldPercent: 95 },
        { id: `si-${Date.now()}-2`, name: 'Chile Serrano', batchQuantity: 5, unit: 'pza', unitCost: 1.2, yieldPercent: 100 },
        { id: `si-${Date.now()}-3`, name: 'Cebolla Blanca', batchQuantity: 150, unit: 'gr', unitCost: 24.0, yieldPercent: 90 },
        { id: `si-${Date.now()}-4`, name: 'Diente de Ajo', batchQuantity: 2, unit: 'pza', unitCost: 1.5, yieldPercent: 100 },
        { id: `si-${Date.now()}-5`, name: 'Cilantro y Sal de Grano', batchQuantity: 40, unit: 'gr', unitCost: 20.0, yieldPercent: 100 }
      ]);
      triggerSuccessNotice('Plantilla cargada: 1kg Jitomate + 5 Chiles = 1,200ml salsa (180ml por orden)');
    } else if (type === 'verde_chilaquiles') {
      setSauceName('Salsa Verde Asada (Tomate Verde & Jalapeño)');
      setSauceTotalLiquidMl('1400');
      setSaucePortionMl('180');
      setSauceIngredients([
        { id: `si-${Date.now()}-1`, name: 'Tomate Verde (Miltomate)', batchQuantity: 1.2, unit: 'kg', unitCost: 28.0, yieldPercent: 92 },
        { id: `si-${Date.now()}-2`, name: 'Chile Jalapeño / Cuaresmeño', batchQuantity: 4, unit: 'pza', unitCost: 1.5, yieldPercent: 100 },
        { id: `si-${Date.now()}-3`, name: 'Cebolla Blanca', batchQuantity: 150, unit: 'gr', unitCost: 24.0, yieldPercent: 90 },
        { id: `si-${Date.now()}-4`, name: 'Diente de Ajo', batchQuantity: 2, unit: 'pza', unitCost: 1.5, yieldPercent: 100 },
        { id: `si-${Date.now()}-5`, name: 'Epazote & Cilantro Fresco', batchQuantity: 50, unit: 'gr', unitCost: 20.0, yieldPercent: 100 }
      ]);
      triggerSuccessNotice('Plantilla cargada: 1.2kg Tomate + 4 Jalapeños = 1,400ml salsa (180ml por orden)');
    } else if (type === 'pomodoro') {
      setSauceName('Salsa Pomodoro Rústica de Tomate');
      setSauceTotalLiquidMl('1000');
      setSaucePortionMl('120');
      setSauceIngredients([
        { id: `si-${Date.now()}-1`, name: 'Jitomate Maduro Escaldado', batchQuantity: 1.5, unit: 'kg', unitCost: 26.0, yieldPercent: 88 },
        { id: `si-${Date.now()}-2`, name: 'Cebolla Morada', batchQuantity: 100, unit: 'gr', unitCost: 28.0, yieldPercent: 90 },
        { id: `si-${Date.now()}-3`, name: 'Diente de Ajo', batchQuantity: 3, unit: 'pza', unitCost: 1.5, yieldPercent: 100 },
        { id: `si-${Date.now()}-4`, name: 'Aceite de Oliva Extra Virgen', batchQuantity: 30, unit: 'ml', unitCost: 180.0, yieldPercent: 100 },
        { id: `si-${Date.now()}-5`, name: 'Albahaca Fresca y Sal', batchQuantity: 25, unit: 'gr', unitCost: 40.0, yieldPercent: 100 }
      ]);
      triggerSuccessNotice('Plantilla cargada: 1.5kg Jitomate = 1,000ml Pomodoro (120ml por orden)');
    } else if (type === 'aderezo') {
      setSauceName('Aderezo Cremoso de Chipotle & Miel');
      setSauceTotalLiquidMl('500');
      setSaucePortionMl('60');
      setSauceIngredients([
        { id: `si-${Date.now()}-1`, name: 'Crema / Mayonesa Base', batchQuantity: 300, unit: 'gr', unitCost: 55.0, yieldPercent: 100 },
        { id: `si-${Date.now()}-2`, name: 'Chile Chipotle Adobado', batchQuantity: 80, unit: 'gr', unitCost: 45.0, yieldPercent: 100 },
        { id: `si-${Date.now()}-3`, name: 'Miel de Abeja Pura', batchQuantity: 60, unit: 'gr', unitCost: 110.0, yieldPercent: 100 },
        { id: `si-${Date.now()}-4`, name: 'Jugo de Limón Fresco', batchQuantity: 50, unit: 'ml', unitCost: 35.0, yieldPercent: 100 }
      ]);
      triggerSuccessNotice('Plantilla cargada: 500ml Aderezo (60ml por platillo)');
    }
  };

  // Sauce Assistant: Add ingredient row
  const handleAddSauceIngredient = () => {
    if (!newSauceIngName.trim()) {
      alert('Ingresa el nombre del ingrediente');
      return;
    }
    const qty = parseFloat(newSauceIngQty) || 1;
    const cost = parseFloat(newSauceIngCost) || 0;

    const newRow: LiquidSauceIngredientInput = {
      id: `si-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: newSauceIngName.trim(),
      batchQuantity: qty,
      unit: newSauceIngUnit,
      unitCost: cost,
      yieldPercent: 100
    };

    setSauceIngredients([...sauceIngredients, newRow]);
    setNewSauceIngName('');
    triggerSuccessNotice(`"${newRow.name}" agregado a la formulación de salsa.`);
  };

  // Sauce Assistant: Update ingredient row
  const handleUpdateSauceIngredient = (id: string, field: keyof LiquidSauceIngredientInput, val: any) => {
    setSauceIngredients(prev =>
      prev.map(item => (item.id === id ? { ...item, [field]: val } : item))
    );
  };

  // Sauce Assistant: Remove ingredient row
  const handleRemoveSauceIngredient = (id: string) => {
    setSauceIngredients(prev => prev.filter(item => item.id !== id));
  };

  // Sauce Assistant: Insert single portion of sauce to recipe
  const handleApplySauceToRecipe = () => {
    const sMl = parseFloat(saucePortionMl) || 180;
    const sCost = currentSauceCalc.costPerPortion;
    const note = `Porción de ${sMl}ml (de ${currentSauceCalc.totalLiquidYieldMl}ml rinden ${currentSauceCalc.portionsProduced} órdenes). Contiene: ${currentSauceCalc.ingredientsBreakdown.map(i => `${i.portionQuantity}${i.unit} ${i.name}`).join(', ')}`;

    // Ensure inventory item exists for calculations
    const existingSauceInv = inventory.find(i => i.name.toLowerCase() === sauceName.toLowerCase());
    const invId = existingSauceInv ? existingSauceInv.id : `sauce-calc-${Date.now()}`;

    if (!existingSauceInv && onAddInventoryItem) {
      onAddInventoryItem({
        id: invId,
        name: sauceName,
        category: 'Salsas y Preparaciones Líquidas',
        unit: 'ml',
        currentStock: currentSauceCalc.totalLiquidYieldMl,
        minStock: 500,
        costPerUnit: currentSauceCalc.costPerMl,
        packageType: 'lt',
        packageCost: Number((currentSauceCalc.costPerMl * 1000).toFixed(2)),
        packageContent: 1000,
        packageUnit: 'ml',
        yieldPercent: 100,
        realCostPerUnit: currentSauceCalc.costPerMl
      });
    }

    const newItem: RecipeItem = {
      id: `rec-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      inventoryItemId: invId,
      ingredientName: `${sauceName} (${sMl} ml)`,
      quantity: sMl,
      unit: 'ml',
      yieldPercent: 100,
      notes: note
    };

    const updatedRecipe = [...currentWorkingRecipe, newItem];
    onUpdateRecipe(currentProduct.id, updatedRecipe, recipeVersionMode === 'original', currentYieldPortions);
    setShowSauceAssistant(false);
    triggerSuccessNotice(`Salsa "${sauceName}" (${sMl} ml - $${sCost.toFixed(2)}) agregada al platillo.`);
  };

  // Sauce Assistant: Insert broken down solid ingredients into recipe
  const handleApplyBreakdownToRecipe = () => {
    const newItems: RecipeItem[] = currentSauceCalc.ingredientsBreakdown.map((bItem, idx) => {
      const invMatch = inventory.find(i => i.name.toLowerCase().includes(bItem.name.toLowerCase()));
      const invId = invMatch ? invMatch.id : `ing-sauce-${Date.now()}-${idx}`;

      if (!invMatch && onAddInventoryItem) {
        onAddInventoryItem({
          id: invId,
          name: bItem.name,
          category: 'Verduras y Chiles',
          unit: bItem.unit === 'pza' ? 'pza' : bItem.unit === 'gr' ? 'gr' : 'kg',
          currentStock: bItem.batchQuantity * 5,
          minStock: bItem.batchQuantity,
          costPerUnit: bItem.costPerPortion / (bItem.portionQuantity > 0 ? bItem.portionQuantity : 1),
          yieldPercent: 100
        });
      }

      return {
        id: `rec-${Date.now()}-${idx}-${Math.floor(Math.random() * 1000)}`,
        inventoryItemId: invId,
        ingredientName: `${bItem.name} (en salsa)`,
        quantity: bItem.portionQuantity,
        unit: bItem.unit as any,
        yieldPercent: 100,
        notes: bItem.note
      };
    });

    const updatedRecipe = [...currentWorkingRecipe, ...newItems];
    onUpdateRecipe(currentProduct.id, updatedRecipe, recipeVersionMode === 'original', currentYieldPortions);
    setShowSauceAssistant(false);
    triggerSuccessNotice(`${newItems.length} insumos de salsa agregados a la receta con sus gramos y piezas exactas.`);
  };

  // Sauce Assistant: Save sauce as reusable sub-recipe in inventory
  const handleSaveSauceToInventory = () => {
    if (!onAddInventoryItem) return;
    const invId = `sauce-${Date.now()}`;
    const literCost = Number((currentSauceCalc.costPerMl * 1000).toFixed(2));

    onAddInventoryItem({
      id: invId,
      name: sauceName,
      category: 'Salsas y Preparaciones Líquidas',
      unit: 'ml',
      currentStock: currentSauceCalc.totalLiquidYieldMl,
      minStock: 1000,
      costPerUnit: currentSauceCalc.costPerMl,
      packageType: 'lt',
      packageCost: literCost,
      packageContent: 1000,
      packageUnit: 'ml',
      yieldPercent: 100,
      realCostPerUnit: currentSauceCalc.costPerMl
    });

    setSelectedInvId(invId);
    setInputUnit('ml');
    setInputQuantity(saucePortionMl);
    triggerSuccessNotice(`"${sauceName}" registrada en almacén a $${literCost.toFixed(2)}/Litro ($${currentSauceCalc.costPerMl.toFixed(4)}/ml).`);
  };

  // Helper to save quick created insumo
  const handleSaveQuickInsumo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickName.trim()) {
      alert('Por favor ingresa el nombre del insumo');
      return;
    }

    const pCost = parseFloat(quickPackageCost) || 0;
    const pContent = parseFloat(quickPackageContent) || 1;
    const pApproxPieces = parseFloat(quickApproxPieces);
    const yieldPct = parseFloat(quickYieldPercent) || 100;
    const baseUnitCost = pCost / (pContent > 0 ? pContent : 1);
    const realUnitCost = baseUnitCost / (yieldPct / 100);

    const newId = `inv-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newInvItem: InventoryItem = {
      id: newId,
      name: quickName.trim(),
      category: quickCategory,
      unit: quickPackageUnit === 'gr' ? 'kg' : quickPackageUnit === 'ml' ? 'lt' : quickPackageUnit,
      currentStock: pContent * 2,
      minStock: pContent * 0.5,
      costPerUnit: baseUnitCost,
      packageType: quickPackageType,
      packageCost: pCost,
      packageContent: pContent,
      packageUnit: quickPackageUnit,
      approxPiecesPerPackage: !isNaN(pApproxPieces) && pApproxPieces > 0 ? pApproxPieces : undefined,
      yieldPercent: yieldPct,
      realCostPerUnit: realUnitCost
    };

    if (onAddInventoryItem) {
      onAddInventoryItem(newInvItem);
    }

    setSelectedInvId(newId);
    setInputUnit(quickPackageUnit);
    setAddMode('catalog');
    setIsQuickInsumoModalOpen(false);
    setQuickName('');
    setQuickApproxPieces('');
    triggerSuccessNotice(`Insumo "${newInvItem.name}" registrado en inventario y listo para usar.`);
  };

  // Remove ingredient row
  const handleRemoveIngredient = (itemId: string) => {
    const updatedRecipe = currentWorkingRecipe.filter((item) => item.id !== itemId);
    onUpdateRecipe(currentProduct.id, updatedRecipe, recipeVersionMode === 'original', currentYieldPortions);
  };

  // Update ingredient quantity inline
  const handleUpdateIngredientQty = (itemId: string, newQty: number) => {
    if (isNaN(newQty) || newQty < 0) return;
    const updatedRecipe = currentWorkingRecipe.map((item) =>
      item.id === itemId ? { ...item, quantity: newQty } : item
    );
    onUpdateRecipe(currentProduct.id, updatedRecipe, recipeVersionMode === 'original', currentYieldPortions);
  };

  // Update any field on a recipe row (unit, yieldPercent, manualCostConfig) to play with numbers live
  const handleUpdateRecipeItemFields = (itemId: string, fields: Partial<RecipeItem>) => {
    const updatedRecipe = currentWorkingRecipe.map((item) =>
      item.id === itemId ? { ...item, ...fields } : item
    );
    onUpdateRecipe(currentProduct.id, updatedRecipe, recipeVersionMode === 'original', currentYieldPortions);
  };

  // Clone Original to Active
  const handleRestoreFromOriginal = () => {
    if (confirm(`¿Restablecer la receta activa de "${currentProduct.name}" con la versión Original?`)) {
      onUpdateRecipe(currentProduct.id, [...originalRecipe], false, currentProduct.originalRecipeYieldPortions || 1);
      triggerSuccessNotice('Receta activa restablecida a la versión original.');
    }
  };

  // Save Active as new Original
  const handleSaveActiveAsOriginal = () => {
    if (confirm(`¿Guardar la receta activa como la nueva fórmula Original base para "${currentProduct.name}"?`)) {
      onUpdateRecipe(currentProduct.id, [...activeRecipe], true, currentProduct.recipeYieldPortions || 1);
      triggerSuccessNotice('Fórmula original actualizada con la versión activa.');
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="space-y-6">

      {/* SUCCESS TOAST */}
      {successNotice && (
        <div className="fixed top-16 right-6 z-50 bg-[#1400B9] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 text-xs font-bold animate-in slide-in-from-top-4">
          <CheckCircle className="w-5 h-5 text-emerald-300" />
          <span>{successNotice}</span>
        </div>
      )}

      {/* DISH SELECTOR BAR */}
      <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <span className="text-[10px] font-bold text-[#1400B9] uppercase tracking-wider block">
              ESCANDALLO & RECETARIO DINÁMICO
            </span>
            <h3 className="font-serif font-black text-lg text-stone-900">
              Selecciona el Platillo a Costear y Formular
            </h3>
          </div>

          <div className="w-full sm:w-72">
            <input
              type="text"
              placeholder="Buscar platillo por nombre..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:outline-hidden focus:ring-2 focus:ring-[#1400B9]"
            />
          </div>
        </div>

        {/* Horizontal scroll of products pills */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {filteredProducts.map((p) => {
            const isSelected = p.id === currentProduct.id;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedProductId(p.id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-2xl border text-xs shrink-0 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#1400B9] bg-[#1400B9] text-white shadow-sm'
                    : 'border-stone-200 hover:border-stone-300 bg-white text-stone-800'
                }`}
              >
                <img
                  src={p.imageUrl}
                  alt={p.name}
                  className="w-7 h-7 rounded-lg object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=200&auto=format&fit=crop&q=80';
                  }}
                />
                <div className="text-left">
                  <span className="font-bold block leading-tight">{p.name}</span>
                  <span className={`text-[10px] font-mono ${isSelected ? 'text-blue-100' : 'text-stone-500'}`}>
                    ${p.price.toFixed(2)} | FC ${p.cost.toFixed(2)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ACTIVE VS ORIGINAL RECIPE HEADER & COMPARISON BANNER */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xl overflow-hidden p-6 space-y-6">
        
        {/* Title & Version Switcher */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-stone-200 pb-5">
          <div className="flex items-center gap-4">
            <img
              src={currentProduct.imageUrl}
              alt={currentProduct.name}
              className="w-16 h-16 rounded-2xl object-cover border border-stone-200 shadow-2xs"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] bg-[#1400B9]/10 text-[#1400B9] font-black px-2 py-0.5 rounded-full uppercase">
                  {currentProduct.engineeringCategory || 'Estrella'}
                </span>
                <span className="text-xs text-stone-500 font-medium">
                  {currentProduct.station === 'kitchen' ? 'Cocina' : 'Barra'}
                </span>
              </div>
              <h2 className="font-serif font-black text-2xl text-stone-900 leading-tight">
                {currentProduct.name}
              </h2>
              <p className="text-xs text-stone-500 max-w-xl line-clamp-1">
                {currentProduct.description}
              </p>
            </div>
          </div>

          {/* Version Switcher Tabs */}
          <div className="flex items-center gap-2 bg-stone-100 p-1 rounded-2xl border border-stone-200 w-full lg:w-auto">
            <button
              onClick={() => setRecipeVersionMode('active')}
              className={`flex-1 lg:flex-none px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                recipeVersionMode === 'active'
                  ? 'bg-[#1400B9] text-white shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Receta En Uso (Activa)</span>
            </button>
            <button
              onClick={() => setRecipeVersionMode('original')}
              className={`flex-1 lg:flex-none px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                recipeVersionMode === 'original'
                  ? 'bg-amber-600 text-white shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Receta Original (Base)</span>
            </button>
          </div>
        </div>

        {/* RENDIMIENTO DE LA RECETA / PARA CUÁNTAS PORCIONES O PERSONAS RINDE */}
        <div className="bg-gradient-to-r from-blue-50/70 via-indigo-50/50 to-white p-4 sm:p-5 rounded-3xl border-2 border-[#1400B9]/20 space-y-3">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
            <div className="space-y-0.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#1400B9] flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                <span>Rendimiento del Lote / Preparación Base</span>
              </span>
              <h4 className="font-serif font-black text-base text-stone-900">
                ¿Para cuántas porciones o personas rinde esta receta?
              </h4>
              <p className="text-xs text-stone-600 max-w-xl">
                Define el número de porciones que rinde la preparación (ej. 6 waffles, 8 sandwiches, 4 comensales o 1 platillo). El costo total de los insumos se dividirá automáticamente para calcular el costo exacto por porción.
              </p>
            </div>

            {/* Selector de porciones */}
            <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-stone-200 shadow-2xs">
              <span className="text-xs font-bold text-stone-700 pl-2">Rinde para:</span>
              <input
                type="number"
                min="1"
                step="1"
                value={currentYieldPortions}
                onChange={(e) => handleUpdateYieldPortions(parseInt(e.target.value) || 1)}
                className="w-16 p-2 rounded-xl border border-stone-300 font-mono font-black text-center text-sm text-[#1400B9] bg-stone-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#1400B9]"
              />
              <span className="text-xs font-bold text-stone-600 pr-2">
                {currentYieldPortions === 1 ? 'porción / persona' : 'porciones / comensales'}
              </span>
            </div>
          </div>

          {/* Quick Shortcuts for Portions */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-stone-200/60 text-xs">
            <span className="text-[11px] text-stone-500 font-bold mr-1">Atajos rápidos:</span>
            {[1, 4, 6, 8, 10, 12].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handleUpdateYieldPortions(num)}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  currentYieldPortions === num
                    ? 'bg-[#1400B9] text-white shadow-2xs'
                    : 'bg-white hover:bg-stone-100 text-stone-700 border border-stone-200'
                }`}
              >
                {num === 1 ? '1 Platillo' : `${num} Porciones`}
              </button>
            ))}
          </div>

          {/* Dual Cost Indicator: Total Batch vs Per Portion */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="bg-white/90 p-3 rounded-2xl border border-stone-200 flex justify-between items-center">
              <div>
                <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block">
                  Costo Total Preparación Completa ({currentYieldPortions} porciones)
                </span>
                <span className="font-mono text-lg font-black text-stone-900">
                  ${workingSummary.batchFoodCost.toFixed(2)} MXN
                </span>
              </div>
              <span className="text-[10px] font-bold text-stone-500 bg-stone-100 px-2 py-1 rounded-lg">
                Lote Total
              </span>
            </div>

            <div className="bg-white/90 p-3 rounded-2xl border-2 border-[#1400B9]/30 flex justify-between items-center">
              <div>
                <span className="text-[10px] text-[#1400B9] font-black uppercase tracking-wider block">
                  Costo de Insumos por Porción Individual Servida
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-xl font-black text-[#1400B9]">
                    ${workingSummary.foodCost.toFixed(2)} MXN
                  </span>
                  <span className="text-[10px] font-mono text-stone-500">
                    (${workingSummary.batchFoodCost.toFixed(2)} / {currentYieldPortions})
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-black text-[#1400B9] bg-[#1400B9]/10 px-2.5 py-1 rounded-lg">
                Por Platillo
              </span>
            </div>
          </div>
        </div>

        {/* SIDE-BY-SIDE METRICS COMPARATOR */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-[#FAF8F5] p-4 rounded-2xl border border-stone-200">
          
          {/* Metric 1: Costo Insumos */}
          <div className="bg-white p-3.5 rounded-xl border border-stone-200">
            <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block">
              FOOD COST POR PLATILLO
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-mono text-xl font-black text-[#1400B9]">
                ${workingSummary.foodCost.toFixed(2)} MXN
              </span>
              <span className="text-[10px] font-bold text-stone-500 font-mono">
                ({workingSummary.foodCostPercent}% FC)
              </span>
            </div>
            <div className="text-[10px] text-stone-500 mt-1 flex items-center gap-1">
              <span>Original:</span>
              <span className="font-mono font-bold">${originalSummary.foodCost.toFixed(2)}</span>
              {activeSummary.foodCost !== originalSummary.foodCost && (
                <span className={`font-bold ${activeSummary.foodCost > originalSummary.foodCost ? 'text-rose-600' : 'text-emerald-600'}`}>
                  ({activeSummary.foodCost > originalSummary.foodCost ? '+' : ''}
                  ${(activeSummary.foodCost - originalSummary.foodCost).toFixed(2)})
                </span>
              )}
            </div>
          </div>

          {/* Metric 2: Ganancia Bruta */}
          <div className="bg-white p-3.5 rounded-xl border border-stone-200">
            <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block">
              GANANCIA BRUTA
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-mono text-xl font-black text-stone-900">
                ${workingSummary.grossProfit.toFixed(2)} MXN
              </span>
              <span className="text-[10px] font-bold text-emerald-600 font-mono">
                {workingSummary.grossMarginPercent}%
              </span>
            </div>
            <p className="text-[10px] text-stone-500 mt-1">
              Precio venta (${currentProduct.price.toFixed(2)}) - Food Cost
            </p>
          </div>

          {/* Metric 3: Ganancia Neta Específica */}
          <div className="bg-white p-3.5 rounded-xl border border-stone-200">
            <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block">
              GANANCIA NETA ESPECÍFICA
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-mono text-xl font-black text-emerald-700">
                ${workingSummary.netProfit.toFixed(2)} MXN
              </span>
              <span className="text-[10px] font-bold text-emerald-700 font-mono bg-emerald-100 px-1.5 py-0.5 rounded">
                {workingSummary.netMarginPercent}% NETO
              </span>
            </div>
            <p className="text-[10px] text-stone-500 mt-1">
              Menos empaque (${workingSummary.packagingCost.toFixed(2)}) e indirectos (${workingSummary.indirectCost.toFixed(2)})
            </p>
          </div>

          {/* Metric 4: Precios Sugeridos */}
          <div className="bg-stone-900 text-white p-3.5 rounded-xl flex flex-col justify-between">
            <span className="text-[9px] text-stone-400 font-bold uppercase tracking-widest block">
              PRECIO SUGERIDO (28% FC)
            </span>
            <div className="font-mono text-lg font-black text-amber-400 my-0.5">
              ${workingSummary.suggestedPrice28.toFixed(2)} MXN
            </div>
            <div className="flex justify-between items-center text-[10px] text-stone-400">
              <span>Al 32% FC:</span>
              <span className="font-mono font-bold text-white">${workingSummary.suggestedPrice32.toFixed(2)}</span>
            </div>
          </div>

        </div>

        {/* VERSION SYNC ACTIONS */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-stone-100 rounded-2xl text-xs">
          <div className="flex items-center gap-2 text-stone-700">
            <span className="font-bold">Modo actual:</span>
            <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] ${
              recipeVersionMode === 'active' ? 'bg-[#1400B9] text-white' : 'bg-amber-600 text-white'
            }`}>
              {recipeVersionMode === 'active' ? 'Receta En Uso (Producción)' : 'Receta Original (Presupuesto Base)'}
            </span>
            <span className="text-stone-500 text-[11px]">
              ({currentWorkingRecipe.length} insumos registrados)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRestoreFromOriginal}
              className="px-3 py-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 font-bold flex items-center gap-1.5 text-xs transition-colors cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-amber-700" />
              <span>Copiar de Original a En Uso</span>
            </button>
            <button
              onClick={handleSaveActiveAsOriginal}
              className="px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-900 text-white font-bold flex items-center gap-1.5 text-xs transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-emerald-400" />
              <span>Guardar En Uso como Nueva Base Original</span>
            </button>
          </div>
        </div>

        {/* INGREDIENTS TABLE */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <h4 className="font-bold text-stone-900 text-sm flex items-center gap-2">
              <Boxes className="w-4 h-4 text-[#1400B9]" />
              <span>Desglose de Insumos de la Receta</span>
            </h4>

            {/* Toggle Table View: Per Serving vs Whole Batch */}
            <div className="flex items-center gap-2 bg-stone-100 p-1 rounded-xl text-xs font-bold">
              <span className="text-[11px] text-stone-500 pl-1">Ver cantidades en:</span>
              <button
                type="button"
                onClick={() => setTableDisplayMode('per_portion')}
                className={`px-2.5 py-1 rounded-lg text-xs transition-all ${
                  tableDisplayMode === 'per_portion'
                    ? 'bg-white text-[#1400B9] shadow-2xs font-black'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                1 Porción Servida
              </button>
              <button
                type="button"
                onClick={() => setTableDisplayMode('batch_total')}
                className={`px-2.5 py-1 rounded-lg text-xs transition-all ${
                  tableDisplayMode === 'batch_total'
                    ? 'bg-white text-[#1400B9] shadow-2xs font-black'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Lote Completo ({currentYieldPortions} porciones)
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-stone-200">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-stone-100 text-stone-700 font-bold uppercase tracking-wider border-b border-stone-200">
                  <th className="p-3">Insumo / Materia Prima</th>
                  <th className="p-3">Presentación de Compra</th>
                  <th className="p-3">
                    {tableDisplayMode === 'per_portion' ? 'Cantidad por Platillo' : `Cantidad Lote (${currentYieldPortions} porciones)`}
                  </th>
                  <th className="p-3">Rendimiento / Merma</th>
                  <th className="p-3">Costo Real Unitario</th>
                  <th className="p-3 text-right">
                    {tableDisplayMode === 'per_portion' ? 'Importe Platillo' : 'Importe Lote'}
                  </th>
                  <th className="p-3 text-center">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {currentWorkingRecipe.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-stone-400 italic">
                      <div className="max-w-md mx-auto space-y-2">
                        <Boxes className="w-8 h-8 text-stone-300 mx-auto" />
                        <p className="font-bold text-stone-600 text-xs">
                          Aún no has agregado insumos a esta receta.
                        </p>
                        <p className="text-[11px] text-stone-400">
                          Usa la barra inferior para registrar y agregar tus insumos reales (harina, huevo, leche, pan, etc.) y define cuántas porciones rinde tu preparación.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  currentWorkingRecipe.map((recItem) => {
                    const inv = inventory.find((i) => i.id === recItem.inventoryItemId);
                    const costCalc = calculateRecipeItemCost(recItem, inv);
                    const isRowEditing = editingRowId === recItem.id;

                    const packageDesc = recItem.manualCostConfig?.isManualMode
                      ? `$${recItem.manualCostConfig.purchasePrice.toFixed(2)} / ${recItem.manualCostConfig.purchaseQuantity} ${recItem.manualCostConfig.purchaseUnit}${
                          recItem.manualCostConfig.approxPiecesPerPackage
                            ? ` (≈${recItem.manualCostConfig.approxPiecesPerPackage} pzas)`
                            : ''
                        }`
                      : inv
                      ? `${inv.packageType || 'pza'} de ${inv.packageContent || 1} ${inv.packageUnit || inv.unit} ($${(inv.packageCost || inv.costPerUnit).toFixed(2)})${
                          inv.approxPiecesPerPackage ? ` · ≈${inv.approxPiecesPerPackage} pzas` : ''
                        }`
                      : 'Manual';

                    const displayedQty = tableDisplayMode === 'per_portion'
                      ? recItem.quantity
                      : Number((recItem.quantity * currentYieldPortions).toFixed(2));

                    const displayedCost = tableDisplayMode === 'per_portion'
                      ? costCalc.cost
                      : costCalc.cost * currentYieldPortions;

                    const activeManualConfig = recItem.manualCostConfig?.isManualMode
                      ? recItem.manualCostConfig
                      : {
                          isManualMode: true,
                          purchasePrice: inv ? (inv.packageCost || inv.costPerUnit || 0) : 0,
                          purchaseQuantity: inv ? (inv.packageContent || 1) : 1,
                          purchaseUnit: ((inv?.packageUnit || inv?.unit || 'kg') as any),
                          approxPiecesPerPackage: inv?.approxPiecesPerPackage
                        };

                    return (
                      <React.Fragment key={recItem.id}>
                        <tr className="hover:bg-stone-50">
                          {/* Name & Notes + Live Formula */}
                          <td className="p-3">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-stone-900">{recItem.ingredientName}</span>
                              {recItem.manualCostConfig?.isManualMode && (
                                <span className="text-[9px] font-black uppercase bg-blue-100 text-[#1400B9] px-1.5 py-0.5 rounded">
                                  Manual
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-emerald-700 font-mono block mt-0.5">
                              📐 {costCalc.calcBreakdown}
                            </span>
                            {recItem.notes && (
                              <span className="text-[10px] text-stone-500 block">
                                {recItem.notes}
                              </span>
                            )}
                          </td>

                          {/* Package Presentation */}
                          <td className="p-3 text-stone-600 font-mono text-[11px]">
                            <div>{packageDesc}</div>
                            <button
                              type="button"
                              onClick={() => setEditingRowId(isRowEditing ? null : recItem.id)}
                              className="text-[10px] font-sans font-bold text-[#1400B9] hover:underline mt-0.5 cursor-pointer"
                            >
                              {isRowEditing ? '▲ Ocultar simulador' : '✎ Ajustar precio / fórmula'}
                            </button>
                          </td>

                          {/* Quantity & Unit editable */}
                          <td className="p-3">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                step="any"
                                min="0"
                                value={displayedQty}
                                onChange={(e) => {
                                  const inputVal = parseFloat(e.target.value);
                                  if (!isNaN(inputVal)) {
                                    const basePerPlate = tableDisplayMode === 'per_portion'
                                      ? inputVal
                                      : inputVal / currentYieldPortions;
                                    handleUpdateIngredientQty(recItem.id, Number(basePerPlate.toFixed(3)));
                                  }
                                }}
                                className="w-16 p-1.5 rounded-lg border border-stone-300 font-mono font-bold text-xs bg-white text-stone-900"
                              />
                              <select
                                value={recItem.unit}
                                onChange={(e) =>
                                  handleUpdateRecipeItemFields(recItem.id, { unit: e.target.value as RecipeItem['unit'] })
                                }
                                className="p-1.5 rounded-lg border border-stone-300 text-xs font-bold bg-white text-stone-800"
                              >
                                <option value="gr">gr</option>
                                <option value="kg">kg</option>
                                <option value="ml">ml</option>
                                <option value="lt">lt</option>
                                <option value="pza">pza / huevo</option>
                                <option value="rebanada">rebanada</option>
                                <option value="cda">cda (15ml)</option>
                                <option value="cdta">cdta (5ml)</option>
                                <option value="taza">taza (240ml)</option>
                                <option value="oz">oz</option>
                              </select>
                            </div>
                          </td>

                          {/* Yield / Merma editable */}
                          <td className="p-3">
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                step="any"
                                min="1"
                                max="100"
                                value={costCalc.effectiveYield}
                                onChange={(e) => {
                                  const val = parseFloat(e.target.value);
                                  if (!isNaN(val) && val > 0 && val <= 100) {
                                    handleUpdateRecipeItemFields(recItem.id, { yieldPercent: val });
                                  }
                                }}
                                className="w-14 p-1 rounded-lg border border-stone-300 font-mono font-bold text-xs bg-white text-center"
                              />
                              <span className="text-[11px] font-bold text-stone-600">%</span>
                            </div>
                            {costCalc.effectiveYield < 100 && (
                              <span className="text-[9px] text-amber-700 block mt-0.5">
                                ({100 - costCalc.effectiveYield}% merma)
                              </span>
                            )}
                          </td>

                          {/* Real unit cost */}
                          <td className="p-3 font-mono text-stone-600 text-[11px]">
                            ${costCalc.unitCostUsed.toFixed(4)} / {recItem.unit}
                          </td>

                          {/* Subtotal */}
                          <td className="p-3 font-mono font-black text-stone-900 text-right text-xs">
                            ${displayedCost.toFixed(2)} MXN
                          </td>

                          {/* Delete button */}
                          <td className="p-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveIngredient(recItem.id)}
                              className="p-1 text-stone-400 hover:text-rose-600 rounded hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Eliminar insumo"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>

                        {/* EXPANDABLE INLINE SANDBOX FOR PLAYING WITH THIS INGREDIENT'S PURCHASE FORMULA */}
                        {isRowEditing && (
                          <tr className="bg-blue-50/70 border-b border-blue-200">
                            <td colSpan={7} className="p-3">
                              <div className="flex flex-wrap items-end gap-3 text-xs">
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-stone-700 block">Pagas ($):</label>
                                  <input
                                    type="number"
                                    step="any"
                                    min="0"
                                    value={activeManualConfig.purchasePrice}
                                    onChange={(e) =>
                                      handleUpdateRecipeItemFields(recItem.id, {
                                        manualCostConfig: {
                                          ...activeManualConfig,
                                          isManualMode: true,
                                          purchasePrice: parseFloat(e.target.value) || 0
                                        }
                                      })
                                    }
                                    className="w-24 p-1.5 rounded-lg border border-stone-300 font-mono font-bold bg-white"
                                  />
                                </div>

                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-stone-700 block">Por Cantidad:</label>
                                  <div className="flex gap-1">
                                    <input
                                      type="number"
                                      step="any"
                                      min="0"
                                      value={activeManualConfig.purchaseQuantity}
                                      onChange={(e) =>
                                        handleUpdateRecipeItemFields(recItem.id, {
                                          manualCostConfig: {
                                            ...activeManualConfig,
                                            isManualMode: true,
                                            purchaseQuantity: parseFloat(e.target.value) || 1
                                          }
                                        })
                                      }
                                      className="w-20 p-1.5 rounded-lg border border-stone-300 font-mono font-bold bg-white"
                                    />
                                    <select
                                      value={activeManualConfig.purchaseUnit}
                                      onChange={(e) =>
                                        handleUpdateRecipeItemFields(recItem.id, {
                                          manualCostConfig: {
                                            ...activeManualConfig,
                                            isManualMode: true,
                                            purchaseUnit: e.target.value as any
                                          }
                                        })
                                      }
                                      className="p-1.5 rounded-lg border border-stone-300 font-bold bg-white"
                                    >
                                      <option value="kg">kg</option>
                                      <option value="gr">gr</option>
                                      <option value="lt">lt</option>
                                      <option value="ml">ml</option>
                                      <option value="pza">pza</option>
                                      <option value="rebanada">rebanada</option>
                                    </select>
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-stone-700 block">
                                    Aprox. Piezas / Rebanadas (si aplica):
                                  </label>
                                  <input
                                    type="number"
                                    step="any"
                                    min="0"
                                    placeholder="Ej. 16 huevos"
                                    value={activeManualConfig.approxPiecesPerPackage ?? ''}
                                    onChange={(e) => {
                                      const val = parseFloat(e.target.value);
                                      handleUpdateRecipeItemFields(recItem.id, {
                                        manualCostConfig: {
                                          ...activeManualConfig,
                                          isManualMode: true,
                                          approxPiecesPerPackage: !isNaN(val) && val > 0 ? val : undefined
                                        }
                                      });
                                    }}
                                    className="w-32 p-1.5 rounded-lg border border-stone-300 font-mono font-bold bg-white"
                                  />
                                </div>

                                <div className="flex-1 text-[11px] font-mono text-[#1400B9] font-bold bg-white px-3 py-2 rounded-xl border border-blue-200">
                                  Resultado en vivo: {costCalc.calcBreakdown} = ${costCalc.cost.toFixed(2)} MXN / platillo
                                </div>

                                <button
                                  type="button"
                                  onClick={() => setEditingRowId(null)}
                                  className="px-3 py-1.5 bg-[#1400B9] text-white rounded-lg font-bold text-xs cursor-pointer"
                                >
                                  Listo
                                </button>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })
                )}

                {/* Subtotals & Integrations */}
                <tr className="bg-stone-50 font-bold border-t border-stone-200">
                  <td colSpan={5} className="p-3 text-stone-700">
                    Costo Directo Insumos {tableDisplayMode === 'per_portion' ? '(Food Cost por Platillo):' : `(Lote Completo de ${currentYieldPortions} porciones):`}
                  </td>
                  <td className="p-3 text-right font-mono text-[#1400B9] font-black text-sm">
                    ${(tableDisplayMode === 'per_portion' ? workingSummary.foodCost : workingSummary.batchFoodCost).toFixed(2)} MXN
                  </td>
                  <td></td>
                </tr>

                <tr className="bg-stone-50 text-stone-700">
                  <td colSpan={3} className="p-3">
                    Empaque Biodegradable & Servilleta Kraft (por platillo):
                  </td>
                  <td colSpan={2} className="p-3">
                    <div className="flex items-center gap-1 font-mono text-xs">
                      <span>$</span>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={currentProduct.packagingCost ?? 3.50}
                        onChange={(e) =>
                          onUpdateProduct(currentProduct.id, {
                            packagingCost: parseFloat(e.target.value) || 0
                          })
                        }
                        className="w-16 p-1 rounded border border-stone-300 font-bold bg-white"
                      />
                    </div>
                  </td>
                  <td className="p-3 text-right font-mono font-bold">
                    ${workingSummary.packagingCost.toFixed(2)} MXN
                  </td>
                  <td></td>
                </tr>

                <tr className="bg-stone-50 text-stone-700">
                  <td colSpan={3} className="p-3">
                    Costos Indirectos & Merma Operativa:
                  </td>
                  <td colSpan={2} className="p-3">
                    <div className="flex items-center gap-1 font-mono text-xs">
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={currentProduct.indirectCostPercent ?? 5.0}
                        onChange={(e) =>
                          onUpdateProduct(currentProduct.id, {
                            indirectCostPercent: parseFloat(e.target.value) || 0
                          })
                        }
                        className="w-14 p-1 rounded border border-stone-300 font-bold bg-white"
                      />
                      <span>% sobre venta</span>
                    </div>
                  </td>
                  <td className="p-3 text-right font-mono font-bold">
                    ${workingSummary.indirectCost.toFixed(2)} MXN
                  </td>
                  <td></td>
                </tr>

                <tr className="bg-[#FAF8F5] border-t-2 border-stone-300 font-black">
                  <td colSpan={5} className="p-3 text-[#1400B9] text-sm">
                    COSTO TOTAL REAL INTEGRADO POR PLATILLO:
                  </td>
                  <td className="p-3 text-right font-mono text-[#1400B9] text-base font-black">
                    ${workingSummary.totalCost.toFixed(2)} MXN
                  </td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* ADD INGREDIENT SECTION */}
        <div className="bg-stone-50 p-4 rounded-3xl border border-stone-200 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <span className="font-bold text-xs text-stone-900 flex items-center gap-1.5 uppercase tracking-wider">
              <Plus className="w-4 h-4 text-[#1400B9]" />
              <span>Agregar Insumo a la Receta</span>
            </span>

            <div className="flex flex-wrap items-center gap-2">
              {/* Sauce & Liquids Calculator Button */}
              <button
                type="button"
                onClick={() => {
                  setShowSauceAssistant(!showSauceAssistant);
                  if (showBatchAssistant) setShowBatchAssistant(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  showSauceAssistant
                    ? 'bg-rose-600 text-white shadow-2xs'
                    : 'bg-white border border-rose-300 text-rose-700 hover:bg-rose-50'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-rose-500" />
                <span>Calculadora Salsas & Líquidos (Jitomate, Chiles, ml)</span>
              </button>

              {/* Quick Add Insumo Button */}
              <button
                type="button"
                onClick={() => setIsQuickInsumoModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-white border border-[#1400B9] text-[#1400B9] hover:bg-blue-50 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Registrar en Almacén</span>
              </button>

              {/* Batch Helper Trigger Button */}
              <button
                type="button"
                onClick={() => {
                  setShowBatchAssistant(!showBatchAssistant);
                  if (showSauceAssistant) setShowSauceAssistant(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  showBatchAssistant
                    ? 'bg-[#1400B9] text-white shadow-2xs'
                    : 'bg-stone-200 hover:bg-stone-300 text-stone-800'
                }`}
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Calculadora Lotes / Raciones</span>
              </button>
            </div>
          </div>

          {/* MODE SWITCHER TABS: MANUAL SIMULATOR VS WAREHOUSE CATALOG */}
          <div className="flex flex-wrap gap-2 bg-stone-200/70 p-1.5 rounded-2xl">
            <button
              type="button"
              onClick={() => setAddMode('manual')}
              className={`flex-1 min-w-[200px] py-2 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                addMode === 'manual'
                  ? 'bg-[#1400B9] text-white shadow-sm'
                  : 'text-stone-700 hover:bg-white/70'
              }`}
            >
              <span>✍️ Carga Manual / Simular Números</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-black ${
                addMode === 'manual' ? 'bg-white/20 text-white' : 'bg-stone-300 text-stone-700'
              }`}>
                Libre
              </span>
            </button>
            <button
              type="button"
              onClick={() => setAddMode('catalog')}
              className={`flex-1 min-w-[200px] py-2 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                addMode === 'catalog'
                  ? 'bg-stone-900 text-white shadow-sm'
                  : 'text-stone-700 hover:bg-white/70'
              }`}
            >
              <span>📦 Desde Almacén ({inventory.length})</span>
            </button>
          </div>

          {/* SAUCE & LIQUIDS ASSISTANT DRAWER (Available regardless of inventory count) */}
          {showSauceAssistant && (
            <div className="bg-rose-50/70 p-5 rounded-3xl border-2 border-dashed border-rose-300 space-y-5 animate-in fade-in">
              {/* Top Bar with Presets */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-rose-200/80 pb-4">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-rose-700">
                    <Flame className="w-5 h-5 text-rose-600" />
                    <span className="font-serif font-black text-sm uppercase tracking-wide">
                      Calculadora de Rendimiento de Salsas & Líquidos
                    </span>
                    <span className="text-[10px] bg-rose-200 text-rose-800 font-bold px-2 py-0.5 rounded-full">
                      De Sólidos a Mililitros
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 max-w-xl">
                    Calcula con exactitud cuánto rinde en salsa 1 kg de jitomate/tomate, chiles, cebolla y ajo, y qué porción en ml se le sirve a cada platillo.
                  </p>
                </div>

                {/* Presets */}
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="text-[10px] font-bold text-stone-500 mr-1">Plantillas:</span>
                  <button
                    type="button"
                    onClick={() => handleLoadSaucePreset('roja_chilaquiles')}
                    className="px-2.5 py-1 bg-white hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-xl font-bold text-[11px] transition-colors cursor-pointer"
                    title="1kg Jitomate + 5 Chiles = 1,200ml salsa (180ml por orden)"
                  >
                    🔴 Roja Chilaquiles
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLoadSaucePreset('verde_chilaquiles')}
                    className="px-2.5 py-1 bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl font-bold text-[11px] transition-colors cursor-pointer"
                    title="1.2kg Tomate Verde + 4 Jalapeños = 1,400ml salsa (180ml por orden)"
                  >
                    🟢 Verde Chilaquiles
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLoadSaucePreset('pomodoro')}
                    className="px-2.5 py-1 bg-white hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-xl font-bold text-[11px] transition-colors cursor-pointer"
                    title="1.5kg Jitomate = 1,000ml Pomodoro (120ml por orden)"
                  >
                    🍅 Pomodoro
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLoadSaucePreset('aderezo')}
                    className="px-2.5 py-1 bg-white hover:bg-blue-100 text-blue-800 border border-blue-200 rounded-xl font-bold text-[11px] transition-colors cursor-pointer"
                    title="500ml Aderezo Chipotle (60ml por platillo)"
                  >
                    🥑 Drizzle / Aderezo
                  </button>
                </div>
              </div>

              {/* Sauce Config: Name, Yield Volume & Serving Portion */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-4 rounded-2xl border border-rose-200">
                <div className="space-y-1 sm:col-span-1">
                  <label className="text-[11px] font-bold text-stone-700">Nombre de la Salsa / Líquido:</label>
                  <input
                    type="text"
                    value={sauceName}
                    onChange={(e) => setSauceName(e.target.value)}
                    className="w-full p-2 rounded-xl border border-stone-300 text-xs font-bold text-stone-900 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-rose-500"
                    placeholder="Ej. Salsa Roja para Chilaquiles"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-[11px] font-bold text-stone-700">Rendimiento Total Obtenido:</label>
                    <span className="text-[10px] text-stone-400 font-mono">al licuar/cocer</span>
                  </div>
                  <div className="flex gap-1.5 items-center">
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={sauceTotalLiquidMl}
                      onChange={(e) => setSauceTotalLiquidMl(e.target.value)}
                      className="w-24 p-2 rounded-xl border border-stone-300 text-xs font-mono font-black text-rose-700 bg-white"
                    />
                    <span className="font-bold text-stone-600 text-xs">ml (o {(parseFloat(sauceTotalLiquidMl) / 1000 || 1.2).toFixed(2)} Litros)</span>
                  </div>
                  <div className="flex gap-1 pt-1">
                    {[800, 1200, 1500, 2000, 3000].map(vol => (
                      <button
                        key={vol}
                        type="button"
                        onClick={() => setSauceTotalLiquidMl(vol.toString())}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold cursor-pointer ${
                          sauceTotalLiquidMl === vol.toString() ? 'bg-rose-600 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                        }`}
                      >
                        {vol}ml
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-[11px] font-bold text-stone-700">Porción Servida por Platillo:</label>
                    <span className="text-[10px] text-stone-400 font-mono">cucharón / ración</span>
                  </div>
                  <div className="flex gap-1.5 items-center">
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={saucePortionMl}
                      onChange={(e) => setSaucePortionMl(e.target.value)}
                      className="w-24 p-2 rounded-xl border border-stone-300 text-xs font-mono font-black text-[#1400B9] bg-white"
                    />
                    <span className="font-bold text-stone-600 text-xs">ml por platillo</span>
                  </div>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {[
                      { ml: 60, label: '60ml (Aderezo)' },
                      { ml: 120, label: '120ml (Media)' },
                      { ml: 180, label: '180ml (Chilaquiles)' },
                      { ml: 240, label: '240ml (Tazón)' }
                    ].map(p => (
                      <button
                        key={p.ml}
                        type="button"
                        onClick={() => setSaucePortionMl(p.ml.toString())}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                          saucePortionMl === p.ml.toString() ? 'bg-[#1400B9] text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Solid Ingredients Table for Sauce */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <h5 className="font-bold text-xs text-stone-900 flex items-center gap-1.5">
                    <span>Ingredientes Sólidos del Lote (Jitomate, Chiles, Cebolla, etc.):</span>
                  </h5>
                  <span className="text-[11px] text-stone-500 font-medium">
                    Costo total calculado automáticamente con merma
                  </span>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-stone-100 text-stone-700 font-bold uppercase tracking-wider border-b border-stone-200 text-[10px]">
                        <th className="p-2.5">Insumo</th>
                        <th className="p-2.5">Cantidad en Lote</th>
                        <th className="p-2.5">Costo Unitario ($)</th>
                        <th className="p-2.5">Rendimiento (%)</th>
                        <th className="p-2.5 text-right">Subtotal Lote</th>
                        <th className="p-2.5 text-center">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {sauceIngredients.map((sItem) => {
                        const yFactor = (sItem.yieldPercent && sItem.yieldPercent > 0) ? (sItem.yieldPercent / 100) : 1;
                        let lineCost = 0;
                        if (sItem.unit === 'kg' || sItem.unit === 'lt') {
                          lineCost = sItem.batchQuantity * (sItem.unitCost / yFactor);
                        } else if (sItem.unit === 'gr' || sItem.unit === 'ml') {
                          lineCost = (sItem.batchQuantity / 1000) * (sItem.unitCost / yFactor);
                        } else {
                          lineCost = sItem.batchQuantity * (sItem.unitCost / yFactor);
                        }

                        return (
                          <tr key={sItem.id} className="hover:bg-rose-50/40">
                            <td className="p-2.5 font-bold text-stone-900">
                              <input
                                type="text"
                                value={sItem.name}
                                onChange={(e) => handleUpdateSauceIngredient(sItem.id, 'name', e.target.value)}
                                className="p-1 rounded border border-stone-200 w-full text-xs font-bold"
                              />
                            </td>
                            <td className="p-2.5">
                              <div className="flex items-center gap-1">
                                <input
                                  type="number"
                                  step="any"
                                  min="0"
                                  value={sItem.batchQuantity}
                                  onChange={(e) => handleUpdateSauceIngredient(sItem.id, 'batchQuantity', parseFloat(e.target.value) || 0)}
                                  className="w-16 p-1 rounded border border-stone-300 font-mono font-bold text-xs"
                                />
                                <select
                                  value={sItem.unit}
                                  onChange={(e) => handleUpdateSauceIngredient(sItem.id, 'unit', e.target.value)}
                                  className="p-1 rounded border border-stone-300 font-medium text-xs bg-white"
                                >
                                  <option value="kg">kg</option>
                                  <option value="gr">gr</option>
                                  <option value="pza">pzas</option>
                                  <option value="lt">lt</option>
                                  <option value="ml">ml</option>
                                </select>
                              </div>
                            </td>
                            <td className="p-2.5">
                              <div className="flex items-center gap-1 font-mono text-xs">
                                <span>$</span>
                                <input
                                  type="number"
                                  step="any"
                                  min="0"
                                  value={sItem.unitCost}
                                  onChange={(e) => handleUpdateSauceIngredient(sItem.id, 'unitCost', parseFloat(e.target.value) || 0)}
                                  className="w-16 p-1 rounded border border-stone-300 font-bold"
                                />
                                <span className="text-[10px] text-stone-500">/{sItem.unit === 'gr' ? 'kg' : sItem.unit}</span>
                              </div>
                            </td>
                            <td className="p-2.5 font-mono">
                              <div className="flex items-center gap-1">
                                <input
                                  type="number"
                                  step="any"
                                  min="1"
                                  max="100"
                                  value={sItem.yieldPercent || 100}
                                  onChange={(e) => handleUpdateSauceIngredient(sItem.id, 'yieldPercent', parseFloat(e.target.value) || 100)}
                                  className="w-14 p-1 rounded border border-stone-300 font-bold"
                                />
                                <span className="text-[10px] text-stone-500">%</span>
                              </div>
                            </td>
                            <td className="p-2.5 font-mono font-bold text-stone-900 text-right">
                              ${lineCost.toFixed(2)} MXN
                            </td>
                            <td className="p-2.5 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveSauceIngredient(sItem.id)}
                                className="p-1 text-stone-400 hover:text-rose-600 rounded cursor-pointer"
                                title="Quitar ingrediente"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Add row to sauce */}
                <div className="flex flex-wrap items-center gap-2 pt-1 bg-white p-2.5 rounded-2xl border border-stone-200">
                  <span className="text-[11px] font-bold text-stone-700 pl-1">+ Añadir otro insumo:</span>
                  <input
                    type="text"
                    placeholder="Ej. Epazote, Caldo de pollo, Sal marina"
                    value={newSauceIngName}
                    onChange={(e) => setNewSauceIngName(e.target.value)}
                    className="p-1.5 rounded-xl border border-stone-300 text-xs flex-1 min-w-[150px]"
                  />
                  <input
                    type="number"
                    step="any"
                    min="0"
                    placeholder="Cantidad"
                    value={newSauceIngQty}
                    onChange={(e) => setNewSauceIngQty(e.target.value)}
                    className="w-20 p-1.5 rounded-xl border border-stone-300 text-xs font-mono font-bold"
                  />
                  <select
                    value={newSauceIngUnit}
                    onChange={(e) => setNewSauceIngUnit(e.target.value as any)}
                    className="p-1.5 rounded-xl border border-stone-300 text-xs bg-white font-bold"
                  >
                    <option value="gr">gr</option>
                    <option value="kg">kg</option>
                    <option value="pza">pza</option>
                    <option value="ml">ml</option>
                    <option value="lt">lt</option>
                  </select>
                  <div className="flex items-center gap-1 font-mono text-xs">
                    <span>$</span>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      placeholder="Costo"
                      value={newSauceIngCost}
                      onChange={(e) => setNewSauceIngCost(e.target.value)}
                      className="w-16 p-1.5 rounded-xl border border-stone-300 text-xs font-bold"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddSauceIngredient}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Añadir
                  </button>
                </div>
              </div>

              {/* RESULTS & BREAKDOWN PER DISH */}
              <div className="bg-white p-4 rounded-2xl border-2 border-rose-200 space-y-3">
                <div className="flex items-center gap-2 text-rose-800">
                  <Sparkles className="w-4 h-4" />
                  <span className="font-serif font-black text-sm uppercase">
                    Resultado del Rendimiento & Desglose por Platillo Servido
                  </span>
                </div>

                {/* 4 Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="bg-rose-50/60 p-3 rounded-xl border border-rose-200">
                    <span className="text-[10px] text-stone-500 font-bold uppercase block">
                      Rendimiento en Platillos
                    </span>
                    <div className="font-mono text-lg font-black text-rose-800 mt-0.5">
                      {currentSauceCalc.portionsProduced} Platillos
                    </div>
                    <span className="text-[10px] text-stone-500">
                      con {currentSauceCalc.portionMl} ml cada uno
                    </span>
                  </div>

                  <div className="bg-stone-50 p-3 rounded-xl border border-stone-200">
                    <span className="text-[10px] text-stone-500 font-bold uppercase block">
                      Costo Total del Lote
                    </span>
                    <div className="font-mono text-lg font-black text-stone-900 mt-0.5">
                      ${currentSauceCalc.totalBatchCost.toFixed(2)} MXN
                    </div>
                    <span className="text-[10px] text-stone-500">
                      rinde {currentSauceCalc.totalLiquidYieldMl} ml
                    </span>
                  </div>

                  <div className="bg-stone-50 p-3 rounded-xl border border-stone-200">
                    <span className="text-[10px] text-stone-500 font-bold uppercase block">
                      Costo por Mililitro
                    </span>
                    <div className="font-mono text-lg font-black text-stone-700 mt-0.5">
                      ${currentSauceCalc.costPerMl.toFixed(4)} / ml
                    </div>
                    <span className="text-[10px] text-stone-500">
                      ${(currentSauceCalc.costPerMl * 1000).toFixed(2)} por Litro
                    </span>
                  </div>

                  <div className="bg-[#1400B9]/10 p-3 rounded-xl border-2 border-[#1400B9]/30">
                    <span className="text-[10px] text-[#1400B9] font-black uppercase block">
                      Costo de Salsa por Platillo
                    </span>
                    <div className="font-mono text-xl font-black text-[#1400B9] mt-0.5">
                      ${currentSauceCalc.costPerPortion.toFixed(2)} MXN
                    </div>
                    <span className="text-[10px] font-bold text-stone-600">
                      porción de {currentSauceCalc.portionMl} ml servida
                    </span>
                  </div>
                </div>

                {/* Visual Breakdown of raw materials per portion */}
                <div className="bg-[#FAF8F5] p-3.5 rounded-xl border border-stone-200 space-y-2">
                  <span className="text-xs font-bold text-stone-800 block">
                    🥗 Materia prima que le corresponde a cada platillo con porción de {currentSauceCalc.portionMl} ml:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                    {currentSauceCalc.ingredientsBreakdown.map((bItem, idx) => (
                      <div key={idx} className="bg-white p-2.5 rounded-lg border border-stone-200 flex justify-between items-center text-xs">
                        <div>
                          <span className="font-bold text-stone-900 block">{bItem.name}</span>
                          <span className="text-[10px] text-stone-500 font-mono">
                            {bItem.portionQuantity} {bItem.unit} por platillo
                          </span>
                        </div>
                        <span className="font-mono font-bold text-[#1400B9] text-xs">
                          ${bItem.costPerPortion.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-rose-200/60">
                  <button
                    type="button"
                    onClick={handleSaveSauceToInventory}
                    className="px-3.5 py-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-300 font-bold text-xs text-stone-700 flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="Registra la salsa como preparación líquida en inventario"
                  >
                    <Boxes className="w-4 h-4 text-amber-600" />
                    <span>Guardar Salsa en Almacén</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleApplyBreakdownToRecipe}
                    className="px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-900 font-bold text-xs text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="Inserta los gramos y piezas desglosados (jitomate, chiles, cebolla) directamente a la receta"
                  >
                    <Scale className="w-4 h-4 text-emerald-400" />
                    <span>Insertar Desglose por Platillo</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleApplySauceToRecipe}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 font-bold text-xs text-white flex items-center gap-1.5 shadow-md transition-colors cursor-pointer"
                    title="Agrega la salsa líquida completa con sus mililitros al platillo"
                  >
                    <CheckCircle className="w-4 h-4 text-white" />
                    <span>Insertar Salsa ({currentSauceCalc.portionMl} ml) a la Receta</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* BATCH YIELD ASSISTANT DRAWER */}
          {showBatchAssistant && (
            <div className="bg-[#1400B9]/5 p-4 rounded-2xl border-2 border-dashed border-[#1400B9]/40 space-y-3 animate-in fade-in">
              <div className="flex items-center gap-2 text-[#1400B9]">
                <Scale className="w-4 h-4 font-bold" />
                <span className="font-black text-xs uppercase tracking-wide">
                  Calculadora de Rendimiento por Lote o Porciones
                </span>
              </div>
              <p className="text-xs text-stone-600">
                Ingresa cuánto compras o preparas en bulto y cuántas porciones salen para que el sistema calcule los gramos, mililitros o rebanadas exactas por platillo:
              </p>

              {inventory.length === 0 ? (
                <div className="bg-white p-3 rounded-xl border border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-amber-800 font-medium">
                    Para usar la calculadora por lote desde catálogo, registra primero un insumo o usa el modo Manual arriba marcando "Para todo el lote ({currentYieldPortions} porciones)".
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsQuickInsumoModalOpen(true)}
                    className="px-3 py-1.5 rounded-lg bg-[#1400B9] text-white font-bold text-xs cursor-pointer"
                  >
                    + Registrar Insumo
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-stone-700">Insumo a Porcionar:</label>
                    <select
                      value={selectedInvId}
                      onChange={(e) => setSelectedInvId(e.target.value)}
                      className="w-full p-2 rounded-xl border border-stone-300 text-xs bg-white font-medium"
                    >
                      {inventory.map((inv) => (
                        <option key={inv.id} value={inv.id}>
                          {inv.name} ({inv.packageType || 'pza'} ${inv.packageCost || inv.costPerUnit})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-stone-700">De esta Cantidad:</label>
                    <div className="flex gap-1.5">
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={batchAmount}
                        onChange={(e) => setBatchAmount(e.target.value)}
                        className="w-20 p-2 rounded-xl border border-stone-300 text-xs font-mono font-bold bg-white"
                      />
                      <select
                        value={batchUnit}
                        onChange={(e) => setBatchUnit(e.target.value as any)}
                        className="flex-1 p-2 rounded-xl border border-stone-300 text-xs bg-white font-bold"
                      >
                        <option value="kg">kg (Kilo)</option>
                        <option value="lt">Litro(s)</option>
                        <option value="caja">Caja / Paquete</option>
                        <option value="bote">Bote</option>
                        <option value="gr">Gramos</option>
                        <option value="ml">Mililitros</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-stone-700">Salen estas Porciones:</label>
                    <input
                      type="number"
                      step="any"
                      min="1"
                      value={batchPortionsCount}
                      onChange={(e) => setBatchPortionsCount(e.target.value)}
                      placeholder={`Ej. ${currentYieldPortions} waffles`}
                      className="w-full p-2 rounded-xl border border-stone-300 text-xs font-mono font-bold bg-white"
                    />
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={handleApplyBatchPortion}
                      className="w-full py-2 px-4 rounded-xl bg-[#1400B9] hover:bg-[#100096] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>Calcular e Insertar</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SHARED SCOPE RADIO: FOR WHOLE BATCH VS PER PLATE */}
          <div className="flex flex-wrap items-center gap-4 bg-white p-3 rounded-2xl border border-stone-200 text-xs">
            <span className="font-bold text-stone-700">¿Cómo ingresarás la cantidad que usas?</span>
            <label className="flex items-center gap-2 cursor-pointer font-medium text-stone-800">
              <input
                type="radio"
                name="ingredientScope"
                checked={ingredientScope === 'per_portion'}
                onChange={() => setIngredientScope('per_portion')}
                className="text-[#1400B9] focus:ring-[#1400B9]"
              />
              <span>
                Por platillo individual — ej. 2 huevos, 180 ml leche o 15 gr polvo
              </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer font-medium text-stone-800">
              <input
                type="radio"
                name="ingredientScope"
                checked={ingredientScope === 'for_batch'}
                onChange={() => setIngredientScope('for_batch')}
                className="text-[#1400B9] focus:ring-[#1400B9]"
              />
              <span>
                Para todo el lote ({currentYieldPortions} porciones) — ej. 1 kg harina para {currentYieldPortions} waffles
              </span>
            </label>
          </div>

          {/* MODE 1: MANUAL / FREE SIMULATOR */}
          {addMode === 'manual' ? (
            <form onSubmit={handleAddManualIngredient} className="bg-white p-4 rounded-2xl border-2 border-[#1400B9]/25 space-y-4 shadow-2xs">
              {/* Quick Presets to test & play with numbers */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200">
                <div className="flex items-center gap-1.5 text-xs">
                  <Sparkles className="w-4 h-4 text-[#1400B9]" />
                  <span className="font-bold text-stone-800">Simulador Rápido (carga ejemplos reales y juega con los números):</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleApplyManualPreset('huevo')}
                    className="px-2.5 py-1 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-bold text-[11px] cursor-pointer transition-colors"
                  >
                    🥚 2 Huevos (1kg ≈ 16 pzas)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyManualPreset('leche')}
                    className="px-2.5 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-900 font-bold text-[11px] cursor-pointer transition-colors"
                  >
                    🥛 180ml Leche (1 Lt)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyManualPreset('harina')}
                    className="px-2.5 py-1 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-800 font-bold text-[11px] cursor-pointer transition-colors"
                  >
                    🧇 1kg Harina (Lote)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyManualPreset('aguacate')}
                    className="px-2.5 py-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 font-bold text-[11px] cursor-pointer transition-colors"
                  >
                    🥑 90gr Aguacate (Merma 25%)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyManualPreset('matcha')}
                    className="px-2.5 py-1 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-900 font-bold text-[11px] cursor-pointer transition-colors"
                  >
                    🍵 15gr Polvo (Bolsa 500gr)
                  </button>
                </div>
              </div>

              {/* Manual Fields Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start text-xs">
                {/* 1. Name */}
                <div className="md:col-span-3 space-y-1">
                  <label className="font-bold text-stone-700 block">1. Nombre del Insumo:</label>
                  <input
                    type="text"
                    required
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    placeholder="Ej. Huevo Rojo, Leche, Mantequilla..."
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-bold text-stone-900 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-[#1400B9]"
                  />
                  <span className="text-[10px] text-stone-400 block">
                    No necesita existir en almacén
                  </span>
                </div>

                {/* 2. Purchase Price, Quantity & Approx Pieces */}
                <div className="md:col-span-5 bg-stone-50 p-3 rounded-2xl border border-stone-200 space-y-2">
                  <span className="font-bold text-stone-800 block text-[11px] uppercase tracking-wide">
                    2. ¿Cómo lo compras? (Costo del kilo, litro, bolsa o caja)
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-stone-600 block">Precio Compra ($):</label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        required
                        value={manualPurchasePrice}
                        onChange={(e) => setManualPurchasePrice(e.target.value)}
                        className="w-full p-2 rounded-xl border border-stone-300 font-mono font-bold bg-white"
                        placeholder="48.00"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-stone-600 block">Cantidad:</label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        required
                        value={manualPurchaseQty}
                        onChange={(e) => setManualPurchaseQty(e.target.value)}
                        className="w-full p-2 rounded-xl border border-stone-300 font-mono font-bold bg-white"
                        placeholder="1"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-stone-600 block">Unidad Compra:</label>
                      <select
                        value={manualPurchaseUnit}
                        onChange={(e) => setManualPurchaseUnit(e.target.value as any)}
                        className="w-full p-2 rounded-xl border border-stone-300 font-bold bg-white"
                      >
                        <option value="kg">kg (Kilo)</option>
                        <option value="gr">gr (Gramos)</option>
                        <option value="lt">lt (Litro)</option>
                        <option value="ml">ml (Mililitros)</option>
                        <option value="pza">pza (Piezas)</option>
                        <option value="rebanada">rebanada(s)</option>
                      </select>
                    </div>
                  </div>

                  {/* Optional Pieces Equivalence */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-stone-200/80">
                    <label className="text-[10px] font-bold text-[#1400B9]">
                      ¿Aprox. cuántas piezas / rebanadas trae? (opcional):
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={manualApproxPieces}
                      onChange={(e) => setManualApproxPieces(e.target.value)}
                      placeholder="Ej. 16 huevos o 22 reb"
                      className="w-36 p-1.5 rounded-lg border border-blue-200 font-mono font-bold bg-white text-xs"
                    />
                    <span className="text-[10px] text-stone-500">
                      Útil cuando compras por kg y usas por piezas (ej. 1kg = 16 huevos).
                    </span>
                  </div>
                </div>

                {/* 3. Usage Quantity, Culinary Unit & Yield */}
                <div className="md:col-span-4 bg-blue-50/50 p-3 rounded-2xl border border-blue-200 space-y-2">
                  <span className="font-bold text-[#1400B9] block text-[11px] uppercase tracking-wide">
                    3. {ingredientScope === 'for_batch' ? `Uso en Lote (${currentYieldPortions} porc.)` : '¿Cuánto usas en el platillo?'}
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-stone-600 block">Cantidad usada:</label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        required
                        value={manualUseQty}
                        onChange={(e) => setManualUseQty(e.target.value)}
                        className="w-full p-2 rounded-xl border border-stone-300 font-mono font-black text-[#1400B9] bg-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-stone-600 block">Unidad de Receta:</label>
                      <select
                        value={manualUseUnit}
                        onChange={(e) => setManualUseUnit(e.target.value as RecipeItem['unit'])}
                        className="w-full p-2 rounded-xl border border-stone-300 font-bold bg-white"
                      >
                        <option value="gr">gr (Gramos)</option>
                        <option value="ml">ml (Mililitros)</option>
                        <option value="pza">pza / Huevo</option>
                        <option value="rebanada">Rebanada(s)</option>
                        <option value="kg">kg (Kilos)</option>
                        <option value="lt">lt (Litros)</option>
                        <option value="cda">cda (15 ml)</option>
                        <option value="cdta">cdta (5 ml)</option>
                        <option value="taza">taza (240 ml)</option>
                        <option value="oz">oz (Onza ~28.4g/29.6ml)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-stone-600 block">Rendimiento (%):</label>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          step="any"
                          min="1"
                          max="100"
                          value={manualYieldPct}
                          onChange={(e) => setManualYieldPct(e.target.value)}
                          className="w-full p-2 rounded-xl border border-stone-300 font-mono font-bold bg-white text-center"
                        />
                        <span className="font-bold text-stone-500">%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Formula Breakdown Box */}
              <div className="bg-[#FAF8F5] p-3.5 rounded-2xl border border-stone-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-stone-500 block">
                    📐 Fórmula Calculada en Vivo:
                  </span>
                  <div className="font-mono text-xs font-bold text-emerald-800">
                    {manualLivePreview.calcBreakdown}
                  </div>
                  {ingredientScope === 'for_batch' && currentYieldPortions > 1 && (
                    <span className="text-[11px] text-stone-600 block">
                      Total del lote ({currentYieldPortions} porciones): <strong className="font-mono">${(manualLivePreview.cost * currentYieldPortions).toFixed(2)} MXN</strong> → dividido entre {currentYieldPortions}
                    </span>
                  )}
                </div>

                <div className="bg-white px-4 py-2 rounded-xl border-2 border-[#1400B9]/30 text-right shrink-0">
                  <span className="text-[10px] font-bold text-stone-500 uppercase block">Costo por Platillo</span>
                  <span className="font-mono text-lg font-black text-[#1400B9]">
                    ${manualLivePreview.cost.toFixed(2)} MXN
                  </span>
                </div>
              </div>

              {/* Footer: Save to warehouse checkbox & Add button */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-1">
                <label className="flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={manualAlsoSaveToInv}
                    onChange={(e) => setManualAlsoSaveToInv(e.target.checked)}
                    className="rounded border-stone-300 text-[#1400B9] focus:ring-[#1400B9]"
                  />
                  <span>También guardar este insumo en mi Almacén de Insumos para futuras recetas</span>
                </label>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#1400B9] hover:bg-[#100096] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Agregar a Receta (${manualLivePreview.cost.toFixed(2)} MXN)</span>
                </button>
              </div>
            </form>
          ) : (
            /* MODE 2: FROM INVENTORY CATALOG */
            <>
              {inventory.length === 0 ? (
                <div className="bg-amber-50 border-2 border-dashed border-amber-300 rounded-2xl p-5 text-center space-y-3">
                  <div className="w-12 h-12 bg-amber-100 text-amber-800 rounded-2xl flex items-center justify-center mx-auto">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-amber-900 text-sm">Aún no tienes insumos en tu almacén</h4>
                    <p className="text-xs text-amber-700 max-w-md mx-auto leading-relaxed">
                      Puedes registrar tus insumos de compra en tu catálogo o usar la pestaña <strong>"✍️ Carga Manual / Simular Números"</strong> para costear al instante sin llenar el catálogo primero.
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAddMode('manual')}
                      className="px-5 py-2.5 bg-white hover:bg-stone-100 border border-stone-300 text-stone-800 rounded-xl font-bold text-xs inline-flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <span>✍️ Ir a Carga Manual Libre</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsQuickInsumoModalOpen(true)}
                      className="px-5 py-2.5 bg-[#1400B9] hover:bg-[#100096] text-white rounded-xl font-bold text-xs inline-flex items-center gap-2 shadow-md cursor-pointer transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>+ Registrar Mi Primer Insumo</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* STANDARD INGREDIENT PICKER ROW */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                    <div className="space-y-1 sm:col-span-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[11px] font-bold text-stone-700">Insumo del Catálogo:</label>
                        <button
                          type="button"
                          onClick={() => setIsQuickInsumoModalOpen(true)}
                          className="text-[11px] text-[#1400B9] font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Nuevo Insumo</span>
                        </button>
                      </div>
                      <select
                        value={selectedInvId}
                        onChange={(e) => {
                          if (e.target.value === '__NEW__') {
                            setIsQuickInsumoModalOpen(true);
                            return;
                          }
                          setSelectedInvId(e.target.value);
                          const found = inventory.find((i) => i.id === e.target.value);
                          if (found) {
                            if (found.approxPiecesPerPackage && found.approxPiecesPerPackage > 0) setInputUnit('pza');
                            else if (found.unit === 'rebanada') setInputUnit('rebanada');
                            else if (found.unit === 'lt' || found.unit === 'ml') setInputUnit('ml');
                            else if (found.unit === 'kg' || found.unit === 'gr') setInputUnit('gr');
                            else setInputUnit('pza');
                          }
                        }}
                        className="w-full p-2.5 rounded-xl border border-stone-300 text-xs bg-white font-medium focus:ring-2 focus:ring-[#1400B9]"
                      >
                        {inventory.map((inv) => (
                          <option key={inv.id} value={inv.id}>
                            {inv.name} — {inv.packageType || 'pza'} de {inv.packageContent || 1} {inv.packageUnit || inv.unit} (${inv.packageCost || inv.costPerUnit} MXN)
                            {inv.approxPiecesPerPackage ? ` [≈${inv.approxPiecesPerPackage} pzas]` : ''}
                          </option>
                        ))}
                        <option value="__NEW__">+ Registrar Nuevo Insumo...</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-stone-700">
                        {ingredientScope === 'for_batch' ? `Cantidad Lote (${currentYieldPortions} porc.):` : 'Cantidad por Platillo:'}
                      </label>
                      <div className="flex gap-1.5">
                        <input
                          type="number"
                          step="any"
                          min="0"
                          value={inputQuantity}
                          onChange={(e) => setInputQuantity(e.target.value)}
                          className="w-24 p-2.5 rounded-xl border border-stone-300 text-xs font-mono font-bold bg-white focus:ring-2 focus:ring-[#1400B9]"
                        />
                        <select
                          value={inputUnit}
                          onChange={(e) => setInputUnit(e.target.value as any)}
                          className="flex-1 p-2.5 rounded-xl border border-stone-300 text-xs bg-white font-bold"
                        >
                          <option value="gr">gr (Gramos)</option>
                          <option value="ml">ml (Mililitros)</option>
                          <option value="pza">Pieza / Huevo</option>
                          <option value="rebanada">Rebanada(s)</option>
                          <option value="kg">kg (Kilos)</option>
                          <option value="lt">lt (Litros)</option>
                          <option value="cda">cda (15 ml)</option>
                          <option value="cdta">cdta (5 ml)</option>
                          <option value="taza">taza (240 ml)</option>
                          <option value="oz">oz (Onza)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => handleAddIngredient()}
                        className="w-full py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-black text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Agregar a Receta</span>
                      </button>
                    </div>
                  </div>

                  {/* LIVE CATALOG FORMULA PREVIEW */}
                  {catalogLivePreview && currentSelectedInsumo && (
                    <div className="bg-white p-3 rounded-2xl border border-stone-200 flex flex-wrap justify-between items-center gap-2 text-xs">
                      <div className="font-mono text-emerald-800 font-bold">
                        📐 {catalogLivePreview.calcBreakdown}
                      </div>
                      <div className="font-mono font-black text-[#1400B9]">
                        = ${catalogLivePreview.cost.toFixed(2)} MXN / platillo
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

      </div>

      {/* QUICK INSUMO CREATION MODAL */}
      {isQuickInsumoModalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsQuickInsumoModalOpen(false);
          }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
        >
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-stone-200 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#1400B9]/10 text-[#1400B9] flex items-center justify-center">
                  <Boxes className="w-4 h-4" />
                </div>
                <h3 className="font-serif font-black text-lg text-stone-900">
                  Registrar Nuevo Insumo de Compra
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsQuickInsumoModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuickInsumo} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-stone-700">Nombre del Insumo / Materia Prima:</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Harina de Trigo San Antonio, Huevo San Juan, Pan Brioche"
                  value={quickName}
                  onChange={(e) => setQuickName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-300 font-medium focus:ring-2 focus:ring-[#1400B9]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Categoría:</label>
                  <select
                    value={quickCategory}
                    onChange={(e) => setQuickCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-medium bg-white"
                  >
                    <option value="Harinas y Granos">Harinas y Granos</option>
                    <option value="Lácteos">Lácteos</option>
                    <option value="Huevos y Proteínas">Huevos y Proteínas</option>
                    <option value="Panadería">Panadería</option>
                    <option value="Frutas y Verduras">Frutas y Verduras</option>
                    <option value="Cafetería y Bebidas">Cafetería y Bebidas</option>
                    <option value="Abarrotes y Condimentos">Abarrotes y Condimentos</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Presentación de Compra:</label>
                  <select
                    value={quickPackageType}
                    onChange={(e) => setQuickPackageType(e.target.value as PackageType)}
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-medium bg-white"
                  >
                    <option value="kg">Kilo (Kg)</option>
                    <option value="lt">Litro (Lt)</option>
                    <option value="caja">Caja</option>
                    <option value="bolsa">Bolsa</option>
                    <option value="cono">Cono / Reja (Huevos)</option>
                    <option value="garrafa">Garrafa</option>
                    <option value="bote">Bote</option>
                    <option value="paquete">Paquete</option>
                    <option value="pza">Pieza suelta</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Costo Compra ($):</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    required
                    value={quickPackageCost}
                    onChange={(e) => setQuickPackageCost(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-mono font-bold"
                  />
                  <span className="text-[10px] text-stone-400">Total por paquete</span>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Contenido:</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    required
                    value={quickPackageContent}
                    onChange={(e) => setQuickPackageContent(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-mono font-bold"
                  />
                  <span className="text-[10px] text-stone-400">Ej. 1000gr, 16 reb.</span>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Unidad de Uso:</label>
                  <select
                    value={quickPackageUnit}
                    onChange={(e) => setQuickPackageUnit(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-bold bg-white"
                  >
                    <option value="gr">Gramos (gr)</option>
                    <option value="ml">Mililitros (ml)</option>
                    <option value="rebanada">Rebanada(s)</option>
                    <option value="pza">Pieza / Huevo</option>
                    <option value="kg">Kilogramos (kg)</option>
                    <option value="lt">Litros (lt)</option>
                  </select>
                </div>
              </div>

              {/* Approximate pieces equivalence + live unit/piece cost preview */}
              <div className="bg-blue-50/60 p-3 rounded-2xl border border-blue-200 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <label className="font-bold text-[#1400B9] block">
                      Equivalencia aprox. en piezas / rebanadas (opcional):
                    </label>
                    <span className="text-[10px] text-stone-600">
                      Si compras por kg/caja (ej. 1 kg de huevo ≈ 16 pzas o 1 pan ≈ 20 rebanadas).
                    </span>
                  </div>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    placeholder="Ej. 16"
                    value={quickApproxPieces}
                    onChange={(e) => setQuickApproxPieces(e.target.value)}
                    className="w-28 p-2 rounded-xl border border-blue-300 font-mono font-bold bg-white text-center"
                  />
                </div>
                {(() => {
                  const c = parseFloat(quickPackageCost) || 0;
                  const q = parseFloat(quickPackageContent) || 1;
                  const pcs = parseFloat(quickApproxPieces);
                  return (
                    <div className="text-[11px] font-mono font-bold text-stone-700 bg-white px-3 py-1.5 rounded-xl border border-blue-100 flex flex-wrap justify-between gap-2">
                      <span>Base: ${(c / (q > 0 ? q : 1)).toFixed(4)} / {quickPackageUnit}</span>
                      {!isNaN(pcs) && pcs > 0 && (
                        <span className="text-[#1400B9]">≈ ${(c / pcs).toFixed(2)} MXN por pieza/rebanada</span>
                      )}
                    </div>
                  );
                })()}
              </div>

              <div className="space-y-1 bg-stone-50 p-3 rounded-2xl border border-stone-200">
                <div className="flex justify-between items-center">
                  <label className="font-bold text-stone-700">Rendimiento Aprovechable (%):</label>
                  <span className="font-mono font-bold text-[#1400B9]">{quickYieldPercent}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="100"
                  step="1"
                  value={quickYieldPercent}
                  onChange={(e) => setQuickYieldPercent(e.target.value)}
                  className="w-full accent-[#1400B9]"
                />
                <div className="flex justify-between text-[10px] text-stone-500">
                  <span>50% (alta merma / cáscaras)</span>
                  <span>100% (cero merma: harina, huevo, leche)</span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setIsQuickInsumoModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-stone-600 font-bold hover:bg-stone-100 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#1400B9] hover:bg-[#100096] text-white font-bold shadow-md cursor-pointer"
                >
                  Guardar y Seleccionar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
