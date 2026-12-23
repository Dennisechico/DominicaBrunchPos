import { OrderItem, Product } from '../types';

// Promociones automáticas (2x1 o % por días) y códigos de descuento para la caja.

export interface Alcance {
  // Vacío en ambas listas = aplica a todo el menú.
  categorias: string[]; // categoryId
  productos: string[]; // productId
}

export interface Promocion {
  id: string;
  nombre: string;
  activa: boolean;
  tipo: '2x1' | 'porcentaje' | 'combo';
  porcentaje: number; // solo para tipo 'porcentaje'
  alcance: Alcance; // en combo: el platillo principal (ej. Sandwiches)
  // Solo combo: con qué se acompaña (ej. Americano) y el precio del combo.
  acompanante?: Alcance;
  precioCombo?: number;
  dias: number[]; // 0 = domingo … 6 = sábado; vacío = todos los días
  desde: string; // YYYY-MM-DD o ''
  hasta: string; // YYYY-MM-DD o ''
}

export interface CodigoDescuento {
  id: string;
  codigo: string; // en mayúsculas
  cliente: string; // persona o empresa
  activo: boolean;
  porcentaje: number;
  alcance: Alcance;
  hasta: string; // YYYY-MM-DD o ''
}

export interface PromosData {
  promos: Promocion[];
  codigos: CodigoDescuento[];
}

export interface DescuentoAplicado {
  etiqueta: string;
  monto: number;
}

export const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export const nombreCategoria = (catId: string) =>
  catId
    .replace('cat-', '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

export const fechaLocal = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const r2 = (n: number) => Math.round(n * 100) / 100;

export const normalizarCodigo = (c: string) => c.trim().toUpperCase().replace(/\s+/g, '');

const enAlcance = (alcance: Alcance, productId: string, categoryId: string | undefined) => {
  const sinFiltro = alcance.categorias.length === 0 && alcance.productos.length === 0;
  return (
    sinFiltro ||
    alcance.productos.includes(productId) ||
    (!!categoryId && alcance.categorias.includes(categoryId))
  );
};

export const promoVigente = (p: Promocion, ahora: Date) => {
  if (!p.activa) return false;
  const hoy = fechaLocal(ahora);
  if (p.desde && hoy < p.desde) return false;
  if (p.hasta && hoy > p.hasta) return false;
  return p.dias.length === 0 || p.dias.includes(ahora.getDay());
};

export const codigoVigente = (c: CodigoDescuento, ahora: Date) =>
  c.activo && (!c.hasta || fechaLocal(ahora) <= c.hasta);

export const describirAlcance = (a: Alcance, products: Product[]) => {
  if (a.categorias.length === 0 && a.productos.length === 0) return 'Todo el menú';
  const partes = [
    ...a.categorias.map(nombreCategoria),
    ...a.productos.map((id) => products.find((p) => p.id === id)?.name ?? id)
  ];
  return partes.join(', ');
};

interface Unidad {
  lineIdx: number;
  precio: number; // precio que se cobra
  original: number;
  etiqueta?: string;
}

/**
 * Aplica las promociones vigentes y el código de descuento al carrito.
 * - Las líneas que ya tienen precio manual ($0 / cortesía) no se tocan.
 * - 2x1: junta todas las piezas de la promo (pueden ser distintas), las ordena de
 *   más cara a más barata y en cada par la más barata va en $0.
 * - Una pieza con promoción no recibe además el código de descuento.
 */
export function aplicarPromociones(
  items: OrderItem[],
  products: Product[],
  data: PromosData,
  codigo: CodigoDescuento | null,
  ahora: Date = new Date()
): { items: OrderItem[]; descuentos: DescuentoAplicado[]; totalDescuento: number } {
  const catDe = new Map(products.map((p) => [p.id, p.categoryId]));
  const precioDe = new Map(products.map((p) => [p.id, p.price]));
  const unidades: Unidad[] = [];
  items.forEach((it, lineIdx) => {
    for (let k = 0; k < it.quantity; k++) {
      unidades.push({ lineIdx, precio: it.unitPrice, original: it.unitPrice });
    }
  });
  const libre = (u: Unidad) =>
    u.etiqueta === undefined && items[u.lineIdx].originalPrice === undefined && !items[u.lineIdx].ajuste && u.precio > 0;

  const descuentos: DescuentoAplicado[] = [];
  for (const promo of data.promos) {
    if (!promoVigente(promo, ahora)) continue;
    const elegibles = unidades.filter(
      (u) => libre(u) && enAlcance(promo.alcance, items[u.lineIdx].productId, catDe.get(items[u.lineIdx].productId))
    );
    let monto = 0;
    if (promo.tipo === 'combo') {
      // Cada principal se junta con un acompañante; el par se cobra al precio del combo.
      // Los extras (tamaño 16 oz, proteína, etc.) se siguen cobrando aparte.
      const precioCombo = Math.max(0, promo.precioCombo ?? 0);
      if (!promo.acompanante || precioCombo <= 0) continue;
      const acomp = unidades.filter(
        (u) =>
          libre(u) &&
          !elegibles.includes(u) &&
          enAlcance(promo.acompanante!, items[u.lineIdx].productId, catDe.get(items[u.lineIdx].productId))
      );
      elegibles.sort((a, b) => b.precio - a.precio);
      acomp.sort((a, b) => b.precio - a.precio);
      const base = (u: Unidad) => Math.min(u.precio, precioDe.get(items[u.lineIdx].productId) ?? u.precio);
      const pares = Math.min(elegibles.length, acomp.length);
      for (let i = 0; i < pares; i++) {
        const pr = elegibles[i];
        const ac = acomp[i];
        let ahorro = r2(base(pr) + base(ac) - precioCombo);
        if (ahorro <= 0) continue;
        // El ahorro sale primero del acompañante y, si no alcanza, del principal.
        const delAcomp = Math.min(ahorro, base(ac));
        ac.precio = r2(ac.precio - delAcomp);
        ahorro = r2(ahorro - delAcomp);
        pr.precio = r2(pr.precio - ahorro);
        pr.etiqueta = promo.nombre;
        ac.etiqueta = promo.nombre;
        monto += delAcomp + ahorro;
      }
    } else if (promo.tipo === '2x1') {
      if (elegibles.length < 2) continue;
      elegibles.sort((a, b) => b.precio - a.precio);
      elegibles.forEach((u, i) => {
        u.etiqueta = promo.nombre;
        if (i % 2 === 1 && i < elegibles.length - (elegibles.length % 2)) {
          monto += u.precio;
          u.precio = 0;
        }
      });
      // La pieza sobrante (impar) se cobra normal y puede llevar código.
      if (elegibles.length % 2 === 1) elegibles[elegibles.length - 1].etiqueta = undefined;
    } else {
      const pct = Math.min(100, Math.max(0, promo.porcentaje));
      if (pct <= 0) continue;
      elegibles.forEach((u) => {
        const nuevo = r2(u.precio * (1 - pct / 100));
        monto += u.precio - nuevo;
        u.precio = nuevo;
        u.etiqueta = promo.nombre;
      });
    }
    if (monto > 0) descuentos.push({ etiqueta: promo.nombre, monto: r2(monto) });
  }

  if (codigo && codigoVigente(codigo, ahora) && codigo.porcentaje > 0) {
    const pct = Math.min(100, codigo.porcentaje);
    const etiqueta = `Código ${codigo.codigo} −${pct}%`;
    let monto = 0;
    unidades
      .filter((u) => libre(u) && enAlcance(codigo.alcance, items[u.lineIdx].productId, catDe.get(items[u.lineIdx].productId)))
      .forEach((u) => {
        const nuevo = r2(u.precio * (1 - pct / 100));
        monto += u.precio - nuevo;
        u.precio = nuevo;
        u.etiqueta = etiqueta;
      });
    if (monto > 0) descuentos.push({ etiqueta: `${etiqueta} (${codigo.cliente})`, monto: r2(monto) });
  }

  // Rehacer las líneas: cada línea se parte según precio/etiqueta de sus piezas.
  const salida: OrderItem[] = [];
  items.forEach((it, lineIdx) => {
    const grupos = new Map<string, { precio: number; etiqueta?: string; cantidad: number }>();
    unidades
      .filter((u) => u.lineIdx === lineIdx)
      .forEach((u) => {
        const key = `${u.precio}|${u.etiqueta ?? ''}`;
        const g = grupos.get(key);
        if (g) g.cantidad += 1;
        else grupos.set(key, { precio: u.precio, etiqueta: u.etiqueta, cantidad: 1 });
      });
    let n = 0;
    grupos.forEach((g) => {
      const cambiado = g.etiqueta !== undefined && g.precio !== it.unitPrice;
      salida.push({
        ...it,
        id: n === 0 ? it.id : `${it.id}-p${n}`,
        quantity: g.cantidad,
        unitPrice: g.precio,
        ...(cambiado ? { originalPrice: it.unitPrice, promoLabel: g.etiqueta } : {})
      });
      n += 1;
    });
  });

  const totalDescuento = r2(descuentos.reduce((a, d) => a + d.monto, 0));
  return { items: salida, descuentos, totalDescuento };
}

export const nuevaPromocion = (): Promocion => ({
  id: `promo-${Date.now()}`,
  nombre: '',
  activa: true,
  tipo: '2x1',
  porcentaje: 10,
  alcance: { categorias: [], productos: [] },
  dias: [],
  desde: '',
  hasta: ''
});

export const nuevoCodigo = (): CodigoDescuento => ({
  id: `codigo-${Date.now()}`,
  codigo: '',
  cliente: '',
  activo: true,
  porcentaje: 10,
  alcance: { categorias: [], productos: [] },
  hasta: ''
});
