// Servidor de Dominica Brunch.
// - "/"                -> menú público (la app de React)
// - "/delpuntodeventa" -> la misma app; el punto de venta exige sesión
// - "/api/menu"        -> menú público (sin costos ni recetas)
// - "/api/login", "/api/logout", "/api/session" -> acceso del personal
// - "/api/pos/*"       -> rutas del punto de venta, solo con sesión válida
//
// Credenciales: variables de entorno POS_USER y POS_PASSWORD.
// Menú guardado en Supabase: SUPABASE_URL y SUPABASE_SECRET_KEY.
import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS } from './src/data/initialData';
import type { Product } from './src/types';
import { asegurarMenu } from './src/utils/correccionesMenu';
import { codigoTicket } from './src/utils/ticketCode';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const ROOT = process.cwd();
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, 'data');
const MENU_FILE = path.join(DATA_DIR, 'menu-v2.json');

const COOKIE_NAME = 'dominica_pos';
const SESSION_SECONDS = 12 * 60 * 60;
const MAX_FAILED_LOGINS = 5;
const LOCK_MS = 60 * 1000;

// ---------- Credenciales y sesión ----------

function credentials() {
  const user = process.env.POS_USER?.trim();
  const password = process.env.POS_PASSWORD;
  return user && password ? { user, password } : null;
}

// La llave para firmar la sesión sale de SESSION_SECRET o, si no existe, de las
// credenciales: al cambiar la contraseña se cierran todas las sesiones abiertas.
function sessionKey(): Buffer | null {
  const creds = credentials();
  if (!creds) return null;
  const base = process.env.SESSION_SECRET || `${creds.user}\n${creds.password}`;
  return crypto.createHash('sha256').update(`dominica-session:${base}`).digest();
}

function sign(payload: string, key: Buffer) {
  return crypto.createHmac('sha256', key).update(payload).digest('base64url');
}

function safeEqual(a: string, b: string) {
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function readCookie(req: Request, name: string): string | null {
  const header = req.headers.cookie;
  if (!header) return null;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1 && part.slice(0, idx).trim() === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

function hasValidSession(req: Request): boolean {
  const key = sessionKey();
  const token = readCookie(req, COOKIE_NAME);
  if (!key || !token) return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig || !safeEqual(sig, sign(exp, key))) return false;
  return Number(exp) > Date.now();
}

// AI Studio muestra la app dentro de un iframe; en https la cookie necesita
// SameSite=None para viajar ahí. En http local se usa Lax.
function cookieOptions(req: Request) {
  const secure = req.secure;
  return {
    httpOnly: true,
    secure,
    sameSite: secure ? ('none' as const) : ('lax' as const),
    path: '/'
  };
}

// ---------- Límite de intentos (5 fallos -> esperar 1 minuto) ----------

const failedLogins = new Map<string, { count: number; lockedUntil: number }>();

function clientId(req: Request) {
  return req.ip || req.socket.remoteAddress || 'desconocido';
}

// ---------- Menú ----------

type PublicProduct = Pick<
  Product,
  'id' | 'categoryId' | 'name' | 'description' | 'price' | 'imageUrl' | 'isActive'
>;

// El menú se guarda en Supabase (si está configurado) y en un archivo local.
// En Render Free el disco se borra al reiniciar, por eso Supabase es la fuente
// que sobrevive; el archivo solo sirve para desarrollo local.
const SUPABASE_URL = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '');
const SUPABASE_KEY = process.env.SUPABASE_SECRET_KEY?.trim();
const MENU_ROW_ID = 'main';

function supabaseHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: SUPABASE_KEY!,
    'Content-Type': 'application/json'
  };
  // Las llaves antiguas (JWT) también van en Authorization; las nuevas (sb_secret_) no.
  if (!SUPABASE_KEY!.startsWith('sb_')) headers.Authorization = `Bearer ${SUPABASE_KEY}`;
  return headers;
}

async function loadFromSupabase(): Promise<Product[] | null> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/menu_state?id=eq.${MENU_ROW_ID}&select=products`,
      { headers: supabaseHeaders(), signal: AbortSignal.timeout(10000) }
    );
    if (!res.ok) {
      console.warn('Supabase no devolvió el menú:', res.status, await res.text());
      return null;
    }
    const rows = await res.json();
    const products = rows?.[0]?.products;
    return Array.isArray(products) && products.length > 0 ? products : null;
  } catch (err) {
    console.warn('No se pudo leer el menú de Supabase:', err);
    return null;
  }
}

async function saveToSupabase(products: Product[]) {
  if (!SUPABASE_URL || !SUPABASE_KEY) return;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/menu_state?on_conflict=id`, {
      method: 'POST',
      headers: { ...supabaseHeaders(), Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ id: MENU_ROW_ID, products, updated_at: new Date().toISOString() }),
      signal: AbortSignal.timeout(10000)
    });
    if (!res.ok) console.warn('Supabase no guardó el menú:', res.status, await res.text());
  } catch (err) {
    console.warn('No se pudo guardar el menú en Supabase:', err);
  }
}

function loadSavedProducts(): Product[] | null {
  try {
    const parsed = JSON.parse(fs.readFileSync(MENU_FILE, 'utf8'));
    return Array.isArray(parsed?.products) ? parsed.products : null;
  } catch {
    return null;
  }
}

let posProducts: Product[] | null = loadSavedProducts();
// Versión del menú (ms). Cambia con cada guardado; las cajas la usan para
// bajar el menú cuando otra caja lo cambió.
let menuVersion = Date.now();

async function saveProducts(products: Product[]) {
  posProducts = products;
  menuVersion = Math.max(Date.now(), menuVersion + 1);
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(
      MENU_FILE,
      JSON.stringify({ updatedAt: new Date().toISOString(), products })
    );
  } catch (err) {
    console.warn('No se pudo guardar el menú en disco:', err);
  }
  await saveToSupabase(products);
}

// Para el público: nunca se envían costos, recetas ni datos de rentabilidad.
function toPublic(p: Product): PublicProduct {
  return {
    id: String(p.id),
    categoryId: String(p.categoryId),
    name: String(p.name ?? ''),
    description: String(p.description ?? ''),
    price: Number(p.price) || 0,
    imageUrl: String(p.imageUrl ?? ''),
    isActive: p.isActive !== false
  };
}

function isValidProduct(p: unknown): p is Product {
  const x = p as Product;
  return (
    !!x &&
    typeof x === 'object' &&
    typeof x.id === 'string' &&
    typeof x.categoryId === 'string' &&
    typeof x.name === 'string' &&
    typeof x.price === 'number'
  );
}

// ---------- Comandas (pantalla remota) ----------
// El punto de venta sube sus pedidos aquí y la pantalla de /comandas los lee.
// Se guardan en Supabase (tabla orders_state) y en memoria.
const ORDERS_ROW_ID = 'main';
const COMANDAS_TOKEN = process.env.COMANDAS_TOKEN?.trim();
let posOrders: unknown[] = [];
let posOrdersUpdatedAt = 0;

async function loadOrdersFromSupabase(): Promise<unknown[] | null> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/orders_state?id=eq.${ORDERS_ROW_ID}&select=orders`,
      { headers: supabaseHeaders(), signal: AbortSignal.timeout(10000) }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    return Array.isArray(rows?.[0]?.orders) ? rows[0].orders : null;
  } catch (err) {
    console.warn('No se pudieron leer las comandas de Supabase:', err);
    return null;
  }
}

async function saveOrdersToSupabase(orders: unknown[]) {
  if (!SUPABASE_URL || !SUPABASE_KEY) return;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/orders_state?on_conflict=id`, {
      method: 'POST',
      headers: { ...supabaseHeaders(), Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ id: ORDERS_ROW_ID, orders, updated_at: new Date().toISOString() }),
      signal: AbortSignal.timeout(10000)
    });
    if (!res.ok) console.warn('Supabase no guardó las comandas:', res.status, await res.text());
  } catch (err) {
    console.warn('No se pudieron guardar las comandas en Supabase:', err);
  }
}

function isValidOrder(o: unknown): boolean {
  const x = o as { id?: unknown; status?: unknown; items?: unknown };
  return (
    !!x &&
    typeof x === 'object' &&
    typeof x.id === 'string' &&
    typeof x.status === 'string' &&
    Array.isArray(x.items)
  );
}

// Para la pantalla remota: solo lo que la cocina necesita (sin cobros ni cupones).
type Area = 'cocina' | 'barra';
function itemArea(i: any): Area {
  return i?.area_destino === 'barra' || i?.area_destino === 'cafeteria' || i?.station === 'bar'
    ? 'barra'
    : 'cocina';
}
function parseArea(v: unknown): Area | undefined {
  return v === 'cocina' || v === 'barra' ? v : undefined;
}

// Platillos reales de la comanda (sin ajustes manuales de caja).
const platillosDe = (o: any): any[] => (Array.isArray(o?.items) ? o.items.filter((i: any) => !i?.ajuste) : []);

function toKitchenOrder(o: any, area?: Area) {
  const allItems: any[] = platillosDe(o);
  const items = area ? allItems.filter((i) => itemArea(i) === area) : allItems;
  // Estado visto por cada área: lista cuando esa área ya terminó (o toda la comanda).
  const status =
    area && o.status !== 'ready' && Array.isArray(o.readyAreas) && o.readyAreas.includes(area)
      ? 'ready'
      : o.status;
  return {
    id: String(o.id),
    orderNumber: o.orderNumber,
    tableNumber: o.tableNumber,
    tipo_servicio: o.tipo_servicio,
    customerName: o.customerName,
    status,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
    readyAt: o.readyAt,
    items: items.map((i: any) => ({
      id: i.id,
      productName: i.productName,
      quantity: i.quantity,
      notes: i.notes,
      station: i.station,
      area_destino: i.area_destino,
      kitchenStation: i.kitchenStation,
      isCompleted: !!i.isCompleted,
      selectedOptions: Array.isArray(i.selectedOptions)
        ? i.selectedOptions.map((s: any) => ({ groupName: s.groupName, optionName: s.optionName }))
        : []
    }))
  };
}

// ---------- Inicio de estadísticas ----------
// Fecha desde la que cuentan los reportes. Reiniciar las estadísticas solo mueve esta
// fecha: los pedidos no se borran (cocina, barra y caja siguen igual).
const REPORTS_ROW_ID = 'reports_start';
let reportsStartAt: string | null = null;

async function loadReportsStart(): Promise<string | null> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/orders_state?id=eq.${REPORTS_ROW_ID}&select=orders`,
      { headers: supabaseHeaders(), signal: AbortSignal.timeout(10000) }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    const at = rows?.[0]?.orders?.at;
    return typeof at === 'string' ? at : null;
  } catch {
    return null;
  }
}

async function saveReportsStart(at: string | null) {
  if (!SUPABASE_URL || !SUPABASE_KEY) return;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/orders_state?on_conflict=id`, {
      method: 'POST',
      headers: { ...supabaseHeaders(), Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ id: REPORTS_ROW_ID, orders: { at }, updated_at: new Date().toISOString() }),
      signal: AbortSignal.timeout(10000)
    });
    if (!res.ok) console.warn('Supabase no guardó el inicio de estadísticas:', res.status, await res.text());
  } catch (err) {
    console.warn('No se pudo guardar el inicio de estadísticas:', err);
  }
}

// ---------- Cortes de caja y gastos ----------
// Conteos manuales de efectivo/terminal y gastos pagados con dinero de caja.
// Se guardan en orders_state (filas 'cortes' y 'gastos').
let cortes: any[] = [];
let gastos: any[] = [];
// Fondo inicial de caja por día: [{ fecha, monto, responsable, guardadoEn }]
let fondos: any[] = [];

async function loadRow(id: string): Promise<any[]> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return [];
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/orders_state?id=eq.${id}&select=orders`, {
      headers: supabaseHeaders(),
      signal: AbortSignal.timeout(10000)
    });
    if (!res.ok) return [];
    const rows = await res.json();
    return Array.isArray(rows?.[0]?.orders) ? rows[0].orders : [];
  } catch {
    return [];
  }
}

async function saveRow(id: string, list: any[]) {
  if (!SUPABASE_URL || !SUPABASE_KEY) return;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/orders_state?on_conflict=id`, {
      method: 'POST',
      headers: { ...supabaseHeaders(), Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ id, orders: list, updated_at: new Date().toISOString() }),
      signal: AbortSignal.timeout(10000)
    });
    if (!res.ok) console.warn(`Supabase no guardó ${id}:`, res.status, await res.text());
  } catch (err) {
    console.warn(`No se pudo guardar ${id}:`, err);
  }
}

const isNum = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < 1e8;
const isNumOrNull = (v: unknown) => v === null || isNum(v);
const isFecha = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isId = (v: unknown) => typeof v === 'string' && v.length > 0 && v.length <= 80;

const SISTEMA_KEYS = ['tickets', 'ventasEfectivo', 'propinasEfectivo', 'ventasTarjeta', 'propinasTarjeta', 'ventasOtros', 'propinasOtros', 'totalVentas', 'totalPropinas'];

function cleanGasto(g: any) {
  if (!g || typeof g !== 'object' || !isId(g.id) || !isFecha(g.fecha) || !isNum(g.monto)) return null;
  const concepto = String(g.concepto ?? '').trim().slice(0, 120);
  if (!concepto) return null;
  return {
    id: g.id,
    fecha: g.fecha,
    concepto,
    monto: g.monto,
    responsable: String(g.responsable ?? '').trim().slice(0, 80),
    creadoEn: new Date().toISOString()
  };
}

function cleanCorte(c: any) {
  if (!c || typeof c !== 'object' || !isId(c.id) || !isFecha(c.fecha)) return null;
  if (![c.fondo, c.efectivoContado, c.propinasEfectivo, c.totalGastos].every(isNum)) return null;
  if (![c.terminalVentas, c.terminalPropinas].every(isNumOrNull)) return null;
  const s = c.sistema;
  if (!s || !SISTEMA_KEYS.every((k) => isNum(s[k]))) return null;
  const gastosCorte = Array.isArray(c.gastos)
    ? c.gastos
        .slice(0, 200)
        .filter((g: any) => g && isNum(g.monto))
        .map((g: any) => ({ concepto: String(g.concepto ?? '').slice(0, 120), monto: g.monto }))
    : [];
  return {
    id: c.id,
    fecha: c.fecha,
    creadoEn: new Date().toISOString(),
    responsable: String(c.responsable ?? '').slice(0, 80),
    fondo: c.fondo,
    efectivoContado: c.efectivoContado,
    propinasEfectivo: c.propinasEfectivo,
    terminalVentas: c.terminalVentas,
    terminalPropinas: c.terminalPropinas,
    gastos: gastosCorte,
    totalGastos: c.totalGastos,
    notas: String(c.notas ?? '').slice(0, 300),
    comisionPct: isNum(c.comisionPct) && c.comisionPct <= 20 ? c.comisionPct : 0,
    comision: isNum(c.comision) ? c.comision : 0,
    sistema: Object.fromEntries(SISTEMA_KEYS.map((k) => [k, s[k]]))
  };
}

// ---------- Promociones y códigos de descuento ----------
// Se guardan en orders_state (fila 'promos') como { promos, codigos }.
let promosData: { promos: any[]; codigos: any[] } = { promos: [], codigos: [] };

// true cuando ya se leyeron las promos guardadas (o no hay Supabase).
let promosCargadas = false;

// Los waffles se separaron de Hotcakes: los códigos y promos que cubrían
// Hotcakes también cubren Waffles.
function conWaffles(d: any) {
  for (const x of [...d.promos, ...d.codigos]) {
    const cats = x?.alcance?.categorias;
    if (Array.isArray(cats) && cats.includes('cat-hotcakes') && !cats.includes('cat-waffles')) cats.push('cat-waffles');
  }
  return d;
}

async function loadPromos() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    promosCargadas = true;
    return;
  }
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/orders_state?id=eq.promos&select=orders`, {
      headers: supabaseHeaders(),
      signal: AbortSignal.timeout(10000)
    });
    if (!res.ok) return;
    const rows = await res.json();
    const d = rows?.[0]?.orders;
    if (d && Array.isArray(d.promos) && Array.isArray(d.codigos)) promosData = conWaffles(d);
    promosCargadas = true;
  } catch {
    /* sin promos guardadas */
  }
}

async function savePromos() {
  if (!SUPABASE_URL || !SUPABASE_KEY) return;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/orders_state?on_conflict=id`, {
      method: 'POST',
      headers: { ...supabaseHeaders(), Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ id: 'promos', orders: promosData, updated_at: new Date().toISOString() }),
      signal: AbortSignal.timeout(10000)
    });
    if (!res.ok) console.warn('Supabase no guardó las promociones:', res.status, await res.text());
  } catch (err) {
    console.warn('No se pudieron guardar las promociones:', err);
  }
}

const fechaOVacia = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '');
const pct = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(100, Math.max(0, v)) : 0);
const listaIds = (v: unknown) =>
  Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.length <= 120).slice(0, 300) : [];
const alcanceLimpio = (a: any) => ({ categorias: listaIds(a?.categorias), productos: listaIds(a?.productos) });

function limpiarPromos(body: any) {
  if (!body || !Array.isArray(body.promos) || !Array.isArray(body.codigos)) return null;
  if (body.promos.length > 200 || body.codigos.length > 1000) return null;
  const promos = body.promos
    .filter((p: any) => p && typeof p.id === 'string')
    .map((p: any) => ({
      id: String(p.id).slice(0, 80),
      nombre: String(p.nombre ?? '').trim().slice(0, 80) || 'Promoción',
      activa: !!p.activa,
      tipo: p.tipo === 'porcentaje' || p.tipo === 'combo' ? p.tipo : '2x1',
      ...(p.tipo === 'combo'
        ? { acompanante: alcanceLimpio(p.acompanante), precioCombo: Math.max(0, Math.min(100000, Number(p.precioCombo) || 0)) }
        : {}),
      porcentaje: pct(p.porcentaje),
      alcance: alcanceLimpio(p.alcance),
      dias: Array.isArray(p.dias)
        ? [...new Set(p.dias.filter((d: unknown) => Number.isInteger(d) && (d as number) >= 0 && (d as number) <= 6))]
        : [],
      desde: fechaOVacia(p.desde),
      hasta: fechaOVacia(p.hasta)
    }));
  const codigos = body.codigos
    .filter((c: any) => c && typeof c.id === 'string' && typeof c.codigo === 'string')
    .map((c: any) => ({
      id: String(c.id).slice(0, 80),
      codigo: String(c.codigo).trim().toUpperCase().replace(/\s+/g, '').slice(0, 30),
      cliente: String(c.cliente ?? '').trim().slice(0, 80),
      activo: !!c.activo,
      porcentaje: pct(c.porcentaje),
      alcance: alcanceLimpio(c.alcance),
      hasta: fechaOVacia(c.hasta)
    }))
    .filter((c: any) => c.codigo.length > 0);
  return { promos, codigos };
}

// ---------- App ----------

const app = express();
app.set('trust proxy', true);
app.disable('x-powered-by');
app.use(express.json({ limit: '5mb' }));

// Las peticiones que cambian datos deben ser JSON: un formulario de otro sitio no
// puede enviar JSON sin permiso (CORS), así se evita que usen la sesión desde fuera.
function requireJson(req: Request, res: Response, next: NextFunction) {
  if (!req.is('application/json')) {
    res.status(415).json({ error: 'Se esperaba JSON.' });
    return;
  }
  next();
}

function requireSession(req: Request, res: Response, next: NextFunction) {
  if (!hasValidSession(req)) {
    res.status(401).json({ error: 'Sesión no válida. Inicia sesión de nuevo.' });
    return;
  }
  next();
}

app.post('/api/login', requireJson, (req, res) => {
  const creds = credentials();
  if (!creds) {
    res.status(503).json({
      error: 'El acceso no está configurado. Agrega POS_USER y POS_PASSWORD en los secretos.'
    });
    return;
  }

  const id = clientId(req);
  const state = failedLogins.get(id) ?? { count: 0, lockedUntil: 0 };
  const now = Date.now();
  if (state.lockedUntil > now) {
    const retryAfter = Math.ceil((state.lockedUntil - now) / 1000);
    res.setHeader('Retry-After', String(retryAfter));
    res.status(429).json({ error: `Demasiados intentos. Espera ${retryAfter} segundos.`, retryAfter });
    return;
  }

  const user = typeof req.body?.user === 'string' ? req.body.user.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  // Se comparan las dos cosas siempre, para no revelar cuál estuvo mal.
  const userOk = safeEqual(user.toLowerCase(), creds.user.toLowerCase());
  const passOk = safeEqual(password, creds.password);

  if (!(userOk && passOk)) {
    state.count += 1;
    if (state.count >= MAX_FAILED_LOGINS) {
      state.count = 0;
      state.lockedUntil = now + LOCK_MS;
      failedLogins.set(id, state);
      res.setHeader('Retry-After', String(LOCK_MS / 1000));
      res.status(429).json({
        error: `Demasiados intentos. Espera ${LOCK_MS / 1000} segundos.`,
        retryAfter: LOCK_MS / 1000
      });
      return;
    }
    failedLogins.set(id, state);
    res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
    return;
  }

  failedLogins.delete(id);
  const exp = String(now + SESSION_SECONDS * 1000);
  const token = `${exp}.${sign(exp, sessionKey()!)}`;
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(req), maxAge: SESSION_SECONDS * 1000 });
  res.json({ ok: true });
});

app.post('/api/logout', (req, res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions(req));
  res.json({ ok: true });
});

app.get('/api/session', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ authenticated: hasValidSession(req) });
});

// Menú público. Mientras la caja no haya publicado su menú se muestra el de base.
app.get('/api/menu', (_req, res) => {
  const source = posProducts ?? INITIAL_PRODUCTS;
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    categories: INITIAL_CATEGORIES.map(({ id, name, description, icon }) => ({
      id,
      name,
      description,
      icon
    })),
    products: source.map(toPublic).filter((p) => p.isActive)
  });
});

// Pantalla remota de comandas: solo lectura, protegida por un enlace secreto
// (variable COMANDAS_TOKEN). No muestra cobros ni datos del cliente más allá del nombre.
app.get('/api/comandas', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!COMANDAS_TOKEN) {
    res.status(503).json({ error: 'Falta configurar COMANDAS_TOKEN en el servidor.' });
    return;
  }
  const k = typeof req.query.k === 'string' ? req.query.k : '';
  if (!k || !safeEqual(k, COMANDAS_TOKEN)) {
    res.status(401).json({ error: 'Enlace no válido.' });
    return;
  }
  const area = parseArea(req.query.area);
  const orders = (posOrders as any[])
    .filter((o) => platillosDe(o).length > 0 && (!area || platillosDe(o).some((i: any) => itemArea(i) === area)))
    .map((o) => toKitchenOrder(o, area));
  res.json({ updatedAt: posOrdersUpdatedAt, orders });
});

// Cocina (pantalla remota) marca el estado de una comanda. Mismo enlace secreto.
const KITCHEN_STATUSES = ['pending', 'in_preparation', 'ready'];
app.post('/api/comandas/status', requireJson, async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!COMANDAS_TOKEN) {
    res.status(503).json({ error: 'Falta configurar COMANDAS_TOKEN en el servidor.' });
    return;
  }
  const k = typeof req.query.k === 'string' ? req.query.k : '';
  if (!k || !safeEqual(k, COMANDAS_TOKEN)) {
    res.status(401).json({ error: 'Enlace no válido.' });
    return;
  }
  const { orderId, status } = req.body ?? {};
  if (typeof orderId !== 'string' || !KITCHEN_STATUSES.includes(status)) {
    res.status(400).json({ error: 'Datos inválidos.' });
    return;
  }
  const list = posOrders as any[];
  const idx = list.findIndex((o) => o.id === orderId);
  if (idx === -1) {
    res.status(404).json({ error: 'Comanda no encontrada.' });
    return;
  }
  const now = new Date().toISOString();
  const area = parseArea(req.body?.area);
  if (area) {
    // Cada área (cocina / barra) termina su parte; la comanda queda lista cuando
    // todas las áreas que tienen platillos ya terminaron.
    const current: Area[] = Array.isArray(list[idx].readyAreas) ? list[idx].readyAreas : [];
    const readyAreas = (
      status === 'ready' ? [...new Set([...current, area])] : current.filter((a) => a !== area)
    ) as Area[];
    const needed = new Set<Area>(platillosDe(list[idx]).map(itemArea));
    const allReady = [...needed].every((a) => readyAreas.includes(a));
    list[idx] = {
      ...list[idx],
      readyAreas,
      status: allReady ? 'ready' : 'in_preparation',
      updatedAt: now,
      readyAt: allReady ? now : undefined
    };
  } else {
    list[idx] = {
      ...list[idx],
      status,
      updatedAt: now,
      readyAt: status === 'ready' ? now : list[idx].readyAt,
      readyAreas: status === 'ready' ? list[idx].readyAreas : []
    };
  }
  posOrdersUpdatedAt = Date.now();
  await saveOrdersToSupabase(list);
  res.json({ ok: true });
});

app.post('/api/comandas/item', requireJson, async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!COMANDAS_TOKEN) {
    res.status(503).json({ error: 'Falta configurar COMANDAS_TOKEN en el servidor.' });
    return;
  }
  const k = typeof req.query.k === 'string' ? req.query.k : '';
  if (!k || !safeEqual(k, COMANDAS_TOKEN)) {
    res.status(401).json({ error: 'Enlace no válido.' });
    return;
  }
  const { orderId, itemId, done } = req.body ?? {};
  if (typeof orderId !== 'string' || typeof itemId !== 'string' || typeof done !== 'boolean') {
    res.status(400).json({ error: 'Datos inválidos.' });
    return;
  }
  const list = posOrders as any[];
  const idx = list.findIndex((o) => o.id === orderId);
  if (idx === -1 || !list[idx].items?.some((i: any) => i.id === itemId)) {
    res.status(404).json({ error: 'Platillo no encontrado.' });
    return;
  }
  list[idx] = {
    ...list[idx],
    updatedAt: new Date().toISOString(),
    items: list[idx].items.map((i: any) => (i.id === itemId ? { ...i, isCompleted: done } : i))
  };
  posOrdersUpdatedAt = Date.now();
  await saveOrdersToSupabase(list);
  res.json({ ok: true });
});

// Ticket digital (público): solo con el número y el código del link.
app.get('/api/ticket/:ref', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const m = String(req.params.ref).match(/^(\d{1,7})-([0-9a-z]{6})$/i);
  if (!m) {
    res.status(404).json({ error: 'Ticket no encontrado.' });
    return;
  }
  const numero = Number(m[1]);
  const codigo = m[2].toLowerCase();
  const order = (posOrders as any[]).find(
    (o) => o && o.orderNumber === numero && typeof o.id === 'string' && codigoTicket(o.id) === codigo
  );
  if (!order) {
    res.status(404).json({ error: 'Ticket no encontrado.' });
    return;
  }
  res.json({ order });
});

// ----- Punto de venta (todas exigen sesión) -----
app.use('/api/pos', requireSession);

app.get('/api/pos/menu', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ products: posProducts, version: menuVersion });
});

app.get('/api/pos/menu/version', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ version: menuVersion });
});

app.put('/api/pos/menu', requireJson, async (req, res) => {
  const products = req.body?.products;
  if (!Array.isArray(products) || !products.every(isValidProduct)) {
    res.status(400).json({ error: 'Menú inválido.' });
    return;
  }
  // Si la caja editó sobre un menú viejo (otra caja ya lo cambió), no se pisa:
  // se le regresa el menú actual para que lo tome.
  const base = Number(req.body?.baseVersion);
  if (Number.isFinite(base) && base > 0 && base !== menuVersion && posProducts) {
    res.status(409).json({ error: 'El menú cambió en otra caja.', products: posProducts, version: menuVersion });
    return;
  }
  // Se completan los productos nuevos que falten (cajas con versión vieja).
  const asegurado = asegurarMenu(products);
  await saveProducts(asegurado.products);
  res.json({
    ok: true,
    count: asegurado.products.length,
    version: menuVersion,
    ...(asegurado.cambio ? { products: asegurado.products } : {})
  });
});

app.put('/api/pos/orders', requireJson, async (req, res) => {
  const orders = req.body?.orders;
  if (!Array.isArray(orders) || orders.length > 2000 || !orders.every(isValidOrder)) {
    res.status(400).json({ error: 'Comandas inválidas.' });
    return;
  }
  // Si cocina cambió el estado de una comanda después de la última versión de la caja,
  // se conserva la de cocina (gana la modificación más reciente).
  // Varias cajas pueden subir a la vez: se juntan por id y de cada comanda gana la
  // versión más reciente. Nada se borra aquí (solo al vaciar el sistema).
  const merged = new Map<string, any>((posOrders as any[]).map((o) => [o.id, o]));
  for (const o of orders as any[]) {
    const kept = merged.get(o.id);
    if (!kept || Date.parse(o.updatedAt) > Date.parse(kept.updatedAt)) merged.set(o.id, o);
  }
  posOrders = [...merged.values()]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 2000);
  posOrdersUpdatedAt = Date.now();
  await saveOrdersToSupabase(posOrders);
  res.json({ ok: true, count: posOrders.length });
});

app.post('/api/pos/orders/clear', requireJson, async (_req, res) => {
  posOrders = [];
  posOrdersUpdatedAt = Date.now();
  await saveOrdersToSupabase([]);
  res.json({ ok: true });
});

app.get('/api/pos/orders', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ orders: posOrders });
});

app.get('/api/pos/reports-start', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ at: reportsStartAt });
});

app.put('/api/pos/reports-start', requireJson, async (_req, res) => {
  // La fecha la pone el servidor (ahora): no se acepta una fecha del navegador.
  reportsStartAt = new Date().toISOString();
  await saveReportsStart(reportsStartAt);
  res.json({ at: reportsStartAt });
});

app.get('/api/pos/cortes', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ cortes, gastos, fondos });
});

app.post('/api/pos/cortes', requireJson, async (req, res) => {
  const corte = cleanCorte(req.body?.corte);
  if (!corte) {
    res.status(400).json({ error: 'Corte inválido.' });
    return;
  }
  cortes = [corte, ...cortes.filter((c) => c.id !== corte.id)].slice(0, 1000);
  await saveRow('cortes', cortes);
  res.json({ ok: true, cortes });
});

app.delete('/api/pos/cortes/:id', requireJson, async (req, res) => {
  cortes = cortes.filter((c) => c.id !== req.params.id);
  await saveRow('cortes', cortes);
  res.json({ ok: true, cortes });
});

app.post('/api/pos/fondos', requireJson, async (req, res) => {
  const f = req.body?.fondo;
  if (!f || !isFecha(f.fecha) || !isNum(f.monto)) {
    res.status(400).json({ error: 'Escribe el fondo inicial.' });
    return;
  }
  const limpio = {
    fecha: f.fecha,
    monto: f.monto,
    responsable: String(f.responsable ?? '').trim().slice(0, 80),
    guardadoEn: new Date().toISOString()
  };
  fondos = [limpio, ...fondos.filter((x) => x.fecha !== limpio.fecha)].slice(0, 2000);
  await saveRow('fondos', fondos);
  res.json({ ok: true, fondos });
});

app.post('/api/pos/gastos', requireJson, async (req, res) => {
  const gasto = cleanGasto(req.body?.gasto);
  if (!gasto) {
    res.status(400).json({ error: 'Escribe el concepto y el monto del gasto.' });
    return;
  }
  gastos = [gasto, ...gastos.filter((g) => g.id !== gasto.id)].slice(0, 5000);
  await saveRow('gastos', gastos);
  res.json({ ok: true, gastos });
});

app.delete('/api/pos/gastos/:id', requireJson, async (req, res) => {
  gastos = gastos.filter((g) => g.id !== req.params.id);
  await saveRow('gastos', gastos);
  res.json({ ok: true, gastos });
});

app.get('/api/pos/promos', async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  // Siempre se relee lo guardado: así un cambio hecho directo en la base
  // (o desde otra instancia del servidor) se ve en caja sin reiniciar.
  await loadPromos();
  if (!promosCargadas) {
    res.status(503).json({ error: 'No se pudieron leer las promociones guardadas.' });
    return;
  }
  res.json(promosData);
});

app.put('/api/pos/promos', requireJson, async (req, res) => {
  if (!promosCargadas) await loadPromos();
  if (!promosCargadas) {
    res.status(503).json({ error: 'No se pudieron leer las promociones guardadas; intenta de nuevo.' });
    return;
  }
  const limpio = limpiarPromos(req.body);
  if (!limpio) {
    res.status(400).json({ error: 'Promociones inválidas.' });
    return;
  }
  const repetido = limpio.codigos.find(
    (c: any, i: number) => limpio.codigos.findIndex((x: any) => x.codigo === c.codigo) !== i
  );
  if (repetido) {
    res.status(400).json({ error: `El código ${repetido.codigo} está repetido.` });
    return;
  }
  promosData = limpio;
  await savePromos();
  res.json(promosData);
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada.' });
});

async function start() {
  const fromSupabase = await loadFromSupabase();
  if (fromSupabase) posProducts = fromSupabase;
  if (posProducts && posProducts.length > 0) {
    const asegurado = asegurarMenu(posProducts);
    if (asegurado.cambio) {
      console.log('Menú: se agregaron productos nuevos que faltaban.');
      await saveProducts(asegurado.products);
    }
  }
  reportsStartAt = await loadReportsStart();
  await loadPromos();
  cortes = await loadRow('cortes');
  gastos = await loadRow('gastos');
  fondos = await loadRow('fondos');
  const savedOrders = await loadOrdersFromSupabase();
  if (savedOrders) {
    posOrders = savedOrders;
    posOrdersUpdatedAt = Date.now();
  }

  if (IS_PROD) {
    const dist = path.join(ROOT, 'dist');
    app.use(express.static(dist, { index: false }));
    // Cualquier ruta que no sea un archivo (como /delpuntodeventa) devuelve la app.
    app.get('*', (_req, res) => {
      res.sendFile(path.join(dist, 'index.html'));
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Dominica Brunch escuchando en el puerto ${PORT}`);
    if (!credentials()) {
      console.warn('Aviso: faltan POS_USER y POS_PASSWORD; nadie podrá entrar al punto de venta.');
    }
    if (!SUPABASE_URL || !SUPABASE_KEY) {
      console.warn('Aviso: faltan SUPABASE_URL y SUPABASE_SECRET_KEY; el menú se borrará al reiniciar.');
    } else {
      console.log(fromSupabase ? `Menú cargado de Supabase (${fromSupabase.length} platillos).` : 'Supabase conectado; aún no hay menú guardado.');
    }
  });
}

start();
