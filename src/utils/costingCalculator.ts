import { InventoryItem, RecipeItem, Product } from '../types';

/**
 * Calculates the clean / real unit cost of an inventory item factoring in
 * purchase package presentations and yield/merma percentages.
 */
export function calculateInventoryItemUnitCost(item: Partial<InventoryItem>): {
  baseUnitCost: number;
  realUnitCost: number;
  costDescription: string;
} {
  const yieldPct = (item.yieldPercent && item.yieldPercent > 0) ? item.yieldPercent : 100;
  
  // If package presentation is specified (e.g. Caja de $56 con 16 rebanadas)
  if (item.packageCost && item.packageCost > 0 && item.packageContent && item.packageContent > 0) {
    const baseUnitCost = item.packageCost / item.packageContent;
    const realUnitCost = baseUnitCost / (yieldPct / 100);
    const unitLabel = item.packageUnit || item.unit || 'unidad';
    return {
      baseUnitCost,
      realUnitCost,
      costDescription: `$${baseUnitCost.toFixed(2)} por ${unitLabel} ($${item.packageCost.toFixed(2)} / ${item.packageContent} ${unitLabel}s)`
    };
  }

  // Fallback to standard costPerUnit (e.g. $110 / kg)
  const baseUnitCost = item.costPerUnit || 0;
  const realUnitCost = baseUnitCost / (yieldPct / 100);
  return {
    baseUnitCost,
    realUnitCost,
    costDescription: `$${baseUnitCost.toFixed(2)} por ${item.unit || 'unidad'}`
  };
}

/**
 * Calculates the cost of a single recipe ingredient item against manualCostConfig OR an inventory item.
 * Supports full cross-conversions:
 * - Mass: gr <-> kg <-> oz (28.3495g)
 * - Volume: ml <-> lt <-> cdta (5ml) <-> cda (15ml) <-> taza (240ml) <-> fl oz (29.5735ml)
 * - Count / Approx pieces per purchase: pza / rebanada from approxPiecesPerPackage (e.g. 1kg = ~16 eggs)
 */
export function calculateRecipeItemCost(
  recipeItem: RecipeItem,
  inventoryItem?: InventoryItem
): {
  cost: number;
  unitCostUsed: number;
  effectiveYield: number;
  calcBreakdown: string;
} {
  const effectiveYield =
    recipeItem.yieldPercent && recipeItem.yieldPercent > 0
      ? recipeItem.yieldPercent
      : inventoryItem?.yieldPercent && inventoryItem.yieldPercent > 0
      ? inventoryItem.yieldPercent
      : 100;
  const yieldDivisor = effectiveYield / 100;

  // Determine source purchase specs (either manualCostConfig override OR inventoryItem)
  let totalPurchasePrice = 0;
  let purchaseQty = 1;
  let purchaseUnit = 'pza';
  let approxPieces: number | undefined;

  if (recipeItem.manualCostConfig && recipeItem.manualCostConfig.isManualMode) {
    totalPurchasePrice = recipeItem.manualCostConfig.purchasePrice || 0;
    purchaseQty = recipeItem.manualCostConfig.purchaseQuantity > 0 ? recipeItem.manualCostConfig.purchaseQuantity : 1;
    purchaseUnit = (recipeItem.manualCostConfig.purchaseUnit || 'kg').toLowerCase();
    approxPieces = recipeItem.manualCostConfig.approxPiecesPerPackage;
  } else if (inventoryItem) {
    const hasPackage = Boolean(
      inventoryItem.packageCost &&
        inventoryItem.packageCost > 0 &&
        inventoryItem.packageContent &&
        inventoryItem.packageContent > 0
    );
    if (hasPackage) {
      totalPurchasePrice = inventoryItem.packageCost!;
      purchaseQty = inventoryItem.packageContent!;
      purchaseUnit = (inventoryItem.packageUnit || inventoryItem.unit || 'pza').toLowerCase();
    } else {
      totalPurchasePrice = inventoryItem.costPerUnit || 0;
      purchaseQty = 1;
      purchaseUnit = (inventoryItem.unit || 'pza').toLowerCase();
    }
    approxPieces = inventoryItem.approxPiecesPerPackage;
  } else {
    return { cost: 0, unitCostUsed: 0, effectiveYield, calcBreakdown: 'Sin costo configurado' };
  }

  const baseCostPerPurchaseUnit = totalPurchasePrice / (purchaseQty > 0 ? purchaseQty : 1);
  const itemUnit = recipeItem.unit.toLowerCase();

  const isMassPurchase = purchaseUnit === 'kg' || purchaseUnit === 'kilo' || purchaseUnit === 'gr';
  const isVolPurchase = purchaseUnit === 'lt' || purchaseUnit === 'l' || purchaseUnit === 'litro' || purchaseUnit === 'ml';

  // Helper: normalize purchase to base grams or base ml
  const purchaseInGrams =
    purchaseUnit === 'kg' || purchaseUnit === 'kilo'
      ? purchaseQty * 1000
      : purchaseUnit === 'gr'
      ? purchaseQty
      : null;

  const purchaseInMl =
    purchaseUnit === 'lt' || purchaseUnit === 'l' || purchaseUnit === 'litro'
      ? purchaseQty * 1000
      : purchaseUnit === 'ml'
      ? purchaseQty
      : null;

  // 1. Recipe uses Piece / Slice (`pza` or `rebanada`)
  if (itemUnit === 'pza' || itemUnit === 'pieza' || itemUnit === 'piezas' || itemUnit === 'huevo' || itemUnit === 'rebanada' || itemUnit === 'rebanadas') {
    if (approxPieces && approxPieces > 0) {
      const grossPerPiece = totalPurchasePrice / approxPieces;
      const realPerPiece = grossPerPiece / yieldDivisor;
      const cost = recipeItem.quantity * realPerPiece;
      const unitLbl = itemUnit.startsWith('rebanad') ? 'reb' : 'pza';
      return {
        cost,
        unitCostUsed: realPerPiece,
        effectiveYield,
        calcBreakdown: `$${totalPurchasePrice.toFixed(2)} ÷ ${approxPieces} ${unitLbl} = $${realPerPiece.toFixed(2)}/${unitLbl} × ${recipeItem.quantity} ${unitLbl}`
      };
    }

    // If bought directly in pieces/slices
    const realPerUnit = baseCostPerPurchaseUnit / yieldDivisor;
    const cost = recipeItem.quantity * realPerUnit;
    return {
      cost,
      unitCostUsed: realPerUnit,
      effectiveYield,
      calcBreakdown: `$${realPerUnit.toFixed(2)}/${purchaseUnit} × ${recipeItem.quantity} ${itemUnit}`
    };
  }

  // 2. Recipe uses Mass (`gr`, `kg`, or solid `oz`)
  if (itemUnit === 'gr' || itemUnit === 'kg' || (itemUnit === 'oz' && isMassPurchase)) {
    const recipeInGrams =
      itemUnit === 'kg'
        ? recipeItem.quantity * 1000
        : itemUnit === 'oz'
        ? recipeItem.quantity * 28.3495
        : recipeItem.quantity;

    if (purchaseInGrams && purchaseInGrams > 0) {
      const grossPerGram = totalPurchasePrice / purchaseInGrams;
      const realPerGram = grossPerGram / yieldDivisor;
      const cost = recipeInGrams * realPerGram;
      const unitCostUsed = itemUnit === 'kg' ? realPerGram * 1000 : itemUnit === 'oz' ? realPerGram * 28.3495 : realPerGram;
      return {
        cost,
        unitCostUsed,
        effectiveYield,
        calcBreakdown: `$${totalPurchasePrice.toFixed(2)} / ${purchaseInGrams}g = $${realPerGram.toFixed(4)}/g × ${Number(recipeInGrams.toFixed(1))}g`
      };
    }
  }

  // 3. Recipe uses Volume (`ml`, `lt`, `cdta`, `cda`, `taza`, `oz`)
  if (itemUnit === 'ml' || itemUnit === 'lt' || itemUnit === 'cdta' || itemUnit === 'cda' || itemUnit === 'taza' || itemUnit === 'oz') {
    const mlFactor =
      itemUnit === 'lt'
        ? 1000
        : itemUnit === 'taza'
        ? 240
        : itemUnit === 'cda'
        ? 15
        : itemUnit === 'cdta'
        ? 5
        : itemUnit === 'oz'
        ? 29.5735
        : 1;

    const recipeInMl = recipeItem.quantity * mlFactor;

    if (purchaseInMl && purchaseInMl > 0) {
      const grossPerMl = totalPurchasePrice / purchaseInMl;
      const realPerMl = grossPerMl / yieldDivisor;
      const cost = recipeInMl * realPerMl;
      const unitCostUsed = realPerMl * mlFactor;
      return {
        cost,
        unitCostUsed,
        effectiveYield,
        calcBreakdown: `$${totalPurchasePrice.toFixed(2)} / ${purchaseInMl}ml = $${realPerMl.toFixed(4)}/ml × ${Number(recipeInMl.toFixed(1))}ml`
      };
    }

    // Fallback: if bought in mass (e.g. grams of honey/cream/sugar) and recipe uses cda/cdta/taza
    // Approximate 1g ≈ 1ml density for dry/culinary spoon measurements if no liquid purchase unit
    if (purchaseInGrams && purchaseInGrams > 0 && !isVolPurchase) {
      const grossPerGram = totalPurchasePrice / purchaseInGrams;
      const realPerGram = grossPerGram / yieldDivisor;
      const cost = recipeInMl * realPerGram;
      const unitCostUsed = realPerGram * mlFactor;
      return {
        cost,
        unitCostUsed,
        effectiveYield,
        calcBreakdown: `$${totalPurchasePrice.toFixed(2)} / ${purchaseInGrams}g × ${Number(recipeInMl.toFixed(1))}${itemUnit === 'ml' ? 'ml' : 'g equiv.'}`
      };
    }
  }

  // 4. Generic direct fallback
  const realCost = baseCostPerPurchaseUnit / yieldDivisor;
  const cost = recipeItem.quantity * realCost;
  const calcBreakdown = `${recipeItem.quantity} ${recipeItem.unit} × $${realCost.toFixed(2)}/${purchaseUnit}`;
  return { cost, unitCostUsed: realCost, effectiveYield, calcBreakdown };
}

/**
 * Calculates portion quantity from batch yield:
 * e.g., "De 1 kg de harina salen 6 waffles" -> 1000g / 6 = 166.67g
 * e.g., "De 1 caja (16 rebanadas) salen 8 sandwiches" -> 16 / 8 = 2 rebanadas
 */
export function calculateBatchPortion(
  batchQuantity: number,
  batchUnit: 'kg' | 'lt' | 'caja' | 'paquete' | 'bote' | 'gr' | 'ml',
  portionsProduced: number,
  packageUnitsCount?: number // e.g. 16 rebanadas en 1 caja
): { quantity: number; unit: 'gr' | 'ml' | 'rebanada' | 'pza' | 'kg' | 'lt' } {
  if (portionsProduced <= 0) return { quantity: 0, unit: 'gr' };

  if (batchUnit === 'kg') {
    const totalGrams = batchQuantity * 1000;
    const perPortion = Number((totalGrams / portionsProduced).toFixed(1));
    return { quantity: perPortion, unit: 'gr' };
  }

  if (batchUnit === 'lt') {
    const totalMl = batchQuantity * 1000;
    const perPortion = Number((totalMl / portionsProduced).toFixed(1));
    return { quantity: perPortion, unit: 'ml' };
  }

  if (batchUnit === 'caja' || batchUnit === 'paquete') {
    const totalSlices = (packageUnitsCount && packageUnitsCount > 0) ? (packageUnitsCount * batchQuantity) : (16 * batchQuantity);
    const perPortion = Number((totalSlices / portionsProduced).toFixed(1));
    return { quantity: perPortion, unit: 'rebanada' };
  }

  if (batchUnit === 'gr') {
    const perPortion = Number((batchQuantity / portionsProduced).toFixed(1));
    return { quantity: perPortion, unit: 'gr' };
  }

  if (batchUnit === 'ml') {
    const perPortion = Number((batchQuantity / portionsProduced).toFixed(1));
    return { quantity: perPortion, unit: 'ml' };
  }

  return { quantity: Number((batchQuantity / portionsProduced).toFixed(2)), unit: 'pza' };
}

export interface LiquidSauceIngredientInput {
  id: string;
  name: string;
  batchQuantity: number;
  unit: 'kg' | 'gr' | 'pza' | 'ml' | 'lt';
  unitCost: number; // Costo por unidad
  inventoryItemId?: string;
  yieldPercent?: number; // % merma/aprovechamiento
}

export interface LiquidSauceCalculation {
  totalLiquidYieldMl: number; // ej. 1200 ml de salsa
  portionMl: number; // ej. 180 ml por platillo
  portionsProduced: number; // 1200 / 180 = 6.67 porciones
  totalBatchCost: number; // Costo acumulado de los ingredientes
  costPerMl: number; // Costo por cada mililitro de salsa
  costPerPortion: number; // Costo de la porción en el platillo (180 ml)
  ingredientsBreakdown: Array<{
    name: string;
    batchQuantity: number;
    unit: string;
    portionQuantity: number; // ej. 150 gr de jitomate por orden
    costPerPortion: number;
    inventoryItemId?: string;
    note: string;
  }>;
}

/**
 * Calculates liquid yield from solid ingredients (e.g. 1kg jitomate + 5 chiles + cebolla = 1200ml salsa)
 * and determines exact grams/pieces per portion in milliliters served to each plate.
 */
export function calculateLiquidSauceYield(
  ingredients: LiquidSauceIngredientInput[],
  totalLiquidYieldMl: number,
  portionMl: number
): LiquidSauceCalculation {
  const portions = (totalLiquidYieldMl > 0 && portionMl > 0)
    ? totalLiquidYieldMl / portionMl
    : 1;

  let totalBatchCost = 0;
  const ingredientsBreakdown = ingredients.map((ing) => {
    const yieldFactor = (ing.yieldPercent && ing.yieldPercent > 0) ? (ing.yieldPercent / 100) : 1;
    let batchCost = 0;
    if (ing.unit === 'kg' || ing.unit === 'lt') {
      batchCost = ing.batchQuantity * (ing.unitCost / yieldFactor);
    } else if (ing.unit === 'gr' || ing.unit === 'ml') {
      batchCost = (ing.batchQuantity / 1000) * (ing.unitCost / yieldFactor);
    } else {
      batchCost = ing.batchQuantity * (ing.unitCost / yieldFactor);
    }

    totalBatchCost += batchCost;

    const portionQty = Number((ing.batchQuantity / (portions > 0 ? portions : 1)).toFixed(2));
    const costPerPortion = Number((batchCost / (portions > 0 ? portions : 1)).toFixed(2));

    return {
      name: ing.name,
      batchQuantity: ing.batchQuantity,
      unit: ing.unit,
      portionQuantity: portionQty,
      costPerPortion,
      inventoryItemId: ing.inventoryItemId,
      note: `${portionQty}${ing.unit} por orden (De ${ing.batchQuantity}${ing.unit} salen ${portions.toFixed(1)} órdenes de ${portionMl}ml)`
    };
  });

  const costPerMl = totalLiquidYieldMl > 0 ? (totalBatchCost / totalLiquidYieldMl) : 0;
  const costPerPortion = Number((portionMl * costPerMl).toFixed(2));

  return {
    totalLiquidYieldMl,
    portionMl,
    portionsProduced: Number(portions.toFixed(2)),
    totalBatchCost: Number(totalBatchCost.toFixed(2)),
    costPerMl: Number(costPerMl.toFixed(5)),
    costPerPortion,
    ingredientsBreakdown
  };
}

export interface DishCostSummary {
  batchFoodCost: number; // Costo total de insumos del lote/receta completa
  recipeYieldPortions: number; // Cantidad de porciones o personas para las que rinde
  foodCost: number; // Costo directo de insumos por porción servida (batchFoodCost / recipeYieldPortions)
  packagingCost: number; // Empaque y servilleta por platillo
  indirectCost: number; // Indirectos / Merma operativa por platillo
  totalCost: number; // Costo total integrado por platillo
  sellingPrice: number; // Precio en carta
  grossProfit: number; // Precio - Food Cost
  grossMarginPercent: number; // (Gross Profit / Precio) * 100
  netProfit: number; // Precio - Costo Total Integrado
  netMarginPercent: number; // (Net Profit / Precio) * 100
  foodCostPercent: number; // (Food Cost / Precio) * 100
  suggestedPrice28: number; // Food Cost / 0.28
  suggestedPrice32: number; // Food Cost / 0.32
  ingredientBreakdown: Array<{
    item: RecipeItem;
    cost: number;
    unitCostUsed: number;
    calcBreakdown: string;
  }>;
}

/**
 * Calculates complete financial and cost summary for a product recipe
 */
export function calculateDishCostSummary(
  recipe: RecipeItem[],
  inventory: InventoryItem[],
  sellingPrice: number,
  packagingCost: number = 3.50,
  indirectCostPercent: number = 5.0,
  recipeYieldPortions: number = 1
): DishCostSummary {
  let batchFoodCost = 0;
  const ingredientBreakdown: DishCostSummary['ingredientBreakdown'] = [];

  recipe.forEach((item) => {
    const inv = inventory.find((i) => i.id === item.inventoryItemId);
    const res = calculateRecipeItemCost(item, inv);
    batchFoodCost += res.cost;
    ingredientBreakdown.push({
      item,
      cost: res.cost,
      unitCostUsed: res.unitCostUsed,
      calcBreakdown: res.calcBreakdown
    });
  });

  batchFoodCost = Number(batchFoodCost.toFixed(2));
  const portions = recipeYieldPortions && recipeYieldPortions > 0 ? recipeYieldPortions : 1;
  const foodCost = Number((batchFoodCost / portions).toFixed(2));

  const indirectCost = Number(((sellingPrice * (indirectCostPercent / 100))).toFixed(2));
  const totalCost = Number((foodCost + packagingCost + indirectCost).toFixed(2));

  const grossProfit = Number((sellingPrice - foodCost).toFixed(2));
  const grossMarginPercent = sellingPrice > 0 ? Number(((grossProfit / sellingPrice) * 100).toFixed(1)) : 0;

  const netProfit = Number((sellingPrice - totalCost).toFixed(2));
  const netMarginPercent = sellingPrice > 0 ? Number(((netProfit / sellingPrice) * 100).toFixed(1)) : 0;

  const foodCostPercent = sellingPrice > 0 ? Number(((foodCost / sellingPrice) * 100).toFixed(1)) : 0;
  const suggestedPrice28 = foodCost > 0 ? Number((foodCost / 0.28).toFixed(2)) : sellingPrice;
  const suggestedPrice32 = foodCost > 0 ? Number((foodCost / 0.32).toFixed(2)) : sellingPrice;

  return {
    batchFoodCost,
    recipeYieldPortions: portions,
    foodCost,
    packagingCost,
    indirectCost,
    totalCost,
    sellingPrice,
    grossProfit,
    grossMarginPercent,
    netProfit,
    netMarginPercent,
    foodCostPercent,
    suggestedPrice28,
    suggestedPrice32,
    ingredientBreakdown
  };
}
