import type { Product } from '../types';

// Correcciones del menú de caja para que coincida con el menú impreso (dic 2026).
// Se aplican una sola vez por dispositivo; después la caja las publica al servidor.
export const CORRECCION_MENU_KEY = 'dominica_menu_correccion_v1';

const NOMBRES: Record<string, string> = {
  'prod-rec-ESP-05': 'Consuelo Velázquez (coco)',
  'prod-rec-LFR-03': 'Consuelo Velázquez frío (coco)',
  'prod-rec-ESP-06': 'Nellie Campobello (chocolate blanco)',
  'prod-rec-LFR-04': 'Nellie Campobello frío (chocolate blanco)',
  'prod-1796845454384-145': 'Rita Pérez de Moreno (quesabirria)'
};

const WAFFLES = new Set(['prod-1796844775340-687', 'prod-1796844868311-727']);
// Chocolates: el shot de espresso va sin costo.
const SHOT_GRATIS = new Set(['prod-rec-ESP-06', 'prod-rec-ESP-07']);
const ADELITAS = 'prod-1796845256683-754';

// Productos nuevos que se agregan una sola vez a cada caja (si no existen ya).
export const PRODUCTOS_NUEVOS_KEY = 'dominica_menu_nuevos_v1';
const PRODUCTOS_NUEVOS: Product[] = [
  {
    id: 'prod-paleta-endulzante',
    categoryId: 'cat-dulces',
    name: 'Paleta (con endulzante natural)',
    description: 'Paleta endulzada con endulzante natural.',
    price: 28,
    cost: 0,
    imageUrl: '',
    isActive: true,
    station: 'bar',
    area_destino: 'barra',
    optionGroups: []
  },
  {
    id: 'prod-cafe-refill',
    categoryId: 'cat-cafeteria',
    name: 'Café de refill',
    description: 'Café americano de la casa con refill.',
    price: 55,
    cost: 0,
    imageUrl: '',
    isActive: true,
    station: 'bar',
    area_destino: 'barra',
    optionGroups: []
  },
  {
    id: 'prod-quesadilla-guisado',
    categoryId: 'cat-tacos',
    name: 'Juana Belén Gutiérrez (quesadilla de guisado)',
    description: 'Quesadilla de queso con el guisado del día en tortilla de maíz. Pregunta por el guisado de hoy.',
    price: 30,
    cost: 0,
    imageUrl: '',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    optionGroups: []
  },
  {
    id: 'prod-omelette',
    categoryId: 'cat-especiales',
    name: 'Omelette',
    description: 'Omelette de huevo con queso.\nExtra: Birria +$35',
    price: 95,
    cost: 0,
    imageUrl: '',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    optionGroups: [
      {
        id: 'og-omelette-extra',
        name: 'Extra',
        required: false,
        maxSelection: 1,
        options: [{ id: 'opt-omelette-birria', name: 'Birria', priceExtra: 35 }]
      }
    ]
  },
  {
    id: 'prod-rusa',
    categoryId: 'cat-bebidas-frescas',
    name: 'Amalia Hernández (rusa)',
    description: 'Alegre como el Ballet Folklórico. Agua mineral con limón recién exprimido y sal, escarchada.',
    price: 45,
    cost: 0,
    imageUrl: '',
    isActive: true,
    station: 'bar',
    area_destino: 'barra',
    optionGroups: []
  },
  {
    id: 'prod-quesadilla-sencilla',
    categoryId: 'cat-tacos',
    name: 'Juana Belén Gutiérrez (quesadilla sencilla)',
    description: 'Quesadilla de queso en tortilla de maíz.',
    price: 22,
    cost: 0,
    imageUrl: '',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    optionGroups: []
  },
  {
    id: 'prod-jugo-naranja',
    categoryId: 'cat-bebidas-frescas',
    name: 'Elvia Carrillo Puerto (jugo de naranja)',
    description: 'Jugo de naranja recién exprimido.',
    price: 45,
    cost: 0,
    imageUrl: '',
    isActive: true,
    station: 'bar',
    area_destino: 'barra',
    optionGroups: []
  },
  {
    id: 'prod-combo-sandwich-americano',
    categoryId: 'cat-sandwiches',
    name: 'Combo Sandwich + Americano',
    description: 'El sandwich que quieras con un café americano.',
    price: 155,
    cost: 0,
    imageUrl: '',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    optionGroups: [
      {
        id: 'og-combo-sandwich',
        name: 'Sandwich',
        required: true,
        maxSelection: 1,
        options: [
          { id: 'opt-combo-frida', name: 'Frida Kahlo', priceExtra: 0 },
          { id: 'opt-combo-dolores', name: 'Dolores del Río', priceExtra: 0 },
          { id: 'opt-combo-rosario', name: 'Rosario Castellanos', priceExtra: 0 },
          { id: 'opt-combo-maria', name: 'María Izquierdo', priceExtra: 0 },
          { id: 'opt-combo-elena', name: 'Elena Garro', priceExtra: 0 },
          { id: 'opt-combo-antonieta', name: 'Antonieta Rivas Mercado', priceExtra: 0 }
        ]
      }
    ]
  },
  {
    id: 'prod-huevos-revueltos',
    categoryId: 'cat-especiales',
    name: 'Huevos revueltos',
    description: '2 huevos revueltos.\nProteína extra: Pollo +$35 · Chistorra +$25 · Diezmillo +$35 · Guisado +$25',
    price: 50,
    cost: 0,
    imageUrl: '',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    optionGroups: [
      {
        id: 'og-huevos-proteina',
        name: 'Proteína extra',
        required: false,
        maxSelection: 4,
        options: [
          { id: 'opt-huevos-pollo', name: 'Pollo', priceExtra: 35 },
          { id: 'opt-huevos-chistorra', name: 'Chistorra', priceExtra: 25 },
          { id: 'opt-huevos-diezmillo', name: 'Diezmillo', priceExtra: 35 },
          { id: 'opt-huevos-guisado', name: 'Guisado', priceExtra: 25 }
        ]
      }
    ]
  }
];

export function agregarProductosNuevos(products: Product[]): Product[] {
  const ids = new Set(products.map((p) => p.id));
  const faltan = PRODUCTOS_NUEVOS.filter((p) => !ids.has(p.id));
  return faltan.length ? [...products, ...faltan] : products;
}

// Chilaquiles: extra de guisado (+$25) en el grupo de proteína extra.
const CHILAQUILES = new Set([
  'prod-1796836814949-234', // Josefa Ortiz de Domínguez
  'prod-1796836956557-268', // Leona Vicario
  'prod-1796837247790-156', // Sor Juana Inés de la Cruz
  'prod-1796837361616-901' // Carmen Serdán
]);

export function agregarExtraGuisado(products: Product[]): Product[] {
  return products.map((p) => {
    if (!CHILAQUILES.has(p.id) && p.categoryId !== 'cat-chilaquiles') return p;
    const grupos = p.optionGroups ?? [];
    const idx = grupos.findIndex((g) => /prote/i.test(g.name));
    if (idx === -1 || grupos[idx].options.some((o) => /guisado/i.test(o.name))) return p;
    const g = grupos[idx];
    const optionGroups = grupos.map((x, i) =>
      i === idx
        ? {
            ...g,
            maxSelection: Math.max(g.maxSelection ?? 1, g.options.length + 1),
            options: [...g.options, { id: 'opt-extra-guisado', name: 'Guisado', priceExtra: 25 }]
          }
        : x
    );
    const description = p.description.includes('Guisado +$25')
      ? p.description
      : p.description.replace(/(Proteína extra:[^\n]*)/, '$1 · Guisado +$25');
    return { ...p, optionGroups, description };
  });
}

// Cambios únicos del menú, en orden. Cada uno se aplica una vez por caja.
export const CAMBIOS_MENU: { clave: string; aplicar: (p: Product[]) => Product[] }[] = [
  { clave: CORRECCION_MENU_KEY, aplicar: (p) => corregirMenu(p) },
  { clave: PRODUCTOS_NUEVOS_KEY, aplicar: (p) => agregarProductosNuevos(p) },
  { clave: 'dominica_menu_extra_guisado_v1', aplicar: (p) => agregarExtraGuisado(p) },
  // Agrega los productos nuevos que falten (ej. café de refill) a las cajas que ya tenían la paleta.
  { clave: 'dominica_menu_nuevos_v2', aplicar: (p) => agregarProductosNuevos(p) },
  { clave: 'dominica_menu_nuevos_v3', aplicar: (p) => agregarProductosNuevos(p) },
  { clave: 'dominica_menu_nuevos_v4', aplicar: (p) => agregarProductosNuevos(p) },
  { clave: 'dominica_menu_nuevos_v5', aplicar: (p) => agregarProductosNuevos(p) },
  { clave: 'dominica_menu_nuevos_v6', aplicar: (p) => agregarProductosNuevos(p) },
  { clave: 'dominica_menu_nuevos_v7', aplicar: (p) => agregarProductosNuevos(p) },
  { clave: 'dominica_menu_nuevos_v8', aplicar: (p) => agregarProductosNuevos(p) },
  { clave: 'dominica_menu_nuevos_v9', aplicar: (p) => agregarProductosNuevos(p) },
  // El extra de guisado se perdió en el servidor (otra caja subió un menú viejo): se vuelve a poner.
  { clave: 'dominica_menu_extra_guisado_v2', aplicar: (p) => agregarExtraGuisado(p) }
];

export function corregirMenu(products: Product[]): Product[] {
  return products.map((p) => {
    let q: Product = { ...p, isActive: true };
    if (NOMBRES[p.id]) q.name = NOMBRES[p.id];
    if (WAFFLES.has(p.id)) q.categoryId = 'cat-waffles';
    if (p.id === 'prod-rec-SAN-03') q.description = p.description.replace('jamón ahumado', 'jamón');
    if (p.id === 'prod-rec-LFR-04')
      q.description = p.description.replace('Leche vaporizada con chocolate blanco', 'Leche fría con chocolate blanco');
    if (SHOT_GRATIS.has(p.id) && p.optionGroups) {
      q.optionGroups = p.optionGroups.map((g) => ({
        ...g,
        options: g.options.map((o) =>
          /shot/i.test(o.name) ? { ...o, name: 'Shot de espresso (sin costo)', priceExtra: 0 } : o
        )
      }));
    }
    if (p.id === ADELITAS && p.optionGroups) {
      q.optionGroups = p.optionGroups.map((g) => {
        const n = g.name.toLowerCase();
        if (n === 'fruta') return { ...g, name: 'Frutas (elige 2)', maxSelection: 2 };
        if (n === 'topping líquido') return { ...g, maxSelection: 1 };
        if (n === 'sin')
          return {
            ...g,
            name: 'Topping (elige 1)',
            required: true,
            maxSelection: 1,
            options: [
              { id: 'opt-adelitas-nuez', name: 'Nuez', priceExtra: 0 },
              { id: 'opt-adelitas-coco', name: 'Coco rallado', priceExtra: 0 },
              { id: 'opt-adelitas-arandanos', name: 'Arándanos', priceExtra: 0 }
            ]
          };
        return g;
      });
    }
    return q;
  });
}

// El servidor asegura que el menú tenga los productos nuevos y el extra de
// guisado de los chilaquiles, aunque una caja con una versión vieja suba su menú.
// Si se quiere quitar uno de estos productos, desactívalo en lugar de borrarlo.
export function asegurarMenu(products: Product[]): { products: Product[]; cambio: boolean } {
  const nuevo = agregarExtraGuisado(agregarProductosNuevos(products));
  const cambio = JSON.stringify(nuevo) !== JSON.stringify(products);
  return { products: cambio ? nuevo : products, cambio };
}
