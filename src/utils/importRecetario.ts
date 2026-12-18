import { InventoryItem, OptionGroup, Product, RecipeItem } from '../types';
import { RECETARIO_INSUMOS, RECETARIO_PRODUCTOS, RecetarioProducto } from '../recetario/recetarioDominica';
import { calculateDishCostSummary } from './costingCalculator';

export interface RecetarioResumen {
  actualizados: string[];
  nuevos: string[];
  insumosNuevos: number;
  insumosActualizados: number;
  insumosSinPrecio: string[];
}

// Compara nombres sin acentos, comillas ni mayúsculas.
const normalizar = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[“”"«»]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const PROTEINAS: { clave: string[]; nombre: string; precio: number }[] = [
  { clave: ['pollo'], nombre: 'Pollo', precio: 35 },
  { clave: ['chistorra'], nombre: 'Chistorra', precio: 25 },
  { clave: ['diezmillo', 'dezmillo'], nombre: 'Diezmillo', precio: 35 }
];

const LINEA_PROTEINA = 'Proteína extra: Pollo +$35 · Chistorra +$25 · Diezmillo +$35';

function gruposDeOpciones(def: RecetarioProducto, actuales: OptionGroup[] = []): OptionGroup[] {
  let grupos = actuales.map((g) => ({ ...g, options: g.options.map((o) => ({ ...o })) }));

  if (def.proteinExtras) {
    const esProteina = (g: OptionGroup) =>
      g.options.some((o) => PROTEINAS.some((p) => p.clave.includes(normalizar(o.name))));
    const existente = grupos.find(esProteina);
    if (existente) {
      existente.maxSelection = Math.max(existente.maxSelection ?? 1, PROTEINAS.length);
      existente.options = existente.options.map((o) => {
        const p = PROTEINAS.find((x) => x.clave.includes(normalizar(o.name)));
        return p ? { ...o, name: p.nombre, priceExtra: p.precio } : o;
      });
    } else {
      grupos.push({
        id: `og-rec-proteina-${def.sku}`,
        name: 'Proteína extra',
        required: false,
        maxSelection: PROTEINAS.length,
        options: PROTEINAS.map((p) => ({ id: `opt-rec-${p.clave[0]}`, name: p.nombre, priceExtra: p.precio }))
      });
    }
  }

  if (def.milkOptions && !grupos.some((g) => g.id === 'og-rec-leche')) {
    grupos.push({
      id: 'og-rec-leche',
      name: 'Cambiar leche',
      required: false,
      maxSelection: 1,
      options: [
        { id: 'opt-rec-leche-vegetal', name: 'Leche vegetal (almendra, coco)', priceExtra: 15 },
        { id: 'opt-rec-leche-deslactosada', name: 'Deslactosada', priceExtra: 0 }
      ]
    });
  }

  if (def.shotExtra && !grupos.some((g) => g.id === 'og-rec-extra')) {
    grupos.push({
      id: 'og-rec-extra',
      name: 'Extra',
      required: false,
      maxSelection: 1,
      options: [{ id: 'opt-rec-shot', name: 'Shot extra de espresso', priceExtra: 15 }]
    });
  }

  return grupos;
}

/**
 * Carga el recetario de Dominica en el punto de venta:
 * - Crea o actualiza los insumos (precio de compra, presentación y rendimiento).
 * - Actualiza los platillos que ya existen (precio, receta y costo) sin tocar
 *   su foto, nombre ni si están activos.
 * - Agrega los platillos y bebidas que faltan.
 * Se puede volver a usar: no duplica nada.
 */
export function aplicarRecetario(
  products: Product[],
  inventory: InventoryItem[]
): { products: Product[]; inventory: InventoryItem[]; resumen: RecetarioResumen } {
  const resumen: RecetarioResumen = {
    actualizados: [],
    nuevos: [],
    insumosNuevos: 0,
    insumosActualizados: 0,
    insumosSinPrecio: []
  };

  // 1. Insumos
  const nuevoInventario = [...inventory];
  RECETARIO_INSUMOS.forEach((ins) => {
    const idx = nuevoInventario.findIndex((i) => i.id === ins.id);
    const actual = idx >= 0 ? nuevoInventario[idx] : undefined;
    // Si el recetario no trae precio, se respeta el que ya se haya capturado aquí.
    const precio = ins.missingPrice ? actual?.packageCost ?? 0 : ins.packageCost;
    if (!precio) resumen.insumosSinPrecio.push(ins.name);
    const costPerUnit = ins.packageContent > 0 ? precio / ins.packageContent : 0;
    const item: InventoryItem = {
      ...(actual ?? { currentStock: 0, minStock: 0 }),
      id: ins.id,
      name: ins.name,
      category: ins.category,
      unit: ins.unit,
      packageCost: precio,
      packageContent: ins.packageContent,
      packageUnit: ins.unit,
      yieldPercent: ins.yieldPercent,
      costPerUnit: Number(costPerUnit.toFixed(4)),
      realCostPerUnit: Number((costPerUnit / (ins.yieldPercent / 100)).toFixed(4))
    } as InventoryItem;
    if (idx >= 0) {
      nuevoInventario[idx] = item;
      resumen.insumosActualizados++;
    } else {
      nuevoInventario.push(item);
      resumen.insumosNuevos++;
    }
  });

  // 2. Platillos y bebidas
  const nuevosProductos = [...products];
  const usados = new Set<string>();

  RECETARIO_PRODUCTOS.forEach((def) => {
    const id = `prod-rec-${def.sku}`;
    const nombres = def.matchNames.map(normalizar);
    let idx = nuevosProductos.findIndex((p) => p.id === id);
    if (idx < 0) {
      idx = nuevosProductos.findIndex((p) => !usados.has(p.id) && nombres.includes(normalizar(p.name)));
    }

    const recipe: RecipeItem[] = def.recipe.map((r, i) => ({
      id: `rec-${def.sku}-${i + 1}`,
      inventoryItemId: r.insumoId,
      ingredientName: r.ingredientName,
      quantity: r.quantity,
      unit: r.unit
    }));

    if (idx >= 0) {
      const actual = nuevosProductos[idx];
      usados.add(actual.id);
      const costo = calculateDishCostSummary(
        recipe,
        nuevoInventario,
        def.price,
        actual.packagingCost ?? 3.5,
        actual.indirectCostPercent ?? 5,
        1
      ).foodCost;
      let description = def.description ?? actual.description ?? '';
      description = description.replace(/Prote[ií]na extra[^\n]*/i, LINEA_PROTEINA);
      nuevosProductos[idx] = {
        ...actual,
        categoryId: def.categoryId,
        price: def.price,
        description,
        recipe,
        originalRecipe: actual.originalRecipe && actual.originalRecipe.length > 0 ? actual.originalRecipe : recipe,
        recipeYieldPortions: 1,
        cost: costo,
        station: def.station,
        area_destino: def.area_destino,
        optionGroups: gruposDeOpciones(def, actual.optionGroups)
      };
      resumen.actualizados.push(actual.name);
    } else {
      const costo = calculateDishCostSummary(recipe, nuevoInventario, def.price, 3.5, 5, 1).foodCost;
      const description = def.description ?? def.note ?? '';
      nuevosProductos.push({
        id,
        categoryId: def.categoryId,
        name: def.name,
        description,
        price: def.price,
        cost: costo,
        recipe,
        originalRecipe: recipe,
        recipeYieldPortions: 1,
        packagingCost: 3.5,
        indirectCostPercent: 5,
        imageUrl: '',
        isActive: true,
        station: def.station,
        area_destino: def.area_destino,
        optionGroups: gruposDeOpciones(def)
      });
      usados.add(id);
      resumen.nuevos.push(def.name);
    }
  });

  return { products: nuevosProductos, inventory: nuevoInventario, resumen };
}
