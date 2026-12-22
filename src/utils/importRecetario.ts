import { InventoryItem, OptionGroup, Product, RecipeItem } from '../types';
import { INITIAL_CATEGORIES } from '../data/initialData';
import {
  FilaInsumo,
  FilaProducto,
  FilaReceta,
  RECETARIO_DOMINICA,
  Recetario
} from '../recetario/recetarioDominica';
import { calculateDishCostSummary } from './costingCalculator';

export interface RecetarioResumen {
  actualizados: string[];
  nuevos: string[];
  insumosNuevos: number;
  insumosActualizados: number;
  insumosSinPrecio: string[];
  avisos: string[];
}

// ---------- Utilidades ----------

const normalizar = (s: string) =>
  (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[“”"«»]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const slug = (s: string) => normalizar(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const sinParentesis = (s: string) => normalizar(s.replace(/\([^)]*\)/g, ''));

const numero = (v: unknown): number => {
  if (typeof v === 'number') return v;
  const n = parseFloat(String(v ?? '').replace(/[$,\s%]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

/** Lee un CSV (con comillas, BOM y saltos de línea de Windows) como lista de objetos. */
export function leerCsv(texto: string): Record<string, string>[] {
  const t = texto.replace(/^\uFEFF/, '');
  const primeraLinea = t.split(/\r?\n/, 1)[0] ?? '';
  // Excel en español guarda con ";" en lugar de ",".
  const sep = (primeraLinea.match(/;/g)?.length ?? 0) > (primeraLinea.match(/,/g)?.length ?? 0) ? ';' : ',';
  const filas: string[][] = [];
  let fila: string[] = [];
  let campo = '';
  let comillas = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (comillas) {
      if (c === '"' && t[i + 1] === '"') {
        campo += '"';
        i++;
      } else if (c === '"') comillas = false;
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === sep) {
      fila.push(campo);
      campo = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      fila.push(campo);
      campo = '';
      if (fila.some((x) => x.trim() !== '')) filas.push(fila);
      fila = [];
    } else campo += c;
  }
  fila.push(campo);
  if (fila.some((x) => x.trim() !== '')) filas.push(fila);
  if (filas.length === 0) return [];
  const encabezados = filas[0].map((h) => slug(h).replace(/-/g, '_'));
  return filas.slice(1).map((f) => {
    const o: Record<string, string> = {};
    encabezados.forEach((h, i) => (o[h] = (f[i] ?? '').trim()));
    return o;
  });
}

/**
 * Reconoce cada CSV por sus columnas (productos, recetas o insumos) y arma el
 * recetario. Lo que no se suba se toma del recetario incluido de Dominica.
 */
export function recetarioDesdeCsv(textos: string[]): { recetario: Recetario; archivos: string[] } {
  const recetario: Recetario = { ...RECETARIO_DOMINICA };
  const archivos: string[] = [];
  textos.forEach((texto) => {
    const filas = leerCsv(texto);
    if (filas.length === 0) return;
    const cols = Object.keys(filas[0]);
    if (cols.includes('insumo') && cols.includes('cantidad') && cols.includes('sku')) {
      recetario.recetas = filas
        .filter((f) => f.sku && f.insumo)
        .map<FilaReceta>((f) => ({
          sku: f.sku,
          producto: f.producto || '',
          insumo: f.insumo,
          cantidad: numero(f.cantidad),
          unidad: f.unidad || 'g'
        }));
      archivos.push('recetas');
    } else if (cols.includes('sku') && cols.includes('precio')) {
      recetario.productos = filas
        .filter((f) => f.sku && f.producto)
        .map<FilaProducto>((f) => ({
          sku: f.sku,
          producto: f.producto,
          categoria: f.categoria || '',
          variante: f.variante || '',
          precio: numero(f.precio),
          nota: f.nota || '',
          descripcion: f.descripcion || ''
        }));
      archivos.push('productos');
    } else if (cols.includes('insumo') && cols.includes('precio')) {
      recetario.insumos = filas
        .filter((f) => f.insumo)
        .map<FilaInsumo>((f) => ({
          insumo: f.insumo,
          unidad: f.unidad || 'g',
          cantidad: numero(f.cantidad) || 1,
          precio: f.precio === '' ? null : numero(f.precio),
          rendimiento: numero(f.rendimiento) || 100,
          categoria: f.categoria || 'Insumos'
        }));
      archivos.push('insumos');
    }
  });
  return { recetario, archivos };
}

// ---------- Reglas del menú ----------

const UNIDADES: Record<string, 'gr' | 'ml' | 'pza'> = {
  g: 'gr',
  gr: 'gr',
  gramos: 'gr',
  ml: 'ml',
  pz: 'pza',
  pza: 'pza',
  pieza: 'pza',
  porcion: 'pza',
  waffle: 'pza'
};
const unidad = (u: string) => UNIDADES[normalizar(u)] ?? 'pza';

const CATEGORIAS: Record<string, string> = {
  chilaquiles: 'cat-chilaquiles',
  baguettes: 'cat-baguettes',
  sandwiches: 'cat-sandwiches',
  waffles: 'cat-waffles',
  hotcakes: 'cat-hotcakes',
  quesabirrias: 'cat-especiales',
  'tacos de guisado': 'cat-tacos',
  ensaladas: 'cat-ensaladas',
  'cafe caliente': 'cat-cafeteria',
  especialidad: 'cat-chai',
  frios: 'cat-frios',
  'lattes frios': 'cat-frios',
  frappes: 'cat-frappes',
  'bebidas frescas': 'cat-bebidas-frescas',
  refrescos: 'cat-refrescos'
};
const COCINA = new Set([
  'cat-chilaquiles',
  'cat-baguettes',
  'cat-sandwiches',
  'cat-hotcakes',
  'cat-waffles',
  'cat-especiales',
  'cat-tacos',
  'cat-ensaladas',
  'cat-toasts',
  'cat-dulces'
]);

function categoriaId(nombre: string): string {
  const n = normalizar(nombre);
  if (CATEGORIAS[n]) return CATEGORIAS[n];
  const existente = INITIAL_CATEGORIES.find((c) => normalizar(c.name) === n);
  return existente ? existente.id : `cat-${slug(nombre)}`;
}

// Precios de opciones: se leen del CSV de productos (EXT-xx y MOD-xx) si vienen.
function precioOpcion(productos: FilaProducto[], sku: string, porDefecto: number) {
  const f = productos.find((p) => p.sku === sku);
  return f ? f.precio : porDefecto;
}

const ES_TAMANO = /^\s*(\d+)\s*oz\s*$/i;

interface Definicion {
  clave: string; // SKU base
  nombre: string;
  categoryId: string;
  precio: number;
  nota: string;
  descripcion: string;
  receta: FilaReceta[];
  tamanos?: { nombre: string; extra: number }[];
}

/** Junta las filas 12 oz / 16 oz de una misma bebida en un solo producto con opción de tamaño. */
function definiciones(rec: Recetario): Definicion[] {
  const defs: Definicion[] = [];
  const porBase = new Map<string, FilaProducto[]>();
  rec.productos.forEach((p) => {
    if (normalizar(p.categoria).includes('modificador')) return;
    const base = ES_TAMANO.test(p.variante) ? `${normalizar(p.producto)}|${normalizar(p.categoria)}` : `sku:${p.sku}`;
    porBase.set(base, [...(porBase.get(base) ?? []), p]);
  });
  porBase.forEach((filas) => {
    const ordenadas = [...filas].sort((a, b) => numero(a.variante) - numero(b.variante) || a.precio - b.precio);
    const chica = ordenadas[0];
    const clave = ordenadas.length > 1 ? chica.sku.replace(/-\d+$/, '') : chica.sku;
    const notas = Array.from(new Set(ordenadas.map((f) => f.nota).filter(Boolean)));
    defs.push({
      clave,
      nombre: chica.producto,
      categoryId: categoriaId(chica.categoria),
      precio: chica.precio,
      nota: notas.join(' '),
      descripcion: chica.descripcion,
      receta: rec.recetas.filter((r) => r.sku === chica.sku),
      tamanos:
        ordenadas.length > 1
          ? ordenadas.map((f) => ({ nombre: f.variante.trim(), extra: f.precio - chica.precio }))
          : undefined
    });
  });
  return defs;
}

function reemplazarOAgregar(grupos: OptionGroup[], grupo: OptionGroup, alInicio = false) {
  const i = grupos.findIndex((g) => g.id === grupo.id);
  if (i >= 0) grupos[i] = grupo;
  else if (alInicio) grupos.unshift(grupo);
  else grupos.push(grupo);
}

function gruposDeOpciones(def: Definicion, rec: Recetario, actuales: OptionGroup[] = []): OptionGroup[] {
  const grupos = actuales.map((g) => ({ ...g, options: g.options.map((o) => ({ ...o })) }));
  const insumos = def.receta.map((r) => normalizar(r.insumo));
  const esFrappe = def.categoryId === 'cat-frappes';

  if (def.tamanos) {
    reemplazarOAgregar(
      grupos,
      {
        id: 'og-rec-tamano',
        name: 'Tamaño',
        required: true,
        maxSelection: 1,
        options: def.tamanos.map((t) => ({
          id: `opt-rec-${slug(t.nombre)}`,
          name: t.nombre,
          priceExtra: t.extra
        }))
      },
      true
    );
  }

  if (def.categoryId === 'cat-chilaquiles') {
    const proteinas = [
      { claves: ['pollo'], nombre: 'Pollo', precio: precioOpcion(rec.productos, 'EXT-01', 35) },
      { claves: ['chistorra'], nombre: 'Chistorra', precio: precioOpcion(rec.productos, 'EXT-02', 25) },
      { claves: ['diezmillo', 'dezmillo'], nombre: 'Diezmillo', precio: precioOpcion(rec.productos, 'EXT-03', 35) }
    ];
    const existente = grupos.find((g) =>
      g.options.some((o) => proteinas.some((p) => p.claves.includes(normalizar(o.name))))
    );
    if (existente) {
      existente.maxSelection = Math.max(existente.maxSelection ?? 1, proteinas.length);
      existente.options = existente.options.map((o) => {
        const p = proteinas.find((x) => x.claves.includes(normalizar(o.name)));
        return p ? { ...o, name: p.nombre, priceExtra: p.precio } : o;
      });
    } else {
      grupos.push({
        id: 'og-rec-proteina',
        name: 'Proteína extra',
        required: false,
        maxSelection: proteinas.length,
        options: proteinas.map((p) => ({ id: `opt-rec-${p.claves[0]}`, name: p.nombre, priceExtra: p.precio }))
      });
    }
  }

  if (!esFrappe && insumos.includes('leche entera')) {
    reemplazarOAgregar(grupos, {
      id: 'og-rec-leche',
      name: 'Cambiar leche',
      required: false,
      maxSelection: 1,
      options: [
        { id: 'opt-rec-leche-vegetal', name: 'Leche vegetal (almendra, coco)', priceExtra: precioOpcion(rec.productos, 'MOD-02', 15) },
        { id: 'opt-rec-leche-deslactosada', name: 'Deslactosada', priceExtra: precioOpcion(rec.productos, 'MOD-03', 0) }
      ]
    });
  }

  if (!esFrappe && insumos.includes('cafe en grano')) {
    reemplazarOAgregar(grupos, {
      id: 'og-rec-extra',
      name: 'Extra',
      required: false,
      maxSelection: 1,
      options: [{ id: 'opt-rec-shot', name: 'Shot extra de espresso', priceExtra: precioOpcion(rec.productos, 'MOD-01', 15) }]
    });
  }

  return grupos;
}

const lineaProteina = (rec: Recetario) =>
  `Proteína extra: Pollo +$${precioOpcion(rec.productos, 'EXT-01', 35)} · Chistorra +$${precioOpcion(
    rec.productos,
    'EXT-02',
    25
  )} · Diezmillo +$${precioOpcion(rec.productos, 'EXT-03', 35)}`;

/**
 * Carga un recetario en el punto de venta:
 * - Crea o actualiza los insumos (precio de compra, presentación y rendimiento).
 * - Actualiza los platillos que ya existen (precio, receta, costo y opciones)
 *   sin tocar su foto, nombre ni si están activos.
 * - Agrega los que faltan. Las bebidas de 12 y 16 oz quedan como un solo
 *   producto con la opción "Tamaño" (el costo es el de la receta de 12 oz).
 * Se puede usar varias veces: no duplica nada.
 */
export function aplicarRecetario(
  products: Product[],
  inventory: InventoryItem[],
  rec: Recetario = RECETARIO_DOMINICA
): { products: Product[]; inventory: InventoryItem[]; resumen: RecetarioResumen } {
  const resumen: RecetarioResumen = {
    actualizados: [],
    nuevos: [],
    insumosNuevos: 0,
    insumosActualizados: 0,
    insumosSinPrecio: [],
    avisos: []
  };

  // 1. Insumos
  const nuevoInventario = [...inventory];
  const idDeInsumo = new Map<string, string>();
  const guardarInsumo = (f: FilaInsumo) => {
    const id = `inv-rec-${slug(f.insumo)}`;
    idDeInsumo.set(normalizar(f.insumo), id);
    const idx = nuevoInventario.findIndex((i) => i.id === id);
    const actual = idx >= 0 ? nuevoInventario[idx] : undefined;
    // Si no trae precio, se respeta el que ya se haya capturado aquí.
    const precio = f.precio === null ? actual?.packageCost ?? 0 : f.precio;
    if (!precio && !/consom/i.test(f.insumo)) resumen.insumosSinPrecio.push(f.insumo);
    const u = unidad(f.unidad);
    const rendimiento = f.rendimiento > 0 && f.rendimiento <= 1 ? f.rendimiento * 100 : f.rendimiento || 100;
    const costPerUnit = f.cantidad > 0 ? precio / f.cantidad : 0;
    const item = {
      ...(actual ?? { currentStock: 0, minStock: 0 }),
      id,
      name: f.insumo,
      category: f.categoria,
      unit: u,
      packageCost: precio,
      packageContent: f.cantidad,
      packageUnit: u,
      yieldPercent: rendimiento,
      costPerUnit: Number(costPerUnit.toFixed(4)),
      realCostPerUnit: Number((costPerUnit / (rendimiento / 100)).toFixed(4))
    } as InventoryItem;
    if (idx >= 0) {
      nuevoInventario[idx] = item;
      resumen.insumosActualizados++;
    } else {
      nuevoInventario.push(item);
      resumen.insumosNuevos++;
    }
  };
  rec.insumos.forEach(guardarInsumo);
  // Insumos que vienen en recetas.csv pero no en insumos: se usan los que ya
  // existan con ese nombre, o se crean sin precio.
  rec.recetas.forEach((r) => {
    if (idDeInsumo.has(normalizar(r.insumo))) return;
    const previo = nuevoInventario.find((i) => normalizar(i.name) === normalizar(r.insumo));
    if (previo) idDeInsumo.set(normalizar(r.insumo), previo.id);
    else {
      guardarInsumo({ insumo: r.insumo, unidad: r.unidad, cantidad: 1, precio: null, rendimiento: 100, categoria: 'Insumos' });
      resumen.avisos.push(`"${r.insumo}" no estaba en insumos; se agregó sin precio.`);
    }
  });

  // 2. Platillos y bebidas
  const nuevosProductos = [...products];
  const usados = new Set<string>();

  definiciones(rec).forEach((def) => {
    const id = `prod-rec-${def.clave}`;
    const nombre = normalizar(def.nombre);
    const base = sinParentesis(def.nombre);
    let idx = nuevosProductos.findIndex((p) => p.id === id);
    if (idx < 0) idx = nuevosProductos.findIndex((p) => !usados.has(p.id) && normalizar(p.name) === nombre);
    if (idx < 0 && base.length > 3) {
      // Mismo nombre sin "(pieza)", "(taco)", etc., dentro de la misma categoría
      // (así "Dolores del Río" sándwich no se confunde con el latte).
      idx = nuevosProductos.findIndex(
        (p) =>
          !usados.has(p.id) &&
          p.categoryId === def.categoryId &&
          (sinParentesis(p.name) === base || sinParentesis(p.name).endsWith(` ${base}`))
      );
    }
    if (idx < 0 && COCINA.has(def.categoryId)) {
      // Platillo que quedó en otra categoría de comida.
      idx = nuevosProductos.findIndex(
        (p) => !usados.has(p.id) && COCINA.has(p.categoryId) && sinParentesis(p.name) === base
      );
    }

    const recipe: RecipeItem[] = def.receta.map((r, i) => ({
      id: `rec-${def.clave}-${i + 1}`,
      inventoryItemId: idDeInsumo.get(normalizar(r.insumo)) ?? '',
      ingredientName: r.insumo,
      quantity: r.cantidad,
      unit: unidad(r.unidad)
    }));
    const station = COCINA.has(def.categoryId) ? 'kitchen' : 'bar';
    const area_destino = station === 'kitchen' ? 'cocina' : 'barra';

    if (idx >= 0) {
      const actual = nuevosProductos[idx];
      usados.add(actual.id);
      const costo = calculateDishCostSummary(
        recipe,
        nuevoInventario,
        def.precio,
        actual.packagingCost ?? 3.5,
        actual.indirectCostPercent ?? 5,
        1
      ).foodCost;
      const description = (def.descripcion || actual.description || '').replace(
        /Prote[ií]na extra[^\n]*/i,
        lineaProteina(rec)
      );
      nuevosProductos[idx] = {
        ...actual,
        categoryId: def.categoryId,
        price: def.precio,
        description,
        recipe,
        originalRecipe: actual.originalRecipe && actual.originalRecipe.length > 0 ? actual.originalRecipe : recipe,
        recipeYieldPortions: 1,
        cost: costo,
        station,
        area_destino,
        optionGroups: gruposDeOpciones(def, rec, actual.optionGroups)
      };
      resumen.actualizados.push(actual.name);
    } else {
      const costo = calculateDishCostSummary(recipe, nuevoInventario, def.precio, 3.5, 5, 1).foodCost;
      nuevosProductos.push({
        id,
        categoryId: def.categoryId,
        name: def.nombre,
        description: def.descripcion || def.nota || '',
        price: def.precio,
        cost: costo,
        recipe,
        originalRecipe: recipe,
        recipeYieldPortions: 1,
        packagingCost: 3.5,
        indirectCostPercent: 5,
        imageUrl: '',
        isActive: true,
        station,
        area_destino,
        optionGroups: gruposDeOpciones(def, rec)
      });
      usados.add(id);
      resumen.nuevos.push(def.nombre);
    }
  });

  return { products: nuevosProductos, inventory: nuevoInventario, resumen };
}
