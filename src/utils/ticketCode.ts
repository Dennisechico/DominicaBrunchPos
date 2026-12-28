// Link corto del ticket: /ticket/<número>-<código>.
// El código sale del id de la orden (no se puede adivinar), así el link es único
// aunque el número de ticket se repita y nadie puede ver tickets ajenos cambiando el número.
export function codigoTicket(orderId: string): string {
  let h = 0x811c9dc5; // FNV-1a 32 bits
  for (let i = 0; i < orderId.length; i++) {
    h ^= orderId.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36).padStart(6, '0').slice(-6);
}

export const rutaTicket = (orderNumber: number, orderId: string) => `/ticket/${orderNumber}-${codigoTicket(orderId)}`;

// "/ticket/123-abc123" → { numero: 123, codigo: 'abc123' }
export function leerRutaTicket(pathname: string): { numero: number; codigo: string } | null {
  const m = pathname.match(/^\/ticket\/(\d{1,7})-([0-9a-z]{6})\/?$/i);
  return m ? { numero: Number(m[1]), codigo: m[2].toLowerCase() } : null;
}
