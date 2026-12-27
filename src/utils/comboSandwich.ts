import { OrderItem, Product, SelectedOption } from '../types';

// Platillo general "Combo Sandwich + Americano" ($155): se elige el sandwich y en
// la comanda se separa en dos partes, el sandwich para cocina y el americano
// para barra. Los ids de las partes no son productos del menú, así que no les
// vuelve a aplicar la promoción de combo.
export const COMBO_SANDWICH_ID = 'prod-combo-sandwich-americano';
export const PRECIO_AMERICANO_COMBO = 40;

export function expandirComboSandwich(
  product: Product,
  opciones: SelectedOption[],
  cantidad: number,
  notas: string,
  extra = 0
): OrderItem[] | null {
  if (product.id !== COMBO_SANDWICH_ID) return null;
  const sandwich = opciones.find((o) => o.groupId === 'og-combo-sandwich');
  const otras = opciones.filter((o) => o.groupId !== 'og-combo-sandwich');
  const extras = otras.reduce((a, o) => a + (o.priceExtra || 0), 0) + extra;
  const base = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  return [
    {
      id: `combo-${base}-s`,
      productId: 'combo-sandwich-americano',
      productName: `Combo · ${sandwich?.optionName ?? 'Sandwich'}`,
      unitPrice: product.price - PRECIO_AMERICANO_COMBO + extras,
      quantity: cantidad,
      selectedOptions: otras,
      notes: notas,
      station: 'kitchen',
      area_destino: 'cocina'
    },
    {
      id: `combo-${base}-a`,
      productId: 'combo-sandwich-americano-cafe',
      productName: 'Combo · Margarita Maza (americano)',
      unitPrice: PRECIO_AMERICANO_COMBO,
      quantity: cantidad,
      selectedOptions: [],
      notes: '',
      station: 'bar',
      area_destino: 'barra'
    }
  ];
}
