import React, { useEffect, useRef, useState } from 'react';
import { useDomenicaStore } from './services/store';
import { Navbar } from './components/Navbar';
import { ClientApp } from './components/ClientApp';
import { PosApp } from './components/PosApp';
import { KdsApp } from './components/KdsApp';
import { PatioDisplay } from './components/PatioDisplay';
import { InventoryApp } from './components/InventoryApp';
import { CulturalTribute } from './components/CulturalTribute';
import { BiometricTimeclock } from './components/BiometricTimeclock';
import { ReportsApp } from './components/ReportsApp';
import { ResumenPropinas } from './components/ResumenPropinas';
import { CorteCaja } from './components/CorteCaja';
import { PromocionesApp } from './components/PromocionesApp';
import { DigitalReceiptViewer } from './components/DigitalReceiptViewer';
import { decodeOrderReceipt } from './utils/receiptEncoder';
import { Order } from './types';
import { DominicaLogo } from './components/DominicaLogo';
import { ShieldAlert, FileQuestion } from 'lucide-react';
import { StaffLogin, fetchStaffSession, logoutStaff } from './components/StaffLogin';
import { PublicMenu } from './components/PublicMenu';
import { INITIAL_PRODUCTS } from './data/initialData';
import { leerRutaTicket } from './utils/ticketCode';
import { CAMBIOS_MENU } from './utils/correccionesMenu';

// Versión del menú del servidor que tiene esta caja.
const MENU_VERSION_KEY = 'dominica_menu_version';
const leerVersionMenu = () => Number(localStorage.getItem(MENU_VERSION_KEY)) || 0;
const guardarVersionMenu = (v: number) => localStorage.setItem(MENU_VERSION_KEY, String(v));
import type { Product } from './types';
import { ComandasMonitor } from './components/ComandasMonitor';
import { HistorialVentas } from './components/HistorialVentas';

// Ruta privada del personal. Acepta /delpuntodeventa y #/delpuntodeventa
// (por si el hosting no redirige rutas a index.html).
const STAFF_PATH = '/delpuntodeventa';
const isStaffRoute = () =>
  window.location.pathname.replace(/\/+$/, '').toLowerCase() === STAFF_PATH ||
  window.location.hash.toLowerCase().startsWith('#' + STAFF_PATH);

const remotePath = () => window.location.pathname.replace(/\/+$/, '').toLowerCase();

export default function App() {
  // Pantalla remota de comandas: no carga nada del punto de venta.
  const path = remotePath();
  if (path === '/comandas') return <ComandasMonitor />;
  if (path === '/cocina') return <ComandasMonitor area="cocina" />;
  if (path === '/barra') return <ComandasMonitor area="barra" />;
  return <MainApp />;
}

function MainApp() {
  const {
    activeTab,
    setActiveTab,
    categories,
    products,
    inventory,
    orders,
    activeClientOrder,
    setActiveClientOrderId,
    createOrder,
    cobrarCuenta,
    eliminarCuenta,
    editarVenta,
    updateOrderStatus,
    applyRemoteOrders,
    toggleOrderItem,
    updateStock,
    updateInventoryItem,
    addInventoryItem,
    deleteInventoryItem,
    addProduct,
    updateProduct,
    deleteProduct,
    updateRecipeForProduct,
    clearAllData,
    loadSampleTemplates,
    resetSystem,
    replaceProducts,
    importRecetario
  } = useDomenicaStore();

  const [receiptParamId, setReceiptParamId] = useState<string | null>(null);
  const [decodedOrderFromUrl, setDecodedOrderFromUrl] = useState<Order | null>(null);
  const [isReceiptMode, setIsReceiptMode] = useState<boolean>(false);
  const [staffRoute, setStaffRoute] = useState<boolean>(isStaffRoute);
  // null = todavía preguntando al servidor si hay sesión
  const [staffAuthed, setStaffAuthed] = useState<boolean | null>(null);
  const menuSyncReady = useRef(false);
  // Último menú que llegó del servidor: no se vuelve a subir.
  const menuDelServidor = useRef<Product[] | null>(null);

  useEffect(() => {
    if (staffRoute) fetchStaffSession().then(setStaffAuthed);
  }, [staffRoute]);

  // Al entrar: si este dispositivo no tiene platillos, traer el menú guardado en el servidor.
  useEffect(() => {
    if (!staffRoute || !staffAuthed) {
      menuSyncReady.current = false;
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/pos/menu', { credentials: 'same-origin' });
        if (res.status === 401) {
          if (!cancelled) setStaffAuthed(false);
          return;
        }
        const data = await res.json();
        const serverHasMenu = Array.isArray(data?.products) && data.products.length > 0;
        const versionServidor = Number(data?.version) || 0;
        // El menú del servidor manda si su versión es distinta a la que tiene esta caja
        // (no solo mayor: al publicar, el servidor nuevo puede empezar con un número menor).
        const tomarServidor = serverHasMenu && (products.length === 0 || versionServidor !== leerVersionMenu());
        if (!cancelled && tomarServidor) {
          guardarVersionMenu(versionServidor);
        }
        // Correcciones únicas del menú: nombres/categorías como el menú impreso y productos nuevos.
        if (!cancelled) {
          let menu: Product[] = tomarServidor ? data.products : products.length > 0 ? products : [];
          let cambio = false;
          for (const c of CAMBIOS_MENU) {
            if (menu.length > 0 && !localStorage.getItem(c.clave)) {
              menu = c.aplicar(menu);
              localStorage.setItem(c.clave, new Date().toISOString());
              cambio = true;
            }
          }
          if (cambio) {
            replaceProducts(menu);
          } else if (tomarServidor) {
            // Igual al del servidor: no hace falta volver a subirlo.
            menuDelServidor.current = menu;
            replaceProducts(menu);
          }
        }
        if (!cancelled && products.length === 0 && !serverHasMenu) {
          // Primer uso: ni el dispositivo ni el servidor tienen menú. Se carga el
          // menú de la casa (el mismo que ve el público) y se publica al guardarse.
          replaceProducts(INITIAL_PRODUCTS);
        } else if (!cancelled && !serverHasMenu && products.length > 0) {
          // El servidor perdió el menú (por ejemplo, al reiniciarse): se vuelve a publicar.
          await fetch('/api/pos/menu', {
            method: 'PUT',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ products })
          });
        }
      } catch {
        /* sin conexión: se sigue con el menú local */
      } finally {
        if (!cancelled) menuSyncReady.current = true;
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staffRoute, staffAuthed]);

  // Cada cambio de platillos en el punto de venta se publica al menú público.
  useEffect(() => {
    if (!staffRoute || !staffAuthed || !menuSyncReady.current) return;
    if (products === menuDelServidor.current) return; // vino del servidor
    const t = setTimeout(() => {
      fetch('/api/pos/menu', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ products, baseVersion: leerVersionMenu() })
      })
        .then(async (res) => {
          if (res.status === 401) setStaffAuthed(false);
          const d = await res.json().catch(() => ({}));
          if (res.ok && d?.version) guardarVersionMenu(d.version);
          if (res.ok && Array.isArray(d?.products)) {
            // El servidor completó el menú (productos nuevos que faltaban): se toma.
            menuDelServidor.current = d.products;
            replaceProducts(d.products);
          }
          if (res.status === 409 && Array.isArray(d?.products)) {
            // Otra caja cambió el menú: se toma el del servidor.
            guardarVersionMenu(d.version);
            menuDelServidor.current = d.products;
            replaceProducts(d.products);
          }
        })
        .catch(() => {
          /* se reintenta con el siguiente cambio */
        });
    }, 800);
    return () => clearTimeout(t);
  }, [products, staffRoute, staffAuthed]);

  // Cada 30 s: si otra caja cambió el menú, se baja aquí.
  useEffect(() => {
    if (!staffRoute || !staffAuthed) return;
    const revisar = async () => {
      if (!menuSyncReady.current) return;
      try {
        const v = await fetch('/api/pos/menu/version', { credentials: 'same-origin', cache: 'no-store' }).then((r) => r.json());
        if (!Number(v?.version) || Number(v.version) === leerVersionMenu()) return;
        const d = await fetch('/api/pos/menu', { credentials: 'same-origin', cache: 'no-store' }).then((r) => r.json());
        if (Array.isArray(d?.products) && d.products.length > 0) {
          guardarVersionMenu(Number(d.version) || 0);
          menuDelServidor.current = d.products;
          replaceProducts(d.products);
        }
      } catch {
        /* sin conexión */
      }
    };
    const t = setInterval(revisar, 30000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staffRoute, staffAuthed]);

  // Fecha desde la que cuentan las estadísticas (compartida entre cajas).
  const [reportsStartAt, setReportsStartAt] = useState<string | null>(null);
  useEffect(() => {
    if (!staffRoute || !staffAuthed) return;
    let stop = false;
    const load = async () => {
      try {
        const res = await fetch('/api/pos/reports-start', { credentials: 'same-origin', cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (!stop) setReportsStartAt(typeof data?.at === 'string' ? data.at : null);
      } catch {
        /* sin conexión */
      }
    };
    load();
    const t = setInterval(load, 15000);
    return () => {
      stop = true;
      clearInterval(t);
    };
  }, [staffRoute, staffAuthed]);

  const resetReports = async () => {
    try {
      const res = await fetch('/api/pos/reports-start', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: '{}'
      });
      const data = await res.json();
      if (res.ok && typeof data?.at === 'string') setReportsStartAt(data.at);
      else window.alert('No se pudo reiniciar. Intenta de nuevo.');
    } catch {
      window.alert('No se pudo reiniciar. Revisa tu conexión.');
    }
  };

  // Trae lo que cocina marcó en la pantalla remota (cada 3 s).
  useEffect(() => {
    if (!staffRoute || !staffAuthed) return;
    let stop = false;
    const pull = async () => {
      try {
        const res = await fetch('/api/pos/orders', { credentials: 'same-origin', cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (!stop && Array.isArray(data?.orders)) applyRemoteOrders(data.orders);
      } catch {
        /* sin conexión: se reintenta */
      }
    };
    const t = setInterval(pull, 3000);
    return () => {
      stop = true;
      clearInterval(t);
    };
  }, [staffRoute, staffAuthed, applyRemoteOrders]);

  // Cada cambio en las comandas se publica para la pantalla remota (/comandas).
  useEffect(() => {
    if (!staffRoute || !staffAuthed) return;
    const t = setTimeout(() => {
      fetch('/api/pos/orders', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orders })
      })
        .then((res) => {
          if (res.status === 401) setStaffAuthed(false);
        })
        .catch(() => {
          /* se reintenta con el siguiente cambio */
        });
    }, 500);
    return () => clearTimeout(t);
  }, [orders, staffRoute, staffAuthed]);

  useEffect(() => {
    const onNav = () => setStaffRoute(isStaffRoute());
    window.addEventListener('popstate', onNav);
    window.addEventListener('hashchange', onNav);
    return () => {
      window.removeEventListener('popstate', onNav);
      window.removeEventListener('hashchange', onNav);
    };
  }, []);

  // Al entrar al punto de venta, abrir directo en la caja.
  useEffect(() => {
    if (staffRoute && staffAuthed && activeTab === 'client') setActiveTab('pos');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staffRoute, staffAuthed]);

  const handleLogout = async () => {
    await logoutStaff();
    setStaffAuthed(false);
  };

  const [ticketCargando, setTicketCargando] = useState(false);
  // Check URL query param or hash for digital receipt: ?receipt=xyz&d=...
  useEffect(() => {
    const checkUrlForReceipt = () => {
      const urlParams = new URLSearchParams(window.location.search);
      const receiptParam = urlParams.get('receipt');
      const dataParam = urlParams.get('d');

      if (receiptParam) {
        setIsReceiptMode(true);
        setReceiptParamId(receiptParam);

        if (dataParam) {
          const decoded = decodeOrderReceipt(dataParam);
          if (decoded) {
            setDecodedOrderFromUrl(decoded);
          }
        }
        return;
      }

      const ruta = leerRutaTicket(window.location.pathname);
      if (ruta) {
        setIsReceiptMode(true);
        setReceiptParamId(`ticket-${ruta.numero}`);
        setTicketCargando(true);
        fetch(`/api/ticket/${ruta.numero}-${ruta.codigo}`, { cache: 'no-store' })
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (d?.order) setDecodedOrderFromUrl(d.order);
          })
          .catch(() => {})
          .finally(() => setTicketCargando(false));
        return;
      }

      const hash = window.location.hash;
      if (hash.startsWith('#receipt=')) {
        const id = hash.replace('#receipt=', '');
        setIsReceiptMode(true);
        setReceiptParamId(id);
      }
    };

    checkUrlForReceipt();
    window.addEventListener('popstate', checkUrlForReceipt);
    return () => window.removeEventListener('popstate', checkUrlForReceipt);
  }, []);

  // Determine the order to display for digital receipt
  const resolvedReceiptOrder: Order | undefined =
    decodedOrderFromUrl ||
    (receiptParamId
      ? orders.find((o) => o.id === receiptParamId || String(o.orderNumber) === receiptParamId) ||
        // Fallback for demo ID if not found in local session: display a valid simulated receipt for that ID
        (receiptParamId.startsWith('ord-')
          ? {
              id: receiptParamId,
              orderNumber: parseInt(receiptParamId.replace(/\D/g, '').slice(-3)) || 101,
              tableNumber: 'Mesa Dominica',
              tipo_servicio: 'comedor',
              customerName: 'Comensal',
              status: 'in_preparation',
              paymentMethod: 'digital_card',
              paymentStatus: 'paid',
              subtotal: 280.0,
              tax: 0.0,
              tipPercentage: 10,
              tipAmount: 28.0,
              total: 308.0,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              items: [
                {
                  id: 'item-demo-1',
                  productId: 'p-demo-1',
                  productName: 'Josefa Ortiz de Domínguez (Chilaquiles Verdes)',
                  unitPrice: 145.0,
                  quantity: 1,
                  station: 'kitchen',
                  area_destino: 'cocina',
                  selectedOptions: [
                    {
                      groupId: 'og-prot',
                      groupName: 'Proteína',
                      optionId: 'opt-1',
                      optionName: 'Pechuga Deshebrada (120g)',
                      priceExtra: 0
                    }
                  ],
                  notes: 'Salsa caliente, sin cebolla.'
                },
                {
                  id: 'item-demo-2',
                  productId: 'p-demo-2',
                  productName: 'Rosario Castellanos (Toast Aguacate & Huevo)',
                  unitPrice: 135.0,
                  quantity: 1,
                  station: 'kitchen',
                  area_destino: 'cocina',
                  selectedOptions: [],
                  notes: ''
                }
              ]
            }
          : undefined)
      : undefined);

  // STRICT SECURITY & PRIVACY ISOLATION:
  // If the user accessed via WhatsApp / QR (?receipt=...), ONLY render the Digital Receipt.
  // Never give access to POS, Caja, Inventario, Estadísticas, KDS or internal controls.
  if (isReceiptMode) {
    if (resolvedReceiptOrder) {
      return <DigitalReceiptViewer order={resolvedReceiptOrder} />;
    }
    if (ticketCargando) {
      return (
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-sm text-stone-500">
          Cargando tu ticket…
        </div>
      );
    }

    // If order was not found
    return (
      <div className="min-h-screen bg-[#FAF8F5] text-[#403F3F] flex flex-col items-center justify-center p-6 text-center font-sans">
        <div className="w-full max-w-sm bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-4">
          <div className="flex justify-center">
            <DominicaLogo
              variant="vertical"
              size="md"
              textColor="#403F3F"
              emblemColor="#1400B9"
            />
          </div>
          
          <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center mx-auto">
            <FileQuestion className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <h2 className="text-base font-bold text-stone-900">Comprobante no encontrado</h2>
            <p className="text-xs text-stone-500">
              El folio solicitado no está disponible o ha caducado. Si necesitas asistencia con tu consumo, acércate a la barra de servicio.
            </p>
          </div>

          <div className="p-3 bg-stone-50 rounded-xl text-left text-[11px] text-stone-600 space-y-1 border border-stone-200">
            <p className="font-bold text-stone-800">Dominica Brunch</p>
            <p>Bosques del Prado Norte #104, Aguascalientes, Ags.</p>
            <p>Horario: Martes a Domingo 8:00 AM - 3:00 PM</p>
          </div>
        </div>
      </div>
    );
  }

  const activeOrdersCount = orders.filter(
    (o) => o.status === 'in_preparation' || o.status === 'pending'
  ).length;

  const readyOrdersCount = orders.filter((o) => o.status === 'ready').length;

  // VISTA PÚBLICA: cualquier persona solo ve el menú (sin pedidos ni datos de ventas).
  if (!staffRoute) {
    return <PublicMenu />;
  }

  // PUNTO DE VENTA: pide usuario y contraseña.
  if (staffAuthed === null) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-sm text-stone-500">
        Cargando…
      </div>
    );
  }

  if (!staffAuthed) {
    return <StaffLogin onSuccess={() => setStaffAuthed(true)} />;
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#403F3F] font-sans selection:bg-[#1400B9] selection:text-white">
      {/* Top Navbar Switcher for Internal Brunch Staff / System */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeOrdersCount={activeOrdersCount}
        readyOrdersCount={readyOrdersCount}
        onReset={resetSystem}
        onLogout={handleLogout}
      />

      {/* Main View Container */}
      <main className="w-full">
        {activeTab === 'client' && (
          <ClientApp
            categories={categories}
            products={products}
            activeOrder={activeClientOrder}
            onCreateOrder={createOrder}
            onSelectActiveOrder={(id) => setActiveClientOrderId(id)}
            recentOrders={orders.slice(0, 5)}
          />
        )}

        {activeTab === 'pos' && (
          <PosApp products={products} onCreateOrder={createOrder} orders={orders} onCobrarCuenta={cobrarCuenta} onEliminarCuenta={eliminarCuenta} />
        )}

        {activeTab === 'kds' && (
          <KdsApp
            orders={orders}
            onUpdateOrderStatus={updateOrderStatus}
            onToggleItem={toggleOrderItem}
          />
        )}

        {activeTab === 'patio' && <PatioDisplay orders={orders} />}

        {activeTab === 'inventory' && (
          <InventoryApp
            inventory={inventory}
            products={products}
            categories={categories}
            onUpdateStock={updateStock}
            onUpdateInventoryItem={updateInventoryItem}
            onAddInventoryItem={addInventoryItem}
            onDeleteInventoryItem={deleteInventoryItem}
            onAddProduct={addProduct}
            onUpdateProduct={updateProduct}
            onDeleteProduct={deleteProduct}
            onUpdateRecipe={updateRecipeForProduct}
            onClearAllData={clearAllData}
            onLoadSampleTemplates={loadSampleTemplates}
            onImportRecetario={importRecetario}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsApp
            reportsStartAt={reportsStartAt}
            onResetReports={resetReports}
            orders={orders}
            products={products}
            categories={categories}
          />
        )}

        {activeTab === 'ventas' && <HistorialVentas orders={orders} onEditarVenta={editarVenta} />}

        {activeTab === 'propinas' && <ResumenPropinas orders={orders} />}
        {activeTab === 'corte' && <CorteCaja orders={orders} />}

        {activeTab === 'promos' && <PromocionesApp products={products} />}

        {activeTab === 'timeclock' && <BiometricTimeclock />}

        {activeTab === 'tribute' && <CulturalTribute products={products} />}
      </main>
    </div>
  );
}
