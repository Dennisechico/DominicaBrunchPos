import { rutaTicket } from './ticketCode';
import { Order } from '../types';

export interface CompactReceiptPayload {
  id: string;
  num: number;
  tbl: string;
  cust?: string;
  st: string;
  pm: string;
  sub: number;
  tipPct?: number;
  tipAmt?: number;
  tot: number;
  dt: string;
  items: Array<{
    name: string;
    qty: number;
    price: number;
    opts?: Array<{ g: string; n: string; p?: number } | string>;
    note?: string;
  }>;
  split?: {
    mode: string;
    count?: number;
    persons: Array<{
      name: string;
      method?: string;
      tot: number;
    }>;
  };
  lucky?: {
    win: boolean;
    pct: 10 | 15 | 20;
    code: string;
    exp: string;
    ms: number;
  };
}

/**
 * Encodes an order into a compact, URL-safe payload string.
 */
export function encodeOrderReceipt(order: Order): string {
  try {
    const validSplitPersons = (order.splitBill?.persons || (order.splitBill as any)?.shares || []).filter(
      (p: any) => (p.total || p.totalWithTip || 0) > 0
    );

    const payload: CompactReceiptPayload = {
      id: order.id,
      num: order.orderNumber,
      tbl: order.tableNumber,
      cust: order.customerName || undefined,
      st: order.status,
      pm: order.paymentMethod,
      sub: Number(order.subtotal.toFixed(2)),
      tipPct: order.tipPercentage || 0,
      tipAmt: order.tipAmount ? Number(order.tipAmount.toFixed(2)) : 0,
      tot: Number(order.total.toFixed(2)),
      dt: order.createdAt,
      items: order.items.map((it) => ({
        name: it.productName,
        qty: it.quantity,
        price: it.unitPrice,
        opts: it.selectedOptions?.map((o) => ({
          g: o.groupName,
          n: o.optionName,
          p: o.priceExtra || 0
        })),
        note: it.notes || undefined
      })),
      split: order.splitBill && validSplitPersons.length > 0
        ? {
            mode: order.splitBill.mode || (order.splitBill as any).type || 'even',
            count: validSplitPersons.length,
            persons: validSplitPersons.map((p: any) => ({
              name: p.personName || p.guestName || 'Comensal',
              method: (p.paymentMethod || 'Efectivo').replace('_', ' '),
              tot: Number((p.total || p.totalWithTip || 0).toFixed(2))
            }))
          }
        : undefined,
      lucky: order.luckyReward && order.luckyReward.isWinner
        ? {
            win: true,
            pct: order.luckyReward.discountPercentage,
            code: order.luckyReward.couponCode,
            exp: order.luckyReward.expiresAt,
            ms: order.luckyReward.ticketMilestone
          }
        : undefined
    };

    const jsonStr = JSON.stringify(payload);
    // Base64 encode UTF-8 safely
    const utf8Bytes = encodeURIComponent(jsonStr).replace(/%([0-9A-F]{2})/g, (_, p1) =>
      String.fromCharCode(parseInt(p1, 16))
    );
    return encodeURIComponent(btoa(utf8Bytes));
  } catch (error) {
    console.error('Failed to encode order receipt payload:', error);
    return '';
  }
}

/**
 * Decodes a compact URL payload back into a structured Order object for receipt display.
 */
export function decodeOrderReceipt(encodedPayload: string): Order | null {
  try {
    const binary = atob(decodeURIComponent(encodedPayload));
    const jsonStr = decodeURIComponent(
      Array.from(binary)
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const p: CompactReceiptPayload = JSON.parse(jsonStr);

    if (!p || !p.id || !p.items) return null;

    return {
      id: p.id,
      orderNumber: p.num || 1,
      tableNumber: p.tbl || 'Mesa',
      customerName: p.cust || '',
      tipo_servicio: 'comedor',
      status: (p.st as any) || 'in_preparation',
      paymentMethod: (p.pm as any) || 'cash',
      paymentStatus: 'paid',
      subtotal: p.sub || 0,
      tax: 0,
      tipPercentage: p.tipPct || 0,
      tipAmount: p.tipAmt || 0,
      total: p.tot || 0,
      createdAt: p.dt || new Date().toISOString(),
      updatedAt: p.dt || new Date().toISOString(),
      items: p.items.map((it, idx) => ({
        id: `dec-item-${idx}`,
        productId: `p-${idx}`,
        productName: it.name,
        quantity: it.qty,
        unitPrice: it.price,
        station: 'kitchen',
        area_destino: 'cocina',
        selectedOptions: it.opts?.map((opt: any) => {
          if (typeof opt === 'string') {
            const parts = opt.split(': ');
            return {
              groupId: 'g',
              groupName: parts[0] || '',
              optionId: 'opt',
              optionName: parts[1] || parts[0],
              priceExtra: 0
            };
          }
          return {
            groupId: 'g',
            groupName: opt.g || '',
            optionId: 'opt',
            optionName: opt.n || '',
            priceExtra: opt.p || 0
          };
        }) || [],
        notes: it.note || ''
      })),
      splitBill: p.split && p.split.persons && p.split.persons.filter((per) => per.tot > 0).length > 0
        ? {
            mode: (p.split.mode as any) || 'even',
            splitCount: p.split.persons.filter((per) => per.tot > 0).length,
            persons: p.split.persons.filter((per) => per.tot > 0).map((per, pIdx) => ({
              id: `person-${pIdx + 1}`,
              personName: per.name,
              assignedItemIds: [],
              subtotal: per.tot,
              tipPercentage: 0,
              tipAmount: 0,
              total: per.tot,
              paymentMethod: (per.method as any) || 'cash',
              isPaid: true
            }))
          }
        : undefined,
      luckyReward: p.lucky && p.lucky.win
        ? {
            isWinner: true,
            discountPercentage: p.lucky.pct,
            couponCode: p.lucky.code,
            expiresAt: p.lucky.exp,
            ticketMilestone: p.lucky.ms || 50
          }
        : undefined
    };
  } catch (error) {
    console.error('Failed to decode order receipt payload:', error);
    return null;
  }
}

/**
 * Builds the full standalone digital receipt URL.
 */
export function buildReceiptUrl(order: Order): string {
  // Link corto: https://dominicabrunch.mx/ticket/<número>-<código>
  if (order.id && Number.isFinite(order.orderNumber)) {
    return `${window.location.origin}${rutaTicket(order.orderNumber, order.id)}`;
  }
  const base = `${window.location.origin}${window.location.pathname}`;
  const encoded = encodeOrderReceipt(order);
  if (encoded) {
    return `${base}?receipt=${encodeURIComponent(order.id)}&d=${encoded}`;
  }
  return `${base}?receipt=${encodeURIComponent(order.id)}`;
}
