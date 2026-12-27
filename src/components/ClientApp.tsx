import React, { useState, useEffect } from 'react';
import {
  Category,
  Product,
  Order,
  OrderItem,
  SelectedOption,
  PaymentMethod,
  SplitBillData
} from '../types';
import {
  QrCode,
  ShoppingBag,
  Plus,
  Check,
  ChevronRight,
  Bell,
  Volume2,
  Clock,
  Sparkles,
  MapPin,
  X,
  CreditCard,
  QrCode as QrIcon,
  CheckCircle2,
  AlertTriangle,
  Info,
  SlidersHorizontal,
  Divide,
  Copy,
  Percent,
  PlusCircle,
  Tag,
  Printer
} from 'lucide-react';
import { DominicaLogo } from './DominicaLogo';
import { SoundService } from '../utils/audio';
import { SplitBillModal } from './SplitBillModal';
import { ThermalReceipt } from './ThermalReceipt';

interface ClientAppProps {
  categories: Category[];
  products: Product[];
  activeOrder: Order | null;
  onCreateOrder: (
    tableNumber: string,
    items: OrderItem[],
    paymentMethod: PaymentMethod,
    customerName?: string,
    tipPercentage?: number,
    tipAmount?: number,
    splitBill?: SplitBillData
  ) => Order;
  onSelectActiveOrder: (orderId: string) => void;
  recentOrders: Order[];
}

const CLIENT_QUICK_TAGS = [
  { category: '🚫 Sin Ingrediente', tags: ['Sin cebolla', 'Sin crema', 'Sin queso', 'Sin picante', 'Sin cilantro', 'Sin aderezo'] },
  { category: '🍳 Término', tags: ['Salsa aparte', 'Huevo tierno', 'Huevo bien cocido', 'Pan bien tostado'] },
  { category: '🥑 Extras', tags: ['+ Extra Aguacate ($25)', '+ Extra Tocino ($35)', '+ Extra Huevo ($18)', '+ Extra Queso ($20)'] },
  { category: '☕ Bar & Café', tags: ['Leche Deslactosada', 'Leche de Avena ($15)', 'Leche de Almendra ($15)', 'Descafeinado', 'Sin Endulzante'] }
];

export const ClientApp: React.FC<ClientAppProps> = ({
  categories,
  products,
  activeOrder,
  onCreateOrder,
  onSelectActiveOrder,
  recentOrders
}) => {
  // State
  const [selectedTable, setSelectedTable] = useState<string>('Mesa 4');
  const [customerName, setCustomerName] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  // Customization Modal State
  const [customizingProduct, setCustomizingProduct] = useState<Product | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, { optionId: string; optionName: string; priceExtra: number }>>({});
  const [itemQuantity, setItemQuantity] = useState<number>(1);
  const [itemNotes, setItemNotes] = useState<string>('');
  const [customExtraPrice, setCustomExtraPrice] = useState<number>(0);

  // Cart State
  const [cartItems, setCartItems] = useState<OrderItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('digital_card');
  const [viewMode, setViewMode] = useState<'menu' | 'buzzer'>('menu');

  // Tip & Split State
  const [tipPercentage, setTipPercentage] = useState<number>(15);
  const [isSplitModalOpen, setIsSplitModalOpen] = useState<boolean>(false);
  const [splitBillData, setSplitBillData] = useState<SplitBillData | null>(null);
  const [copiedClabe, setCopiedClabe] = useState<boolean>(false);
  const [showReceiptModal, setShowReceiptModal] = useState<Order | null>(null);

  // Close modals on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (customizingProduct) {
          setCustomizingProduct(null);
        } else if (isSplitModalOpen) {
          setIsSplitModalOpen(false);
        } else if (showReceiptModal) {
          setShowReceiptModal(null);
        } else if (isCartOpen) {
          setIsCartOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [customizingProduct, isSplitModalOpen, showReceiptModal, isCartOpen]);

  // Filter products by category
  const filteredProducts = selectedCategory === 'all'
    ? products
    : products.filter(p => p.categoryId === selectedCategory);

  // Open Customization Modal
  const handleOpenCustomizer = (product: Product) => {
    setCustomizingProduct(product);
    setItemQuantity(1);
    setItemNotes('');
    setCustomExtraPrice(0);

    // Pre-select defaults for required option groups
    const defaultOpts: Record<string, { optionId: string; optionName: string; priceExtra: number }> = {};
    if (product.optionGroups) {
      product.optionGroups.forEach(og => {
        if (og.required && og.options.length > 0) {
          defaultOpts[og.id] = {
            optionId: og.options[0].id,
            optionName: og.options[0].name,
            priceExtra: og.options[0].priceExtra
          };
        }
      });
    }
    setSelectedOptions(defaultOpts);
  };

  const handleToggleClientTag = (tagText: string) => {
    const current = itemNotes.trim();
    const isExtraAvocado = tagText.includes('Aguacate') ? 25 : 0;
    const isExtraBacon = tagText.includes('Tocino') ? 35 : 0;
    const isExtraEgg = tagText.includes('Huevo ($18)') ? 18 : 0;
    const isExtraCheese = tagText.includes('Queso ($20)') ? 20 : 0;
    const isExtraMilk = tagText.includes('Avena') || tagText.includes('Almendra') ? 15 : 0;
    const extraAdd = isExtraAvocado || isExtraBacon || isExtraEgg || isExtraCheese || isExtraMilk;

    if (current.includes(tagText)) {
      setItemNotes(current.replace(tagText, '').replace(/,\s*,/g, ',').replace(/^,\s*/, '').replace(/,\s*$/, '').trim());
      if (extraAdd > 0) setCustomExtraPrice(prev => Math.max(0, prev - extraAdd));
    } else {
      const sep = current.length > 0 ? ', ' : '';
      setItemNotes(`${current}${sep}${tagText}`);
      if (extraAdd > 0) setCustomExtraPrice(prev => prev + extraAdd);
    }
  };

  // Add customized product to cart
  const handleAddToCart = () => {
    if (!customizingProduct) return;

    const optList: SelectedOption[] = Object.entries(selectedOptions).map(([groupId, opt]: [string, { optionId: string; optionName: string; priceExtra: number }]) => {
      const og = customizingProduct.optionGroups?.find(g => g.id === groupId);
      return {
        groupId,
        groupName: og ? og.name : 'Opción',
        optionId: opt.optionId,
        optionName: opt.optionName,
        priceExtra: opt.priceExtra
      };
    });

    const extraTotal = optList.reduce((acc, o) => acc + o.priceExtra, 0);
    const unitPrice = customizingProduct.price + extraTotal + customExtraPrice;

    const newItem: OrderItem = {
      id: `cart-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      productId: customizingProduct.id,
      productName: customizingProduct.name,
      unitPrice,
      quantity: itemQuantity,
      selectedOptions: optList,
      notes: itemNotes.trim() || undefined,
      station: customizingProduct.station,
      area_destino: customizingProduct.area_destino || (customizingProduct.station === 'kitchen' ? 'cocina' : 'barra')
    };

    setCartItems(prev => [...prev, newItem]);
    setCustomizingProduct(null);
  };

  const cartSubtotal = cartItems.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
  const calculatedTip = Number(((cartSubtotal * tipPercentage) / 100).toFixed(2));
  const finalCartTotal = cartSubtotal + calculatedTip;

  // Handle Checkout
  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    const order = onCreateOrder(
      selectedTable,
      cartItems,
      paymentMethod,
      customerName.trim() || 'Comensal QR',
      tipPercentage,
      calculatedTip,
      splitBillData || undefined
    );

    setCartItems([]);
    setIsCartOpen(false);
    setViewMode('buzzer');
    setSplitBillData(null);
    setShowReceiptModal(order);
    SoundService.playTurneroChime();
  };

  const handleSplitBillCompleted = (splitPayload: SplitBillData) => {
    setSplitBillData(splitPayload);
    setIsSplitModalOpen(false);

    const order = onCreateOrder(
      selectedTable,
      cartItems,
      paymentMethod,
      customerName.trim() || 'Cuenta Dividida QR',
      tipPercentage,
      calculatedTip,
      splitPayload
    );

    setCartItems([]);
    setIsCartOpen(false);
    setViewMode('buzzer');
    setShowReceiptModal(order);
    SoundService.playTurneroChime();
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#FAF8F5] text-[#403F3F] pb-16">
      
      {/* Top Banner / Table Selector */}
      <div className="bg-[#FAF8F5] border-b border-stone-200 py-3 px-4 shadow-2xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#1400B9]/10 text-[#1400B9] rounded-xl">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#403F3F]/70 uppercase tracking-wider">Orden QR en Mesa</p>
              <div className="flex items-center gap-2">
                <select
                  value={selectedTable}
                  onChange={(e) => setSelectedTable(e.target.value)}
                  className="bg-white border border-stone-300 font-bold text-[#403F3F] text-sm rounded-lg px-2.5 py-1 focus:ring-2 focus:ring-[#1400B9] focus:outline-none"
                >
                  <option value="Mesa 1">Mesa 1 (Patio Sol)</option>
                  <option value="Mesa 2">Mesa 2 (Patio Sol)</option>
                  <option value="Mesa 3">Mesa 3 (Sombra Ratán)</option>
                  <option value="Mesa 4">Mesa 4 (Sombra Ratán)</option>
                  <option value="Mesa 5">Mesa 5 (Pergola)</option>
                  <option value="Mesa 6">Mesa 6 (Pergola)</option>
                  <option value="Mesa 7">Mesa 7</option>
                  <option value="Para Llevar">Takeaway / Para Llevar</option>
                </select>
                <span className="text-xs text-[#1400B9] font-medium hidden sm:inline-block">
                  ✓ Sin descarga de App
                </span>
              </div>
            </div>
          </div>

          {/* Switcher between Menu and Virtual Buzzer Screen */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('menu')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                viewMode === 'menu'
                  ? 'bg-[#1400B9] text-white shadow-xs'
                  : 'bg-stone-200/80 text-[#403F3F] hover:bg-stone-300'
              }`}
            >
              Menú Digital
            </button>
            <button
              onClick={() => setViewMode('buzzer')}
              className={`relative px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                viewMode === 'buzzer'
                  ? 'bg-[#1400B9] text-white shadow-xs'
                  : 'bg-[#1400B9]/10 text-[#1400B9] hover:bg-[#1400B9]/20'
              }`}
            >
              <Bell className="w-3.5 h-3.5 animate-pulse" />
              <span>Buzzer Virtual</span>
              {activeOrder?.status === 'ready' && (
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              )}
            </button>

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 bg-[#1400B9] hover:bg-[#0f008c] text-white rounded-xl shadow-md transition ml-1"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartItems.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#403F3F] text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
                  {cartItems.reduce((acc, i) => acc + i.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* MAIN VIEW CONTENT */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">

        {/* VIRTUAL BUZZER VIEW */}
        {viewMode === 'buzzer' && (
          <div className="max-w-xl mx-auto space-y-6">
            
            {/* Active Order Pager Widget */}
            {activeOrder ? (
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-200 text-center relative overflow-hidden">
                
                {/* Decorative background glow */}
                <div className={`absolute -top-24 -left-24 w-48 h-48 rounded-full blur-3xl opacity-30 ${
                  activeOrder.status === 'ready' ? 'bg-emerald-500' : 'bg-amber-500'
                }`}></div>

                {/* Header Ticket */}
                <div className="inline-flex items-center gap-2 bg-[#FAF8F5] border border-stone-200 px-4 py-1.5 rounded-full text-xs font-bold text-[#403F3F] mb-4">
                  <Sparkles className="w-4 h-4 text-[#1400B9]" />
                  <span>SESIÓN DE CONSUMIDOR ACTIVA</span>
                </div>

                <p className="text-xs font-semibold text-[#403F3F]/70 uppercase tracking-widest">NÚMERO DE LOCALIZADOR DIGITAL</p>
                <h2 className="text-5xl font-black text-[#403F3F] tracking-tight my-2">
                  #{activeOrder.orderNumber}
                </h2>
                <p className="text-sm font-bold text-[#1400B9] bg-[#1400B9]/10 inline-block px-3 py-0.5 rounded-lg">
                  {activeOrder.tableNumber} • {activeOrder.customerName || 'Comensal'}
                </p>

                {/* Buzzer Pager Circular Visual Indicator */}
                <div className="my-8 flex justify-center">
                  <div className={`relative w-44 h-44 rounded-full flex flex-col items-center justify-center shadow-2xl transition-all duration-500 ${
                    activeOrder.status === 'ready'
                      ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white ring-8 ring-emerald-200 animate-pulse'
                      : 'bg-stone-900 text-white ring-8 ring-amber-100'
                  }`}>
                    <Bell className={`w-12 h-12 mb-2 ${
                      activeOrder.status === 'ready' ? 'animate-bounce text-white' : 'text-amber-400'
                    }`} />
                    
                    <span className="text-xs font-bold tracking-wider uppercase">
                      {activeOrder.status === 'ready' ? '¡LISTO EN BARRA!' : 'EN PREPARACIÓN'}
                    </span>
                    
                    <span className="text-[10px] text-stone-300 mt-1 font-mono">
                      {activeOrder.status === 'ready' ? 'PULSA PARA CONFIRMAR' : 'TIEMPO EST: 5-8 MIN'}
                    </span>
                  </div>
                </div>

                {/* Progress Steps */}
                <div className="grid grid-cols-3 gap-2 py-4 border-t border-b border-stone-100 text-left my-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>1. Recibido</span>
                    </div>
                    <p className="text-[10px] text-stone-500">Orden confirmada en caja/web</p>
                  </div>

                  <div className="space-y-1">
                    <div className={`flex items-center gap-1.5 text-xs font-bold ${
                      activeOrder.status !== 'pending' ? 'text-amber-600' : 'text-stone-400'
                    }`}>
                      <Clock className="w-4 h-4" />
                      <span>2. Cocina / Barra</span>
                    </div>
                    <p className="text-[10px] text-stone-500">KDS procesando platillos</p>
                  </div>

                  <div className="space-y-1">
                    <div className={`flex items-center gap-1.5 text-xs font-bold ${
                      activeOrder.status === 'ready' ? 'text-emerald-600 animate-bounce' : 'text-stone-400'
                    }`}>
                      <Bell className="w-4 h-4" />
                      <span>3. ¡Listo!</span>
                    </div>
                    <p className="text-[10px] text-stone-500">Retira en mostrador</p>
                  </div>
                </div>

                {/* Action Buttons: Alarm, View Receipt, Back to Menu */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowReceiptModal(activeOrder)}
                    className="w-full sm:w-auto px-4 py-2.5 bg-[#1400B9] hover:bg-[#0f008c] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Ver Ticket / Mandar a Celular</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => SoundService.playBuzzerAlert()}
                    className="w-full sm:w-auto px-4 py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4 text-amber-400" />
                    <span>Probar Alarma</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setViewMode('menu')}
                    className="w-full sm:w-auto px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    <span>Volver al Menú</span>
                  </button>
                </div>

                {/* Literary Quote by Dolores Castro */}
                <div className="mt-6 p-4 bg-[#FAF7F2] rounded-2xl border border-stone-200 text-stone-700 italic text-xs leading-relaxed">
                  <p>"En el agua de la memoria, cada sabor despierta el alba."</p>
                  <p className="text-[10px] font-bold text-stone-500 mt-1 not-italic">
                    — Dolores Castro Varela (Insigne poetisa de Aguascalientes)
                  </p>
                </div>

                {/* Self-service station reminder */}
                <div className="mt-4 p-3 bg-amber-50 rounded-xl border border-amber-200/80 text-left flex items-start gap-2 text-xs text-amber-900">
                  <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Módulo Bus Station (Autoservicio):</span>
                    <p className="text-[11px] text-amber-800">
                      En el patio central puedes tomar libremente cubiertos, servilletas, aderezos de la casa y jarras de agua infusionada de cortesía.
                    </p>
                  </div>
                </div>

              </div>
            ) : (
              /* Empty state if no active order */
              <div className="bg-white rounded-3xl p-8 text-center border border-stone-200 space-y-4 shadow-sm">
                <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto text-stone-400">
                  <Bell className="w-8 h-8" />
                </div>
                <h3 className="font-serif font-bold text-stone-800 text-lg">No tienes órdenes activas en este dispositivo</h3>
                <p className="text-xs text-stone-500 max-w-sm mx-auto">
                  Selecciona tus alimentos en el menú digital para generar tu localizador virtual sin esperas ni meseros.
                </p>
                <button
                  onClick={() => setViewMode('menu')}
                  className="px-6 py-3 bg-[#C85A32] text-white text-xs font-bold rounded-xl shadow-md hover:bg-[#b34f2a] transition"
                >
                  Explorar Menú de Brunch
                </button>
              </div>
            )}

            {/* Recent Orders List Selector */}
            {recentOrders.length > 0 && (
              <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-2xs space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">Historial de Órdenes Recientes</h4>
                <div className="space-y-2">
                  {recentOrders.map(ord => (
                    <div
                      key={ord.id}
                      className={`p-3 rounded-xl border flex items-center justify-between transition ${
                        activeOrder?.id === ord.id
                          ? 'border-[#1400B9] bg-[#1400B9]/5'
                          : 'border-stone-200 hover:bg-stone-50'
                      }`}
                    >
                      <div
                        onClick={() => onSelectActiveOrder(ord.id)}
                        className="cursor-pointer flex-1"
                      >
                        <span className="font-bold text-stone-900 text-sm">Turno #{ord.orderNumber}</span>
                        <span className="text-xs text-stone-500 ml-2">({ord.tableNumber})</span>
                        <p className="text-xs text-stone-600">{ord.items.map(i => `${i.quantity}x ${i.productName}`).join(', ')}</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className="text-xs font-bold text-stone-900">${ord.total.toFixed(2)} MXN</span>
                          <span className={`block text-[10px] font-bold uppercase ${
                            ord.status === 'ready' ? 'text-emerald-600' : 'text-amber-600'
                          }`}>
                            {ord.status === 'ready' ? '¡Listo!' : ord.status}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowReceiptModal(ord);
                          }}
                          className="p-2 bg-stone-100 hover:bg-[#1400B9] text-stone-600 hover:text-white rounded-lg transition"
                          title="Ver Ticket Digital"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

        {/* MENU VIEW */}
        {viewMode === 'menu' && (
          <div className="space-y-6">
            
            {/* Hero / Concept Header */}
            <div className="bg-[#403F3F] text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
              <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-15 bg-[radial-gradient(#FAF8F5_1px,transparent_1px)] [background-size:12px_12px]"></div>
              <div className="relative z-10 max-w-2xl space-y-2">
                <div className="flex items-center gap-2">
                  <span className="inline-block bg-[#1400B9] text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
                    EXPERIENCIA BOHO CHIC • FAST-CASUAL
                  </span>
                </div>
                <div className="pt-1">
                  <DominicaLogo variant="horizontal" size="lg" textColor="#FFFFFF" emblemColor="#1400B9" />
                </div>
                <p className="text-stone-200 text-xs sm:text-sm leading-relaxed pt-1">
                  Ordena directamente desde tu mesa. Sin meseros, sin demoras y con la máxima frescura de insumos orgánicos y homenaje a mujeres ilustres de México.
                </p>
              </div>
            </div>

            {/* Active Order Quick Strip if order exists */}
            {activeOrder && activeOrder.status !== 'completed' && (
              <div
                onClick={() => setViewMode('buzzer')}
                className="bg-[#1400B9] text-white rounded-2xl p-4 shadow-lg flex items-center justify-between cursor-pointer hover:bg-[#0f008c] transition transform hover:-translate-y-0.5"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-bold">
                    <Bell className="w-5 h-5 animate-bounce" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide opacity-90">Tu Orden Turno #{activeOrder.orderNumber} está en curso</p>
                    <p className="text-sm font-extrabold">
                      {activeOrder.status === 'ready' ? '¡LISTO PARA RECOGER EN BARRA!' : 'En preparación en cocina (5-8 min)'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 font-bold text-xs bg-white text-[#1400B9] px-3 py-1.5 rounded-xl shadow-xs">
                  <span>Ver Buzzer</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            )}

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition shadow-2xs ${
                  selectedCategory === 'all'
                    ? 'bg-[#1400B9] text-white'
                    : 'bg-white text-[#403F3F] hover:bg-stone-100 border border-stone-200'
                }`}
              >
                Todos los Platillos
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition shadow-2xs ${
                    selectedCategory === cat.id
                      ? 'bg-[#1400B9] text-white'
                      : 'bg-white text-[#403F3F] hover:bg-stone-100 border border-stone-200'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map(product => (
                <div
                  key={product.id}
                  className="bg-white rounded-3xl overflow-hidden border border-stone-200/80 shadow-xs hover:shadow-md transition flex flex-col justify-between group"
                >
                  <div>
                    {/* Image */}
                    <div className="relative h-48 w-full overflow-hidden bg-stone-100">
                      {product.imageUrl && (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                          referrerPolicy="no-referrer"
                        />
                      )}
                      {product.engineeringCategory && (
                        <span className="absolute top-3 left-3 bg-stone-900/80 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                          {product.engineeringCategory}
                        </span>
                      )}
                      <span className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-xs text-stone-900 text-xs font-extrabold px-3 py-1 rounded-full shadow-sm">
                        ${product.price.toFixed(2)} MXN
                      </span>
                    </div>

                    {/* Content */}
                    <div className="p-5 space-y-2">
                      <h3 className="font-serif font-bold text-stone-900 text-lg leading-snug">
                        {product.name}
                      </h3>
                      <p className="text-xs text-stone-600 line-clamp-3 leading-relaxed">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  {/* Action */}
                  <div className="p-5 pt-0">
                    <button
                      onClick={() => handleOpenCustomizer(product)}
                      className="w-full py-2.5 px-4 bg-[#FAF8F5] hover:bg-[#1400B9] text-[#403F3F] hover:text-white border border-stone-300 hover:border-[#1400B9] rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition shadow-2xs"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Personalizar y Agregar</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

      </div>

      {/* CUSTOMIZATION MODAL */}
      {customizingProduct && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setCustomizingProduct(null);
          }}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="relative h-44 bg-stone-100 shrink-0">
              {customizingProduct.imageUrl && (
                <img
                  src={customizingProduct.imageUrl}
                  alt={customizingProduct.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-5 pointer-events-none">
                <div>
                  <h3 className="font-serif font-bold text-white text-xl leading-tight">
                    {customizingProduct.name}
                  </h3>
                  <p className="text-xs text-stone-200">${customizingProduct.price.toFixed(2)} MXN</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Cerrar personalización"
                onClick={() => setCustomizingProduct(null)}
                className="absolute top-3 right-3 z-20 p-2 bg-black/60 text-white hover:bg-black rounded-full transition cursor-pointer shadow-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body / Option Groups */}
            <div className="p-6 overflow-y-auto space-y-5">
              
              {customizingProduct.optionGroups && customizingProduct.optionGroups.map(og => (
                <div key={og.id} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#403F3F] text-sm">{og.name}</span>
                    {og.required && (
                      <span className="text-[10px] font-bold text-[#1400B9] bg-[#1400B9]/10 px-2 py-0.5 rounded">Requerido</span>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    {og.options.map(opt => {
                      const isSelected = selectedOptions[og.id]?.optionId === opt.id;
                      return (
                        <div
                          key={opt.id}
                          onClick={() => {
                            setSelectedOptions(prev => ({
                              ...prev,
                              [og.id]: { optionId: opt.id, optionName: opt.name, priceExtra: opt.priceExtra }
                            }));
                          }}
                          className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                            isSelected
                              ? 'border-[#1400B9] bg-[#1400B9]/5 text-[#403F3F] font-bold'
                              : 'border-stone-200 text-[#403F3F] hover:bg-stone-50'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                              isSelected ? 'border-[#1400B9] bg-[#1400B9] text-white' : 'border-stone-300'
                            }`}>
                              {isSelected && <Check className="w-3 h-3" />}
                            </div>
                            <span className="text-xs">{opt.name}</span>
                          </div>
                          {opt.priceExtra > 0 && (
                            <span className="text-xs text-stone-500 font-semibold">+${opt.priceExtra.toFixed(2)}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Quick Tags for Custom Request / Quitar ingredientes / Extras */}
              <div className="space-y-2 pt-2 border-t border-stone-200">
                <span className="text-xs font-bold text-stone-800 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-[#1400B9]" />
                  <span>Personalización Rápida & Modificaciones</span>
                </span>
                <div className="space-y-2">
                  {CLIENT_QUICK_TAGS.map((group, gIdx) => (
                    <div key={gIdx} className="space-y-1">
                      <span className="text-[10px] font-bold text-stone-500 uppercase">{group.category}</span>
                      <div className="flex flex-wrap gap-1.5">
                        {group.tags.map((tag) => {
                          const isApplied = itemNotes.includes(tag);
                          return (
                            <button
                              type="button"
                              key={tag}
                              onClick={() => handleToggleClientTag(tag)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
                                isApplied
                                  ? 'bg-[#1400B9] text-white border-[#1400B9] shadow-2xs font-bold'
                                  : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                              }`}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Special Instructions Notes */}
              <div className="space-y-1.5 pt-2">
                <label className="font-bold text-[#403F3F] text-xs">Instrucciones Especiales para Cocina / Barra</label>
                <textarea
                  value={itemNotes}
                  onChange={(e) => setItemNotes(e.target.value)}
                  placeholder="Ej. Salsa tibia aparte, pan bien dorado, sin cebolla..."
                  rows={2}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-xs text-[#403F3F] focus:ring-2 focus:ring-[#1400B9] focus:outline-none"
                />
              </div>

              {/* Quantity */}
              <div className="flex items-center justify-between pt-2">
                <div>
                  <span className="font-bold text-[#403F3F] text-xs block">Cantidad</span>
                  {customExtraPrice > 0 && (
                    <span className="text-[10px] text-[#1400B9] font-semibold">+${customExtraPrice.toFixed(2)} en extras</span>
                  )}
                </div>
                <div className="flex items-center gap-3 bg-stone-100 rounded-xl p-1">
                  <button
                    onClick={() => setItemQuantity(Math.max(1, itemQuantity - 1))}
                    className="w-8 h-8 rounded-lg bg-white text-[#403F3F] font-bold shadow-xs hover:bg-stone-200 flex items-center justify-center"
                  >
                    -
                  </button>
                  <span className="font-bold text-[#403F3F] text-sm px-2">{itemQuantity}</span>
                  <button
                    onClick={() => setItemQuantity(itemQuantity + 1)}
                    className="w-8 h-8 rounded-lg bg-white text-[#403F3F] font-bold shadow-xs hover:bg-stone-200 flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-[#FAF8F5] border-t border-stone-200 flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] text-stone-500 block uppercase font-bold">Subtotal Platillo</span>
                <span className="font-serif font-black text-lg text-[#1400B9]">
                  ${((customizingProduct.price + customExtraPrice + Object.values(selectedOptions).reduce((acc: number, o: { priceExtra?: number }) => acc + (o.priceExtra || 0), 0)) * itemQuantity).toFixed(2)} MXN
                </span>
              </div>

              <button
                onClick={handleAddToCart}
                className="py-3 px-5 bg-[#1400B9] hover:bg-[#0f008c] text-white rounded-xl font-bold text-xs shadow-md transition flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Agregar a la Orden</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* CART SLIDE-OVER */}
      {isCartOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsCartOpen(false);
          }}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end"
        >
          <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl">
            
            {/* Cart Header */}
            <div className="bg-[#FAF8F5] p-4 border-b border-stone-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#1400B9]" />
                <span className="font-serif font-bold text-[#403F3F] text-base">Tu Comanda ({selectedTable})</span>
              </div>
              <button
                type="button"
                aria-label="Cerrar comanda"
                onClick={() => setIsCartOpen(false)}
                className="p-1 text-stone-500 hover:text-stone-800 rounded-lg hover:bg-stone-200 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {cartItems.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto" />
                  <p className="text-stone-500 text-xs font-medium">Tu comanda está vacía.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cartItems.map((item, idx) => (
                    <div key={item.id} className="p-3 bg-stone-50 rounded-2xl border border-stone-200 space-y-1">
                      <div className="flex justify-between font-bold text-xs text-stone-900">
                        <span>{item.quantity}x {item.productName}</span>
                        <span>${(item.unitPrice * item.quantity).toFixed(2)}</span>
                      </div>
                      {item.selectedOptions && item.selectedOptions.length > 0 && (
                        <p className="text-[10px] text-stone-500">
                          {item.selectedOptions.map(o => o.optionName).join(', ')}
                        </p>
                      )}
                      {item.notes && (
                        <p className="text-[10px] text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md font-semibold">
                          📝 {item.notes}
                        </p>
                      )}
                      <div className="text-right">
                        <button
                          onClick={() => setCartItems(cartItems.filter((_, i) => i !== idx))}
                          className="text-[10px] text-red-600 font-bold hover:underline"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {cartItems.length > 0 && (
                <form onSubmit={handleCheckout} className="pt-4 border-t border-stone-200 space-y-4">
                  <div>
                    <label className="text-xs font-bold text-[#403F3F] block mb-1">Nombre para la Llamada</label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ej. Dennise / Sofía"
                      className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2 text-xs text-[#403F3F] focus:ring-2 focus:ring-[#1400B9] focus:outline-none"
                    />
                  </div>

                  {/* Tip Selection */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold text-[#403F3F] flex items-center gap-1">
                        <Percent className="w-3.5 h-3.5 text-[#1400B9]" />
                        <span>Propina para el Staff</span>
                      </label>
                      <span className="text-xs font-bold text-[#1400B9]">+${calculatedTip.toFixed(2)} MXN</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[0, 10, 15, 20].map((pct) => (
                        <button
                          type="button"
                          key={pct}
                          onClick={() => setTipPercentage(pct)}
                          className={`py-1.5 rounded-xl text-xs font-bold border transition ${
                            tipPercentage === pct
                              ? 'bg-[#1400B9] text-white border-[#1400B9]'
                              : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                          }`}
                        >
                          {pct === 0 ? '0%' : `${pct}%`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Payment Method Selector */}
                  <div>
                    <label className="text-xs font-bold text-[#403F3F] block mb-1">Método de Pago</label>
                    <div className="space-y-1.5">
                      {[
                        { id: 'digital_card', label: 'Tarjeta de Débito/Crédito (En Línea)', icon: CreditCard },
                        { id: 'spei', label: 'Transferencia SPEI / CoDi QR', icon: QrIcon },
                        { id: 'cash', label: 'Pagar en Caja (Efectivo / Terminal POS)', icon: Info }
                      ].map(method => {
                        const Icon = method.icon;
                        return (
                          <div
                            key={method.id}
                            onClick={() => setPaymentMethod(method.id as PaymentMethod)}
                            className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                              paymentMethod === method.id
                                ? 'border-[#1400B9] bg-[#1400B9]/5 text-[#403F3F] font-bold ring-1 ring-[#1400B9]'
                                : 'border-stone-200 text-[#403F3F] hover:bg-stone-50'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <Icon className="w-4 h-4 text-[#1400B9]" />
                              <span className="text-xs">{method.label}</span>
                            </div>
                            {paymentMethod === method.id && <Check className="w-3.5 h-3.5 text-[#1400B9]" />}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* SPEI CLABE copy widget */}
                  {paymentMethod === 'spei' && (
                    <div className="bg-blue-50 p-3 rounded-2xl border border-blue-200 text-xs space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-[#1400B9]">Transferencia SPEI Inmediata</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText('012180015893247891');
                            setCopiedClabe(true);
                            setTimeout(() => setCopiedClabe(false), 2000);
                          }}
                          className="text-[10px] font-bold text-[#1400B9] bg-white px-2 py-0.5 rounded border border-blue-300 flex items-center gap-1"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{copiedClabe ? 'Copiada!' : 'Copiar CLABE'}</span>
                        </button>
                      </div>
                      <p className="font-mono text-[11px] text-stone-800 font-bold">CLABE: 012 180 0158932478 9</p>
                      <p className="text-[10px] text-stone-500">Banco: BBVA Bancomer | Beneficiario: Dominica Brunch Club</p>
                    </div>
                  )}

                  {/* Cost Summary */}
                  <div className="p-3 bg-[#FAF8F5] rounded-xl border border-stone-200 space-y-1 text-xs">
                    <div className="flex justify-between text-stone-600">
                      <span>Subtotal Platillos:</span>
                      <span className="font-mono font-bold">${cartSubtotal.toFixed(2)} MXN</span>
                    </div>
                    {calculatedTip > 0 && (
                      <div className="flex justify-between text-stone-600">
                        <span>Propina ({tipPercentage}%):</span>
                        <span className="font-mono font-bold text-[#1400B9]">+${calculatedTip.toFixed(2)} MXN</span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold text-sm text-[#403F3F] pt-1 border-t border-stone-200">
                      <span>Total Final:</span>
                      <span className="font-serif font-black text-lg text-[#1400B9]">${finalCartTotal.toFixed(2)} MXN</span>
                    </div>
                  </div>

                  {/* Action Buttons: Split Bill or Complete */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setIsSplitModalOpen(true)}
                      className="py-3 px-2 bg-stone-100 hover:bg-stone-200 text-[#1400B9] border border-stone-300 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition"
                    >
                      <Divide className="w-4 h-4" />
                      <span>Dividir Cuenta</span>
                    </button>

                    <button
                      type="submit"
                      className="py-3 px-2 bg-[#1400B9] hover:bg-[#0f008c] text-white rounded-xl font-bold text-xs shadow-md transition flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Confirmar y Pagar</span>
                    </button>
                  </div>
                </form>
              )}
            </div>

          </div>
        </div>
      )}

      {/* SPLIT BILL MODAL FOR CLIENT */}
      {isSplitModalOpen && (
        <SplitBillModal
          order={{
            items: cartItems,
            subtotal: cartSubtotal,
            tableNumber: selectedTable,
            customerName
          }}
          onClose={() => setIsSplitModalOpen(false)}
          onConfirmSplitPayment={handleSplitBillCompleted}
        />
      )}

      {/* THERMAL RECEIPT / SEND TO PHONE MODAL FOR CLIENT */}
      {showReceiptModal && (
        <ThermalReceipt
          order={showReceiptModal}
          onClose={() => setShowReceiptModal(null)}
        />
      )}

    </div>
  );
};
