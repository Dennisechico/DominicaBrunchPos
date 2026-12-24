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
  }
];

export function agregarProductosNuevos(products: Product[]): Product[] {
  const ids = new Set(products.map((p) => p.id));
  const faltan = PRODUCTOS_NUEVOS.filter((p) => !ids.has(p.id));
  return faltan.length ? [...products, ...faltan] : products;
}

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
