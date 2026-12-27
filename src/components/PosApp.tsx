import React, { useState, useEffect, useMemo } from 'react';
import { Product, Order, OrderItem, PaymentMethod, SelectedOption, OptionGroup, SplitBillData, Plataforma } from '../types';
import { PlataformasModal, nombrePlataforma } from './PlataformasModal';
import { COMBO_SANDWICH_ID, expandirComboSandwich } from '../utils/comboSandwich';
import {
  Alcance,
  CodigoDescuento,
  Promocion,
  PromosData,
  aplicarPromociones,
  codigoVigente,
  normalizarCodigo,
  promoVigente
} from '../utils/promociones';
import {
  CreditCard,
  Plus,
  Trash2,
  CheckCircle,
  ShoppingBag,
  DollarSign,
  UserCheck,
  Search,
  SlidersHorizontal,
  X,
  Check,
  Edit3,
  Utensils,
  PlusCircle,
  RotateCcw,
  Divide,
  Copy,
  Calculator,
  Percent
} from 'lucide-react';
import { ThermalReceipt } from './ThermalReceipt';
import { SplitBillModal } from './SplitBillModal';

interface PosAppProps {
  products: Product[];
  onCreateOrder: (
    tableNumber: string,
    items: OrderItem[],
    paymentMethod: PaymentMethod,
    customerName?: string,
    tipPercentage?: number,
    tipAmount?: number,
    splitBill?: SplitBillData,
    opciones?: { pendiente?: boolean; cuentaId?: string; cuentaNombre?: string; plataforma?: Plataforma }
  ) => Order;
  // Cuentas abiertas: comandas enviadas a cocina que se cobran al final.
  orders?: Order[];
  onCobrarCuenta?: (
    cuentaId: string,
    paymentMethod: PaymentMethod,
    tipPercentage: number,
    tipAmount: number,
    itemsPorRonda?: Record<string, OrderItem[]>
  ) => Order | null;
  onEliminarCuenta?: (cuentaId: string, motivo?: string) => void;
}

interface CuentaAbierta {
  id: string;
  nombre: string;
  mesa: string;
  rondas: Order[];
  subtotal: number;
  desde: string;
}

// Predefined quick modification tags for fast touchscreen operation in POS
const QUICK_MODIFIERS = [
  {
    category: '🚫 Quitar / Sin Ingrediente',
    tags: [
      { label: 'Sin cebolla', text: 'Sin cebolla' },
      { label: 'Sin crema', text: 'Sin crema' },
      { label: 'Sin queso', text: 'Sin queso' },
      { label: 'Sin picante', text: 'Sin picante' },
      { label: 'Sin cilantro', text: 'Sin cilantro' },
      { label: 'Sin mayonesa', text: 'Sin mayonesa' },
      { label: 'Sin aderezo', text: 'Sin aderezo' }
    ]
  },
  {
    category: '👨‍🍳 Término & Preparación',
    tags: [
      { label: 'Salsa aparte', text: 'Salsa aparte' },
      { label: 'Salsa extra caliente', text: 'Salsa bien caliente' },
      { label: 'Huevo estrellado tierno', text: 'Huevo estrellado con yema tierna' },
      { label: 'Huevo bien cocido', text: 'Huevo bien cocido' },
      { label: 'Huevo revuelto', text: 'Huevo revuelto' },
      { label: 'Pan bien dorado', text: 'Pan extra dorado/crujiente' },
      { label: 'Poco condimento', text: 'Bajo en sal y condimentos' }
    ]
  },
  {
    category: '🥑 Extras con Costo Adicional',
    tags: [
      { label: '+ Extra Aguacate (+$25)', text: 'Extra Aguacate Hass', price: 25 },
      { label: '+ Extra Queso (+$20)', text: 'Extra Queso Artesanal', price: 20 },
      { label: '+ Extra Tocino (+$35)', text: 'Extra Tocino Crujiente', price: 35 },
      { label: '+ Extra Huevo (+$18)', text: 'Extra 1 Huevo Orgánico', price: 18 },
      { label: '+ Extra Salsa (+$15)', text: 'Extra Porción de Salsa', price: 15 },
      { label: '+ Extra Proteína (+$40)', text: 'Extra Proteína', price: 40 }
    ]
  },
  {
    category: '☕ Bebidas & Personalización Bar',
    tags: [
      { label: 'Leche Deslactosada', text: 'Con leche deslactosada' },
      { label: 'Leche de Avena (+$15)', text: 'Con leche de avena', price: 15 },
      { label: 'Leche de Almendra (+$15)', text: 'Con leche de almendra', price: 15 },
      { label: 'Descafeinado', text: 'Café descafeinado' },
      { label: 'Poco Hielo', text: 'Con poco hielo' },
      { label: 'Sin Endulzante', text: 'Sin endulzante ni azúcar' }
    ]
  },
  {
    category: '📦 Empaque & Servicio',
    tags: [
      { label: 'Empaque Para Llevar', text: 'Empaque hermético para llevar' },
      { label: 'Cubiertos Biodegradables', text: 'Incluir juego de cubiertos' },
      { label: 'Servir Primero', text: 'Prioridad: Servir primero a la mesa' }
    ]
  }
];

export const PosApp: React.FC<PosAppProps> = ({ products, onCreateOrder, orders = [], onCobrarCuenta, onEliminarCuenta }) => {
  const [cartItems, setCartItems] = useState<OrderItem[]>([]);
  // Promociones automáticas y código de descuento (se configuran en la pestaña Promociones).
  const [promosData, setPromosData] = useState<PromosData>({ promos: [], codigos: [] });
  // Combos vigentes hoy: botón rápido en la comanda.
  const combosHoy = promosData.promos.filter((p) => p.tipo === 'combo' && p.acompanante && promoVigente(p, new Date()));
  const [comboAbierto, setComboAbierto] = useState<Promocion | null>(null);
  const [comboPrincipal, setComboPrincipal] = useState<string | null>(null);
  const [comboAcomp, setComboAcomp] = useState<string | null>(null);
  const productosDe = (a: Alcance) =>
    products.filter(
      (p) => p.isActive !== false && (a.productos.includes(p.id) || a.categorias.includes(p.categoryId))
    );
  const [codigoTxt, setCodigoTxt] = useState('');
  const [codigoAplicado, setCodigoAplicado] = useState<CodigoDescuento | null>(null);
  const [codigoError, setCodigoError] = useState<string | null>(null);

  useEffect(() => {
    let stop = false;
    const cargar = () =>
      fetch('/api/pos/promos', { credentials: 'same-origin', cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: PromosData | null) => {
          if (!stop && d && Array.isArray(d.promos) && Array.isArray(d.codigos)) setPromosData(d);
        })
        .catch(() => {});
    cargar();
    const t = setInterval(cargar, 60000);
    return () => {
      stop = true;
      clearInterval(t);
    };
  }, []);

  const aplicarCodigo = () => {
    const code = normalizarCodigo(codigoTxt);
    if (!code) return;
    const c = promosData.codigos.find((x) => x.codigo === code);
    if (!c) {
      setCodigoError('Ese código no existe.');
      return;
    }
    if (!codigoVigente(c, new Date())) {
      setCodigoError('Ese código está pausado o vencido.');
      return;
    }
    setCodigoAplicado(c);
    setCodigoError(null);
    setCodigoTxt('');
  };
  // 2x1 combinado: líneas elegidas para la promo (se cobra la más cara de cada par).
  const [promoOpen, setPromoOpen] = useState(false);
  // Ajuste manual: sumar o restar un monto a la cuenta con un concepto.
  const [ajusteOpen, setAjusteOpen] = useState(false);
  const [ajusteTipo, setAjusteTipo] = useState<'sumar' | 'restar'>('restar');
  const [ajusteMonto, setAjusteMonto] = useState('');
  const [ajusteConcepto, setAjusteConcepto] = useState('');
  const [ajusteError, setAjusteError] = useState<string | null>(null);

  const abrirAjuste = () => {
    setAjusteTipo('restar');
    setAjusteMonto('');
    setAjusteConcepto('');
    setAjusteError(null);
    setAjusteOpen(true);
  };

  const agregarAjuste = () => {
    const monto = Math.round(parseFloat(ajusteMonto.replace(/[^0-9.]/g, '')) * 100) / 100;
    if (!Number.isFinite(monto) || monto <= 0) {
      setAjusteError('Escribe un monto mayor a 0.');
      return;
    }
    if (!ajusteConcepto.trim()) {
      setAjusteError('Escribe el concepto (por qué se suma o se resta).');
      return;
    }
    setCartItems((prev) => [
      ...prev,
      {
        id: `ajuste-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        productId: 'ajuste-caja',
        productName: `${ajusteTipo === 'sumar' ? 'Cargo' : 'Descuento'}: ${ajusteConcepto.trim()}`,
        unitPrice: ajusteTipo === 'sumar' ? monto : -monto,
        quantity: 1,
        selectedOptions: [],
        station: 'kitchen',
        ajuste: true,
        notes: ''
      }
    ]);
    setAjusteOpen(false);
  };
  const [promoIds, setPromoIds] = useState<string[]>([]);
  const [tableNumber, setTableNumber] = useState<string>('Mostrador / Caja');
  const [plataformaAbierta, setPlataformaAbierta] = useState(false);
  const enviarPlataforma = (plataforma: Plataforma, nombre: string, items: OrderItem[]) => {
    const order = onCreateOrder(`🛵 ${nombrePlataforma(plataforma)}`, items, 'plataforma', nombre, 0, 0, undefined, {
      plataforma
    });
    setPlataformaAbierta(false);
    setCompletedOrderForReceipt(order);
  };
  const [customerName, setCustomerName] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [completedOrderForReceipt, setCompletedOrderForReceipt] = useState<Order | null>(null);

  // ---- Cuentas abiertas ----
  const [cuentaActiva, setCuentaActiva] = useState<{ id: string; nombre: string } | null>(null);
  const [cuentaMsg, setCuentaMsg] = useState<string | null>(null);
  const [cobrandoCuentaId, setCobrandoCuentaId] = useState<string | null>(null);
  const [cuentaTipPct, setCuentaTipPct] = useState(0);
  const [cuentaPago, setCuentaPago] = useState<PaymentMethod>('cash');
  const [cuentaCodigoTxt, setCuentaCodigoTxt] = useState('');
  const [cuentaCodigo, setCuentaCodigo] = useState<CodigoDescuento | null>(null);
  const [cuentaCodigoError, setCuentaCodigoError] = useState<string | null>(null);
  const [eliminandoCuentaId, setEliminandoCuentaId] = useState<string | null>(null);
  const [cuentaEfectivo, setCuentaEfectivo] = useState<number | null>(null);
  const [motivoEliminar, setMotivoEliminar] = useState('');

  const cuentasAbiertas = useMemo(() => {
    const m = new Map<string, CuentaAbierta>();
    orders
      .filter((o) => o.cuentaId && o.paymentStatus === 'pending' && o.status !== 'cancelled')
      .forEach((o) => {
        const c = m.get(o.cuentaId!) ?? {
          id: o.cuentaId!,
          nombre: o.cuentaNombre || o.customerName || 'Cuenta',
          mesa: o.tableNumber,
          rondas: [],
          subtotal: 0,
          desde: o.createdAt
        };
        c.rondas.push(o);
        c.subtotal += o.subtotal;
        if (o.createdAt < c.desde) c.desde = o.createdAt;
        m.set(c.id, c);
      });
    return [...m.values()].sort((a, b) => a.desde.localeCompare(b.desde));
  }, [orders]);

  const cuentaCobrando = cuentasAbiertas.find((c) => c.id === cobrandoCuentaId) ?? null;
  // Código de descuento aplicado al cobrar la cuenta (a lo que no tiene ya promoción).
  const cuentaConCodigo = useMemo(() => {
    if (!cuentaCobrando) return null;
    const porRonda: Record<string, OrderItem[]> = {};
    let descuento = 0;
    cuentaCobrando.rondas.forEach((r) => {
      const res = aplicarPromociones(r.items, products, { promos: [], codigos: [] }, cuentaCodigo);
      porRonda[r.id] = res.items;
      descuento += res.totalDescuento;
    });
    descuento = Math.round(descuento * 100) / 100;
    return { porRonda, descuento, subtotal: Math.round((cuentaCobrando.subtotal - descuento) * 100) / 100 };
  }, [cuentaCobrando, cuentaCodigo, products]);
  const cuentaSubtotal = cuentaConCodigo?.subtotal ?? 0;
  const cuentaTipMonto = cuentaCobrando ? Math.round(cuentaSubtotal * cuentaTipPct) / 100 : 0;

  const aplicarCodigoCuenta = () => {
    const code = normalizarCodigo(cuentaCodigoTxt);
    if (!code) return;
    const c = promosData.codigos.find((x) => x.codigo === code);
    if (!c) {
      setCuentaCodigoError('Ese código no existe.');
      return;
    }
    if (!codigoVigente(c, new Date())) {
      setCuentaCodigoError('Ese código está pausado o vencido.');
      return;
    }
    setCuentaCodigo(c);
    setCuentaCodigoError(null);
    setCuentaCodigoTxt('');
  };

  // Si la cuenta que se estaba usando ya se cobró (en ésta u otra caja), se suelta.
  useEffect(() => {
    if (cuentaActiva && !cuentasAbiertas.some((c) => c.id === cuentaActiva.id)) {
      // Puede ser una cuenta nueva que aún no tiene rondas: solo se suelta si ya tuvo.
      const tuvo = orders.some((o) => o.cuentaId === cuentaActiva.id);
      if (tuvo) setCuentaActiva(null);
    }
  }, [cuentasAbiertas, cuentaActiva, orders]);

  // Tip & Split Bill state
  const [tipPercentage, setTipPercentage] = useState<number>(0);
  const [customTipAmount, setCustomTipAmount] = useState<number | null>(null);
  const [cashTendered, setCashTendered] = useState<number | null>(null);
  const [isSplitModalOpen, setIsSplitModalOpen] = useState<boolean>(false);
  const [splitBillData, setSplitBillData] = useState<SplitBillData | null>(null);
  const [copiedClabe, setCopiedClabe] = useState<boolean>(false);

  // Customization modal state for adding new product with extra descriptions/options
  const [customizingProduct, setCustomizingProduct] = useState<Product | null>(null);
  const [customSelectedOptions, setCustomSelectedOptions] = useState<SelectedOption[]>([]);
  const [customNotes, setCustomNotes] = useState<string>('');
  const [customExtraPrice, setCustomExtraPrice] = useState<number>(0);
  const [customQuantity, setCustomQuantity] = useState<number>(1);

  // In-cart note editor modal state
  const [editingCartItemIdx, setEditingCartItemIdx] = useState<number | null>(null);
  const [editCartNoteText, setEditCartNoteText] = useState<string>('');

  // Close active modals on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (customizingProduct) {
          setCustomizingProduct(null);
        } else if (editingCartItemIdx !== null) {
          setEditingCartItemIdx(null);
        } else if (isSplitModalOpen) {
          setIsSplitModalOpen(false);
        } else if (completedOrderForReceipt) {
          setCompletedOrderForReceipt(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [customizingProduct, editingCartItemIdx, isSplitModalOpen, completedOrderForReceipt]);

  // Extract unique categories from products
  const categories: string[] = Array.from(new Set(products.map((p) => p.categoryId)));

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategoryFilter === 'all' || p.categoryId === selectedCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleCopyClabe = () => {
    navigator.clipboard?.writeText('012180015893247891');
    setCopiedClabe(true);
    setTimeout(() => setCopiedClabe(false), 2500);
  };

  // Open customization modal
  const handleOpenCustomize = (product: Product) => {
    setCustomizingProduct(product);
    // Pre-select required options if present
    const defaultOptions: SelectedOption[] = [];
    if (product.optionGroups) {
      product.optionGroups.forEach((group) => {
        if (group.required && group.options.length > 0) {
          defaultOptions.push({
            groupId: group.id,
            groupName: group.name,
            optionId: group.options[0].id,
            optionName: group.options[0].name,
            priceExtra: group.options[0].priceExtra || 0
          });
        }
      });
    }
    setCustomSelectedOptions(defaultOptions);
    setCustomNotes('');
    setCustomExtraPrice(0);
    setCustomQuantity(1);
  };

  // Instant 1-click quick add (without extra modifications)
  const handleQuickAdd = (product: Product, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    // El combo necesita elegir sandwich: se abre la personalización.
    if (product.id === COMBO_SANDWICH_ID) {
      handleOpenCustomize(product);
      return;
    }
    setCartItems((prev) => {
      const existingIdx = prev.findIndex(
        (i) =>
          i.productId === product.id &&
          i.selectedOptions.length === 0 &&
          !i.notes &&
          i.originalPrice === undefined
      );
      if (existingIdx !== -1) {
        return prev.map((it, i) => (i === existingIdx ? { ...it, quantity: it.quantity + 1 } : it));
      }
      return [
        ...prev,
        {
          id: `pos-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          productId: product.id,
          productName: product.name,
          unitPrice: product.price,
          quantity: 1,
          selectedOptions: [],
          station: product.station,
          area_destino: product.area_destino || (product.station === 'kitchen' ? 'cocina' : 'barra'),
          notes: ''
        }
      ];
    });
  };

  // Toggle quick tag into notes and update extra price if applicable
  const handleToggleTag = (tagText: string, priceExtra?: number) => {
    const currentNotes = customNotes.trim();
    const tagRegex = new RegExp(`(^|,\\s*)${tagText}(\\s*,|$)`, 'i');

    if (tagRegex.test(currentNotes)) {
      // Remove tag
      const cleaned = currentNotes
        .replace(tagRegex, ', ')
        .replace(/^,\s*/, '')
        .replace(/,\s*$/, '')
        .replace(/,\s*,/g, ',')
        .trim();
      setCustomNotes(cleaned);
      if (priceExtra) {
        setCustomExtraPrice((prev) => Math.max(0, prev - priceExtra));
      }
    } else {
      // Add tag
      const separator = currentNotes.length > 0 ? ', ' : '';
      setCustomNotes(`${currentNotes}${separator}${tagText}`);
      if (priceExtra) {
        setCustomExtraPrice((prev) => prev + priceExtra);
      }
    }
  };

  // Check if tag is currently inside customNotes
  const isTagSelected = (tagText: string) => {
    return customNotes.toLowerCase().includes(tagText.toLowerCase());
  };

  // Option selection logic for product optionGroups
  const handleOptionToggle = (group: OptionGroup, option: { id: string; name: string; priceExtra: number }) => {
    setCustomSelectedOptions((prev) => {
      const exists = prev.find((o) => o.groupId === group.id && o.optionId === option.id);
      if (exists) {
        return prev.filter((o) => !(o.groupId === group.id && o.optionId === option.id));
      } else {
        // Respeta el máximo del grupo (por defecto 1). Si ya está lleno,
        // se reemplaza la opción elegida primero.
        const max = Math.max(1, group.maxSelection ?? 1);
        const inGroup = prev.filter((o) => o.groupId === group.id);
        const dropped = inGroup.length >= max ? inGroup[0] : null;
        const withoutGroup = dropped ? prev.filter((o) => o !== dropped) : prev;
        return [
          ...withoutGroup,
          {
            groupId: group.id,
            groupName: group.name,
            optionId: option.id,
            optionName: option.name,
            priceExtra: option.priceExtra
          }
        ];
      }
    });
  };

  // Confirm custom addition to cart
  const handleConfirmCustomAdd = () => {
    if (!customizingProduct) return;

    const combo = expandirComboSandwich(
      customizingProduct,
      customSelectedOptions,
      customQuantity,
      customNotes.trim(),
      customExtraPrice
    );
    if (combo) {
      setCartItems((prev) => [...prev, ...combo]);
      setCustomizingProduct(null);
      return;
    }

    const optionsExtra = customSelectedOptions.reduce((acc, opt) => acc + (opt.priceExtra || 0), 0);
    const finalUnitPrice = customizingProduct.price + optionsExtra + customExtraPrice;

    setCartItems((prev) => [
      ...prev,
      {
        id: `pos-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        productId: customizingProduct.id,
        productName: customizingProduct.name,
        unitPrice: finalUnitPrice,
        quantity: customQuantity,
        selectedOptions: customSelectedOptions,
        notes: customNotes.trim(),
        station: customizingProduct.station,
        area_destino: customizingProduct.area_destino || (customizingProduct.station === 'kitchen' ? 'cocina' : 'barra')
      }
    ]);

    setCustomizingProduct(null);
  };

  const handleUpdateQty = (idx: number, delta: number) => {
    setCartItems((prev) => {
      const newQty = prev[idx].quantity + delta;
      if (newQty <= 0) {
        return prev.filter((_, i) => i !== idx);
      }
      return prev.map((it, i) => (i === idx ? { ...it, quantity: newQty } : it));
    });
  };

  // 2x1 / cortesía: deja una pieza en $0 (si hay varias, separa una en su propia línea).
  const handleMakeFree = (idx: number) => {
    setCartItems((prev) => {
      const item = prev[idx];
      if (!item || item.originalPrice !== undefined) return prev;
      const free: OrderItem = {
        ...item,
        id: `pos-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        quantity: 1,
        unitPrice: 0,
        originalPrice: item.unitPrice
      };
      if (item.quantity > 1) {
        const updated = prev.map((it, i) => (i === idx ? { ...it, quantity: it.quantity - 1 } : it));
        updated.splice(idx + 1, 0, free);
        return updated;
      }
      return prev.map((it, i) => (i === idx ? { ...free, id: it.id } : it));
    });
  };

  // Piezas en promo ordenadas de más cara a más barata: en cada par se cobra la 1.ª y la 2.ª va en $0.
  const promoPlan = useMemo(() => {
    const units = cartItems
      .filter((it) => promoIds.includes(it.id) && it.originalPrice === undefined && !it.ajuste && it.unitPrice > 0)
      .flatMap((it) => Array.from({ length: it.quantity }, () => ({ id: it.id, price: it.unitPrice })))
      .sort((a, b) => b.price - a.price);
    const freeById = new Map<string, number>();
    let ahorro = 0;
    units.forEach((u, i) => {
      if (i % 2 === 1) {
        freeById.set(u.id, (freeById.get(u.id) ?? 0) + 1);
        ahorro += u.price;
      }
    });
    return { piezas: units.length, freeById, ahorro };
  }, [cartItems, promoIds]);

  const openPromo = () => {
    setPromoIds([]);
    setPromoOpen(true);
  };

  const applyPromo = () => {
    const { freeById } = promoPlan;
    setCartItems((prev) =>
      prev.flatMap((it) => {
        const free = freeById.get(it.id) ?? 0;
        if (free === 0) return [it];
        const freeLine: OrderItem = {
          ...it,
          id: `pos-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
          quantity: free,
          unitPrice: 0,
          originalPrice: it.unitPrice
        };
        if (free >= it.quantity) return [{ ...freeLine, id: it.id }];
        return [{ ...it, quantity: it.quantity - free }, freeLine];
      })
    );
    setPromoOpen(false);
  };

  // Quitar el $0 y volver a cobrar el precio normal.
  const handleRestorePrice = (idx: number) => {
    setCartItems((prev) =>
      prev.map((it, i) => {
        if (i !== idx || it.originalPrice === undefined) return it;
        const { originalPrice, ...rest } = it;
        return { ...rest, unitPrice: originalPrice };
      })
    );
  };

  const handleRemoveItem = (idx: number) => {
    setCartItems((prev) => prev.filter((_, i) => i !== idx));
  };

  // Open in-cart note editor
  const handleOpenEditCartNote = (idx: number) => {
    setEditingCartItemIdx(idx);
    setEditCartNoteText(cartItems[idx]?.notes || '');
  };

  const handleSaveCartNote = () => {
    if (editingCartItemIdx !== null && cartItems[editingCartItemIdx]) {
      setCartItems((prev) => {
        const updated = [...prev];
        updated[editingCartItemIdx].notes = editCartNoteText.trim();
        return updated;
      });
    }
    setEditingCartItemIdx(null);
  };

  const conPromos = useMemo(
    () => aplicarPromociones(cartItems, products, promosData, codigoAplicado),
    [cartItems, products, promosData, codigoAplicado]
  );
  const itemsACobrar = conPromos.items;
  const subtotalBruto = cartItems.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
  const subtotal = Math.round(itemsACobrar.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0) * 100) / 100;
  const calculatedTipAmount =
    customTipAmount !== null
      ? customTipAmount
      : Number(((subtotal * tipPercentage) / 100).toFixed(2));
  const finalTotalWithTip = subtotal + calculatedTipAmount;
  const cashChange =
    paymentMethod === 'cash' && cashTendered !== null && cashTendered >= finalTotalWithTip
      ? Number((cashTendered - finalTotalWithTip).toFixed(2))
      : 0;

  // Manda lo del carrito a cocina/barra como una ronda de una cuenta abierta (sin cobrar).
  const enviarACuenta = () => {
    if (cartItems.length === 0 || subtotal < 0) return;
    const nombre = (cuentaActiva?.nombre || customerName).trim();
    if (!nombre) {
      setCuentaMsg('Escribe el nombre del comensal o de la mesa para abrir la cuenta.');
      return;
    }
    const id = cuentaActiva?.id ?? `cuenta-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    onCreateOrder(tableNumber, itemsACobrar, paymentMethod, nombre, 0, 0, undefined, {
      pendiente: true,
      cuentaId: id,
      cuentaNombre: nombre
    });
    setCartItems([]);
    setCodigoAplicado(null);
    setCustomerName('');
    setCuentaActiva(null);
    setCuentaMsg(`Enviado a cocina/barra en la cuenta de ${nombre}. Se cobra al final.`);
  };

  const confirmarCobroCuenta = () => {
    if (!cuentaCobrando || !onCobrarCuenta) return;
    if (cuentaPago === 'cash' && cuentaEfectivo !== null && cuentaEfectivo < cuentaSubtotal + cuentaTipMonto) return;
    const order = onCobrarCuenta(
      cuentaCobrando.id,
      cuentaPago,
      cuentaTipPct,
      cuentaTipMonto,
      cuentaCodigo && cuentaConCodigo ? cuentaConCodigo.porRonda : undefined
    );
    setCuentaCodigo(null);
    setCuentaEfectivo(null);
    setCobrandoCuentaId(null);
    if (order) setCompletedOrderForReceipt(order);
  };

  const handleSubmitPosOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0 || subtotal < 0) return;

    const order = onCreateOrder(
      tableNumber,
      itemsACobrar,
      paymentMethod,
      customerName.trim() || 'Cliente Caja',
      tipPercentage,
      calculatedTipAmount,
      splitBillData || undefined
    );

    setCartItems([]);
    setCodigoAplicado(null);
    setTipPercentage(0);
    setCustomTipAmount(null);
    setCustomerName('');
    setCashTendered(null);
    setSplitBillData(null);
    setCompletedOrderForReceipt(order);
  };

  const handleSplitBillCompleted = (splitPayload: SplitBillData) => {
    setSplitBillData(splitPayload);
    setIsSplitModalOpen(false);

    // If split bill confirmed, automatically register order
    const order = onCreateOrder(
      tableNumber,
      itemsACobrar,
      paymentMethod,
      customerName.trim() || 'Cuenta Dividida',
      tipPercentage,
      calculatedTipAmount,
      splitPayload
    );

    setCartItems([]);
    setCodigoAplicado(null);
    setTipPercentage(0);
    setCustomTipAmount(null);
    setCustomerName('');
    setCashTendered(null);
    setCompletedOrderForReceipt(order);
  };

  const modalTotal = customizingProduct
    ? (customizingProduct.price +
        customSelectedOptions.reduce((acc, opt) => acc + (opt.priceExtra || 0), 0) +
        customExtraPrice) *
      customQuantity
    : 0;

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#FAF8F5] p-3 sm:p-6 text-[#403F3F]">
      {plataformaAbierta && (
        <PlataformasModal products={products} onCerrar={() => setPlataformaAbierta(false)} onEnviar={enviarPlataforma} />
      )}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* LEFT COLUMN: Product Catalog (7 or 8 cols) */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-3.5">
          
          {/* POS Header & Controls */}
          <div className="bg-white rounded-2xl p-4 shadow-2xs border border-stone-200 flex flex-col md:flex-row items-center justify-between gap-3">
            <div>
              <h2 className="font-serif font-bold text-[#403F3F] text-lg flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#1400B9]" />
                Punto de Venta POS (Caja & Mostrador)
              </h2>
              <p className="text-xs text-stone-500">
                Selecciona un platillo para personalizar notas y extras, o agrega directo con (+).
              </p>
            </div>

            <div className="relative w-full md:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar platillo o bebida..."
                className="w-full pl-9 pr-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-[#403F3F] focus:outline-none focus:ring-2 focus:ring-[#1400B9]"
              />
            </div>
          </div>

          {/* Quick Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
            <button
              onClick={() => setSelectedCategoryFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                selectedCategoryFilter === 'all'
                  ? 'bg-[#1400B9] text-white shadow-xs'
                  : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
              }`}
            >
              Todos los Platillos ({products.length})
            </button>
            {categories.map((catId: string) => {
              const catCount = products.filter((p) => p.categoryId === catId).length;
              const formattedName = catId
                .replace('cat-', '')
                .replace(/-/g, ' ')
                .toUpperCase();
              return (
                <button
                  key={catId}
                  onClick={() => setSelectedCategoryFilter(catId)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition capitalize ${
                    selectedCategoryFilter === catId
                      ? 'bg-[#1400B9] text-white shadow-xs'
                      : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
                  }`}
                >
                  {formattedName} ({catCount})
                </button>
              );
            })}
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 max-h-[calc(100vh-250px)] overflow-y-auto pr-1">
            {filteredProducts.map((p) => (
              <div
                key={p.id}
                onClick={() => handleOpenCustomize(p)}
                className="bg-white p-3.5 rounded-2xl border border-stone-200 hover:border-[#1400B9] shadow-2xs hover:shadow-md transition text-left flex flex-col justify-between h-40 group cursor-pointer relative"
              >
                <div>
                  <div className="flex justify-between items-start gap-1 mb-1">
                    <span className="font-bold text-[#403F3F] text-xs line-clamp-2 group-hover:text-[#1400B9] transition">
                      {p.name}
                    </span>
                    <span
                      className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase shrink-0 ${
                        p.station === 'kitchen'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-[#1400B9]'
                      }`}
                    >
                      {p.station === 'kitchen' ? 'Cocina' : 'Barra'}
                    </span>
                  </div>
                  <p className="text-[10px] text-stone-500 line-clamp-2 leading-relaxed">
                    {p.description}
                  </p>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-stone-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[#403F3F]">${p.price.toFixed(2)}</span>
                    <div className="flex items-center gap-1">
                      {/* Personalizar & Extras Button */}
                      <span className="text-[10px] font-bold text-[#1400B9] bg-[#1400B9]/10 px-2 py-0.5 rounded-lg flex items-center gap-1 group-hover:bg-[#1400B9] group-hover:text-white transition">
                        <SlidersHorizontal className="w-3 h-3" />
                        <span>Notas</span>
                      </span>

                      {/* Quick Instant Add 1 */}
                      <button
                        type="button"
                        title="Agregar directo sin modificaciones"
                        onClick={(e) => handleQuickAdd(p, e)}
                        className="w-7 h-7 rounded-lg bg-[#FAF8F5] text-[#1400B9] hover:bg-[#1400B9] hover:text-white flex items-center justify-center transition border border-stone-200"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* RIGHT COLUMN: Active Order Tray (5 or 4 cols) */}
        <div className="lg:col-span-5 xl:col-span-4 bg-white rounded-3xl border border-stone-200 shadow-xl p-5 flex flex-col justify-between min-h-[calc(100vh-120px)]">
          
          <form onSubmit={handleSubmitPosOrder} className="flex flex-col h-full justify-between space-y-4">
            
            {/* Cuentas abiertas */}
            {(cuentasAbiertas.length > 0 || cuentaMsg) && (
              <div className="space-y-2">
                {cuentaMsg && (
                  <div className="text-[11px] bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-3 py-2 flex justify-between gap-2">
                    <span>{cuentaMsg}</span>
                    <button type="button" onClick={() => setCuentaMsg(null)} className="font-bold">✕</button>
                  </div>
                )}
                {cuentasAbiertas.length > 0 && (
                  <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3 space-y-2">
                    <div className="text-xs font-black text-amber-900">🧾 Cuentas abiertas ({cuentasAbiertas.length})</div>
                    {cuentasAbiertas.map((c) => (
                      <div key={c.id} className="bg-white rounded-xl border border-amber-200 p-2 flex items-center gap-2 text-xs">
                        <div className="flex-1 min-w-0">
                          <div className="font-bold truncate">{c.nombre}</div>
                          <div className="text-[10px] text-stone-500 truncate">
                            {c.mesa} · {c.rondas.length} {c.rondas.length === 1 ? 'ronda' : 'rondas'} · desde{' '}
                            {new Date(c.desde).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                        <span className="font-mono font-bold">${c.subtotal.toFixed(2)}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setCuentaActiva({ id: c.id, nombre: c.nombre });
                            setCustomerName(c.nombre);
                            setTableNumber(c.mesa);
                            setCuentaMsg(null);
                          }}
                          className="px-2 py-1 rounded-lg border border-[#1400B9] text-[#1400B9] font-bold text-[10px]"
                        >
                          + Agregar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCobrandoCuentaId(c.id);
                            setCuentaTipPct(0);
                            setCuentaCodigo(null);
                            setCuentaCodigoTxt('');
                            setCuentaCodigoError(null);
                            setCuentaPago('cash');
                            setCuentaEfectivo(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-[#1400B9] text-white font-bold text-[10px]"
                        >
                          Cobrar
                        </button>
                        {onEliminarCuenta && (
                          <button
                            type="button"
                            title="Eliminar cuenta"
                            aria-label={`Eliminar cuenta de ${c.nombre}`}
                            onClick={() => {
                              setEliminandoCuentaId(c.id);
                              setMotivoEliminar('');
                            }}
                            className="px-2 py-1 rounded-lg border border-red-300 text-red-600 font-bold text-[10px] hover:bg-red-50"
                          >
                            🗑
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {cuentaActiva && (
              <div className="rounded-2xl border-2 border-[#1400B9] bg-[#1400B9]/5 px-3 py-2 text-xs flex items-center justify-between gap-2">
                <span>
                  Agregando a la cuenta de <b>{cuentaActiva.nombre}</b>
                </span>
                <button type="button" onClick={() => setCuentaActiva(null)} className="font-bold text-stone-500 hover:text-rose-600">
                  Salir
                </button>
              </div>
            )}

            {/* Tray Header */}
            <div>
              <div className="flex items-center justify-between border-b border-stone-200 pb-3 mb-3">
                <span className="font-serif font-bold text-[#403F3F] text-base flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-[#1400B9]" />
                  Comanda en Caja
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-stone-500 bg-stone-100 px-2.5 py-1 rounded-lg">
                    {cartItems.reduce((acc, i) => acc + (i.ajuste ? 0 : i.quantity), 0)} piezas
                  </span>
                  <button
                    type="button"
                    onClick={() => setPlataformaAbierta(true)}
                    className="text-[10px] font-bold px-2 py-1 rounded-md border border-orange-300 text-orange-800 bg-orange-50 hover:bg-orange-100"
                    title="Pedido de Rappi, Uber Eats o DiDi"
                  >
                    🛵 Rappi / Uber / DiDi
                  </button>
                  {combosHoy.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        const acomps = productosDe(c.acompanante!);
                        setComboAbierto(c);
                        setComboPrincipal(null);
                        setComboAcomp(acomps.length === 1 ? acomps[0].id : null);
                      }}
                      className="text-[10px] font-bold px-2 py-1 rounded-md border border-[#1400B9]/40 text-[#1400B9] bg-[#1400B9]/5 hover:bg-[#1400B9]/10"
                      title={c.nombre}
                    >
                      🥪 Combo ${c.precioCombo}
                    </button>
                  ))}
                  {cartItems.length > 0 && (
                    <button
                      type="button"
                      onClick={abrirAjuste}
                      className="text-[10px] font-bold px-2 py-1 rounded-md border border-amber-300 text-amber-800 bg-amber-50 hover:bg-amber-100"
                      title="Sumar o restar un monto a la cuenta"
                    >
                      ± Ajuste
                    </button>
                  )}
                  {cartItems.length > 0 && (
                    <button
                      type="button"
                      onClick={openPromo}
                      className="text-[10px] font-bold px-2 py-1 rounded-md border border-emerald-300 text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                      title="Elegir productos del 2x1: se cobra el más caro"
                    >
                      2x1
                    </button>
                  )}
                  {cartItems.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCartItems([])}
                      className="text-stone-400 hover:text-rose-600 text-xs flex items-center gap-0.5"
                      title="Vaciar comanda"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Table / Customer Details */}
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div>
                  <label className="text-[10px] font-bold text-stone-500 uppercase block mb-1">Ubicación</label>
                  <select
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-300 font-semibold text-[#403F3F] text-xs rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#1400B9]"
                  >
                    <option value="Mostrador / Caja">Mostrador / Para Llevar</option>
                    <option value="Mesa 1">Mesa 1 (Patio Sol)</option>
                    <option value="Mesa 2">Mesa 2 (Patio Sol)</option>
                    <option value="Mesa 3">Mesa 3 (Boutique)</option>
                    <option value="Mesa 4">Mesa 4 (Boutique)</option>
                    <option value="Mesa 5">Mesa 5 (Pergola)</option>
                    <option value="Mesa 6">Mesa 6 (Pergola)</option>
                    <option value="Mesa 7">Mesa 7</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-stone-500 uppercase block mb-1">Nombre Comensal</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ej. Sofía / Dennise"
                    className="w-full bg-stone-50 border border-stone-300 text-[#403F3F] text-xs rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#1400B9]"
                  />
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 my-2">
                {cartItems.length === 0 ? (
                  <div className="text-center py-10 text-stone-400 text-xs border-2 border-dashed border-stone-200 rounded-2xl flex flex-col items-center gap-2">
                    <Utensils className="w-6 h-6 text-stone-300" />
                    <span>Selecciona platillos del catálogo para armar la comanda.</span>
                  </div>
                ) : (
                  cartItems.map((item, idx) => item.ajuste ? (
                    <div
                      key={item.id}
                      className="p-3 rounded-2xl border border-amber-300 bg-amber-50 flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="font-bold text-amber-900 block">{item.productName}</span>
                        <span className="text-[10px] text-amber-700">Ajuste manual de caja</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`font-extrabold font-mono ${item.unitPrice < 0 ? 'text-rose-700' : 'text-[#403F3F]'}`}>
                          {item.unitPrice < 0 ? '−' : '+'}${Math.abs(item.unitPrice * item.quantity).toFixed(2)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="p-1 text-stone-400 hover:text-rose-600"
                          title="Quitar ajuste"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      key={item.id}
                      className="p-3 bg-stone-50/90 rounded-2xl border border-stone-200 space-y-1.5 transition hover:border-stone-300"
                    >
                      <div className="flex items-start justify-between text-xs">
                        <div className="flex-1 pr-2">
                          <span className="font-bold text-stone-900 block">{item.productName}</span>
                          {item.originalPrice !== undefined ? (
                            <span className="text-[10px] text-emerald-700 font-bold">
                              2x1 / cortesía · <s className="text-stone-400 font-normal">${item.originalPrice.toFixed(2)}</s> $0.00
                            </span>
                          ) : (
                            <span className="text-[10px] text-stone-500">${item.unitPrice.toFixed(2)} c/u</span>
                          )}
                          <div className="pt-1">
                            {item.originalPrice !== undefined ? (
                              <button
                                type="button"
                                onClick={() => handleRestorePrice(idx)}
                                className="text-[10px] font-bold px-2 py-0.5 rounded-md border border-stone-300 text-stone-600 hover:bg-stone-200"
                                title="Volver a cobrar el precio normal"
                              >
                                Quitar $0
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleMakeFree(idx)}
                                className="text-[10px] font-bold px-2 py-0.5 rounded-md border border-emerald-300 text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                                title="Dejar una pieza en $0 (cortesía)"
                              >
                                Poner 1 en $0
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {/* Qty Counter */}
                          <div className="flex items-center gap-1 bg-white border border-stone-200 rounded-lg p-0.5">
                            <button
                              type="button"
                              onClick={() => handleUpdateQty(idx, -1)}
                              className="w-5 h-5 text-stone-600 hover:bg-stone-200 rounded font-bold flex items-center justify-center text-xs"
                            >
                              -
                            </button>
                            <span className="font-bold text-stone-900 px-1 text-xs">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => handleUpdateQty(idx, 1)}
                              className="w-5 h-5 text-stone-600 hover:bg-stone-200 rounded font-bold flex items-center justify-center text-xs"
                            >
                              +
                            </button>
                          </div>
                          
                          <span className="font-extrabold text-[#403F3F] w-14 text-right">
                            ${(item.unitPrice * item.quantity).toFixed(2)}
                          </span>

                          <button
                            type="button"
                            onClick={() => handleRemoveItem(idx)}
                            className="p-1 text-stone-400 hover:text-rose-600"
                            title="Eliminar de comanda"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Selected Options Pills */}
                      {item.selectedOptions && item.selectedOptions.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {item.selectedOptions.map((opt, oIdx) => (
                            <span
                              key={oIdx}
                              className="text-[10px] bg-stone-200 text-stone-800 font-semibold px-2 py-0.5 rounded-md"
                            >
                              {opt.groupName}: {opt.optionName}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Notes / Special Modifications Banner */}
                      <div className="flex items-center justify-between pt-1 border-t border-stone-200/60">
                        {item.notes ? (
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-900 bg-amber-100/90 border border-amber-300/80 px-2 py-0.5 rounded-lg flex-1 mr-2">
                            <span>📝</span>
                            <span className="line-clamp-1">{item.notes}</span>
                          </div>
                        ) : (
                          <span className="text-[10px] text-stone-400 italic">Sin modificaciones</span>
                        )}

                        <button
                          type="button"
                          onClick={() => handleOpenEditCartNote(idx)}
                          className="text-[10px] font-bold text-[#1400B9] hover:underline flex items-center gap-1 shrink-0"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>{item.notes ? 'Editar Nota' : '+ Nota/Extra'}</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Tray Footer & Payment Selection */}
            <div className="space-y-3 pt-3 border-t border-stone-200">
              
              {/* Tip Selection */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] font-bold text-stone-500 uppercase flex items-center gap-1">
                    <Percent className="w-3 h-3 text-[#1400B9]" />
                    <span>Propina Sugerida</span>
                  </label>
                  <span className="text-[10px] font-mono font-bold text-[#1400B9]">
                    +${calculatedTipAmount.toFixed(2)} MXN
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {[0, 10, 15, 20].map((pct) => (
                    <button
                      type="button"
                      key={pct}
                      onClick={() => {
                        setTipPercentage(pct);
                        setCustomTipAmount(null);
                      }}
                      className={`py-1 rounded-lg text-xs font-bold border transition ${
                        tipPercentage === pct && customTipAmount === null
                          ? 'bg-[#1400B9] text-white border-[#1400B9] shadow-xs'
                          : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      {pct === 0 ? '0%' : `${pct}%`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Payment Methods */}
              <div>
                <label className="text-[10px] font-bold text-stone-500 uppercase block mb-1">Método de Cobro POS</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'cash', label: 'Efectivo', icon: DollarSign },
                    { id: 'pos_card', label: 'Terminal', icon: CreditCard },
                    { id: 'spei', label: 'SPEI / QR', icon: UserCheck }
                  ].map((m) => {
                    const Icon = m.icon;
                    return (
                      <button
                        type="button"
                        key={m.id}
                        onClick={() => setPaymentMethod(m.id as PaymentMethod)}
                        className={`p-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1 transition ${
                          paymentMethod === m.id
                            ? 'bg-[#1400B9] text-white border-[#1400B9] shadow-xs'
                            : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cash Change Calculator (When Cash is selected) */}
              {paymentMethod === 'cash' && (
                <div className="bg-amber-50/90 p-3 rounded-2xl border border-amber-300 space-y-2.5 text-xs shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-950 text-xs flex items-center gap-1.5">
                      <Calculator className="w-4 h-4 text-amber-700" />
                      <span>Calculadora de Cambio en Efectivo</span>
                    </span>
                    {cashTendered !== null && (
                      <button
                        type="button"
                        onClick={() => setCashTendered(null)}
                        className="text-[10px] text-amber-800 hover:text-amber-950 font-bold underline"
                      >
                        Limpiar
                      </button>
                    )}
                  </div>

                  {/* Manual Cash Tendered Input Field */}
                  <div className="bg-white p-2.5 rounded-xl border border-amber-300 shadow-2xs space-y-1">
                    <div className="flex justify-between items-center text-[10px]">
                      <label className="font-bold text-stone-600 uppercase">
                        Efectivo Recibido del Cliente
                      </label>
                      <span className="text-stone-400 font-medium">Ingresa el importe entregado</span>
                    </div>
                    <div className="relative flex items-center">
                      <span className="absolute left-3 font-bold text-stone-500 text-sm">$</span>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={cashTendered === null ? '' : cashTendered}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCashTendered(val === '' ? null : Math.max(0, parseFloat(val)));
                        }}
                        placeholder={`Ej. ${(Math.ceil(finalTotalWithTip / 50) * 50 || 200).toFixed(2)}`}
                        className="w-full pl-7 pr-14 py-1.5 bg-amber-50/40 border border-amber-300 rounded-lg text-sm font-black text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono text-left"
                      />
                      <span className="absolute right-3 text-[10px] font-extrabold text-stone-500">MXN</span>
                    </div>
                  </div>

                  {/* Quick Billete & Exact Chips */}
                  <div className="space-y-1">
                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-amber-800 block">
                      Billetes & Atajos Rápidos
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {[100, 200, 500, 1000].map((bill) => (
                        <button
                          type="button"
                          key={bill}
                          onClick={() => setCashTendered(bill)}
                          className={`flex-1 min-w-[50px] py-1 rounded-lg text-[11px] font-bold border transition ${
                            cashTendered === bill
                              ? 'bg-amber-700 text-white border-amber-700 shadow-xs'
                              : 'bg-white text-amber-900 border-amber-200 hover:bg-amber-100'
                          }`}
                        >
                          ${bill}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setCashTendered(finalTotalWithTip)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                          cashTendered === finalTotalWithTip
                            ? 'bg-amber-700 text-white border-amber-700 shadow-xs'
                            : 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200'
                        }`}
                      >
                        Exacto (${finalTotalWithTip.toFixed(2)})
                      </button>
                    </div>
                  </div>

                  {/* Dynamic Calculation Result */}
                  {cashTendered !== null && cashTendered > 0 && (
                    <div
                      className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition ${
                        cashTendered >= finalTotalWithTip
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-950 shadow-2xs'
                          : 'bg-rose-50 border-rose-300 text-rose-950'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        {cashTendered >= finalTotalWithTip ? (
                          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <RotateCcw className="w-4 h-4 text-rose-600 shrink-0" />
                        )}
                        <div>
                          <span className="font-bold block">
                            {cashTendered >= finalTotalWithTip ? 'Cambio a Devolver:' : 'Falta por Cubrir:'}
                          </span>
                          <span className="text-[10px] opacity-75">
                            {cashTendered >= finalTotalWithTip
                              ? `Entregó $${cashTendered.toFixed(2)} - Cuenta $${finalTotalWithTip.toFixed(2)}`
                              : `Faltan $${(finalTotalWithTip - cashTendered).toFixed(2)} MXN`}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`font-mono font-black text-base ${
                          cashTendered >= finalTotalWithTip ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        ${Math.abs(cashTendered - finalTotalWithTip).toFixed(2)} MXN
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* SPEI Info (When SPEI is selected) */}
              {paymentMethod === 'spei' && (
                <div className="bg-blue-50 p-2.5 rounded-2xl border border-blue-200 text-xs flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#1400B9] text-[10px] block">CLABE BBVA:</span>
                    <span className="font-mono text-[10px] text-stone-700">012 180 0158932478 9</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyClabe}
                    className="px-2.5 py-1 bg-white hover:bg-stone-100 border border-blue-300 text-[#1400B9] rounded-lg text-[10px] font-bold flex items-center gap-1 transition"
                  >
                    {copiedClabe ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedClabe ? 'Copiada' : 'Copiar'}</span>
                  </button>
                </div>
              )}

              {/* Código de descuento */}
              <div className="space-y-1">
                {codigoAplicado ? (
                  <div className="flex items-center justify-between gap-2 text-xs bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                    <span>
                      🎟️ <b className="font-mono">{codigoAplicado.codigo}</b> · {codigoAplicado.cliente} · −{codigoAplicado.porcentaje}%
                    </span>
                    <button type="button" onClick={() => setCodigoAplicado(null)} className="text-stone-500 hover:text-rose-600 font-bold" title="Quitar código">
                      ✕
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      value={codigoTxt}
                      onChange={(e) => {
                        setCodigoTxt(e.target.value.toUpperCase());
                        setCodigoError(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          aplicarCodigo();
                        }
                      }}
                      placeholder="Código de descuento"
                      className="flex-1 min-w-0 border border-stone-200 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#1400B9]/30"
                    />
                    <button
                      type="button"
                      onClick={aplicarCodigo}
                      className="px-3 rounded-xl border border-[#1400B9] text-[#1400B9] text-xs font-bold hover:bg-[#1400B9]/5"
                    >
                      Aplicar
                    </button>
                  </div>
                )}
                {codigoError && <p className="text-[11px] text-rose-700">{codigoError}</p>}
              </div>

              {/* Subtotal & Total Display */}
              <div className="bg-[#FAF8F5] p-3 rounded-2xl border border-stone-200 space-y-1">
                {conPromos.descuentos.length > 0 && (
                  <>
                    <div className="flex justify-between text-[11px] text-stone-500">
                      <span>Subtotal sin descuentos:</span>
                      <span className="font-mono">${subtotalBruto.toFixed(2)}</span>
                    </div>
                    {conPromos.descuentos.map((d) => (
                      <div key={d.etiqueta} className="flex justify-between text-[11px] text-emerald-700 font-semibold">
                        <span>🏷️ {d.etiqueta}</span>
                        <span className="font-mono">−${d.monto.toFixed(2)}</span>
                      </div>
                    ))}
                  </>
                )}
                {subtotal < 0 && (
                  <div className="text-[11px] text-rose-700 font-bold">El total no puede quedar negativo: revisa los ajustes.</div>
                )}
                <div className="flex justify-between text-[11px] text-stone-500">
                  <span>Subtotal:</span>
                  <span className="font-mono font-bold">${subtotal.toFixed(2)}</span>
                </div>
                {calculatedTipAmount > 0 && (
                  <div className="flex justify-between text-[11px] text-stone-500">
                    <span>Propina ({tipPercentage}%):</span>
                    <span className="font-mono font-bold text-[#1400B9]">+${calculatedTipAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-1 border-t border-stone-200">
                  <span className="font-bold text-stone-800 text-xs">Total a Cobrar:</span>
                  <span className="font-serif font-black text-xl text-[#1400B9]">${finalTotalWithTip.toFixed(2)} MXN</span>
                </div>
              </div>

              {/* Action Buttons: Split Bill or Complete Order */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIsSplitModalOpen(true)}
                  disabled={cartItems.length === 0 || subtotal < 0 || !!cuentaActiva}
                  className="py-3 px-3 rounded-2xl font-bold text-xs bg-stone-100 hover:bg-stone-200 text-[#1400B9] border border-stone-300 flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Divide className="w-4 h-4" />
                  <span>Dividir Cuenta</span>
                </button>

                <button
                  type="submit"
                  disabled={cartItems.length === 0 || subtotal < 0 || !!cuentaActiva}
                  className={`py-3 px-3 rounded-2xl font-extrabold text-xs shadow-md flex items-center justify-center gap-1.5 transition ${
                    cartItems.length > 0
                      ? 'bg-[#1400B9] hover:bg-[#0f008c] text-white cursor-pointer'
                      : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  }`}
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Cobrar Orden</span>
                </button>
              </div>

              <button
                type="button"
                onClick={enviarACuenta}
                disabled={cartItems.length === 0 || subtotal < 0}
                className="w-full py-2.5 rounded-2xl font-bold text-xs border-2 border-amber-400 bg-amber-50 text-amber-900 hover:bg-amber-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {cuentaActiva ? `🧾 Enviar a la cuenta de ${cuentaActiva.nombre}` : '🧾 Abrir cuenta (enviar a cocina y cobrar al final)'}
              </button>

            </div>

          </form>

        </div>

      </div>

      {/* ========================================================================= */}
      {/* MODAL: DIVISIÓN DE CUENTAS */}
      {/* ========================================================================= */}
      {isSplitModalOpen && (
        <SplitBillModal
          order={{
            items: itemsACobrar,
            subtotal,
            tableNumber,
            customerName
          }}
          onClose={() => setIsSplitModalOpen(false)}
          onConfirmSplitPayment={handleSplitBillCompleted}
        />
      )}

      {/* ========================================================================= */}
      {/* MODAL: PERSONALIZACIÓN, NOTAS, QUITAR INGREDIENTES Y EXTRAS POS */}
      {/* ========================================================================= */}
      {customizingProduct && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setCustomizingProduct(null);
          }}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150"
        >
          <div className="bg-white text-[#403F3F] rounded-3xl shadow-2xl max-w-xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-stone-200">
            
            {/* Modal Header */}
            <div className="bg-[#FAF8F5] p-4 sm:p-5 border-b border-stone-200 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                    customizingProduct.station === 'kitchen' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-[#1400B9]'
                  }`}>
                    Destino: {customizingProduct.station === 'kitchen' ? 'Cocina' : 'Barra'}
                  </span>
                  <span className="text-xs font-bold text-stone-500 uppercase tracking-wide">
                    Personalización en Caja
                  </span>
                </div>
                <h3 className="font-serif font-black text-xl text-[#403F3F] mt-1">
                  {customizingProduct.name}
                </h3>
                <p className="text-xs text-stone-500 mt-0.5 line-clamp-1">{customizingProduct.description}</p>
              </div>

              <button
                type="button"
                aria-label="Cerrar personalización"
                onClick={() => setCustomizingProduct(null)}
                className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-200 transition cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Scrollable */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
              
              {/* Product Option Groups (if defined on product) */}
              {customizingProduct.optionGroups && customizingProduct.optionGroups.length > 0 && (
                <div className="space-y-3 pb-3 border-b border-stone-200">
                  <span className="text-xs font-black uppercase tracking-wider text-stone-700 block">
                    1. Selección de Opciones del Platillo
                  </span>
                  {customizingProduct.optionGroups.map((group) => (
                    <div key={group.id} className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-stone-800">
                          {group.name}
                          {(group.maxSelection ?? 1) > 1 && (
                            <span className="ml-1 font-medium text-stone-500">
                              (elige hasta {group.maxSelection})
                            </span>
                          )}
                        </span>
                        {group.required && (
                          <span className="text-[10px] font-bold text-[#1400B9] bg-[#1400B9]/10 px-2 py-0.5 rounded">
                            Requerido
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {group.options.map((opt) => {
                          const isSelected = customSelectedOptions.some(
                            (o) => o.groupId === group.id && o.optionId === opt.id
                          );
                          return (
                            <button
                              type="button"
                              key={opt.id}
                              onClick={() => handleOptionToggle(group, opt)}
                              className={`p-2.5 rounded-xl border text-left text-xs flex items-center justify-between transition ${
                                isSelected
                                  ? 'border-[#1400B9] bg-[#1400B9]/10 font-bold text-[#1400B9]'
                                  : 'border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700'
                              }`}
                            >
                              <span>{opt.name}</span>
                              {opt.priceExtra > 0 && (
                                <span className="text-[10px] font-bold text-amber-700">
                                  +${opt.priceExtra}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ------------------------------------------------------------- */}
              {/* APARTADO DE DESCRIPCIÓN EXTRA, QUITAR Y AGREGAR EXTRAS */}
              {/* ------------------------------------------------------------- */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <SlidersHorizontal className="w-4 h-4 text-[#1400B9]" />
                    <span className="text-xs font-black uppercase tracking-wider text-stone-800">
                      Apartado de Modificaciones & Descripción Extra
                    </span>
                  </div>
                  <span className="text-[10px] text-stone-500 font-medium">
                    (Se refleja en KDS Cocina y Ticket)
                  </span>
                </div>

                {/* Categorized Quick Modifier Pills */}
                <div className="space-y-2.5 bg-stone-50 p-3.5 rounded-2xl border border-stone-200">
                  {QUICK_MODIFIERS.map((cat, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <span className="text-[10px] font-extrabold text-stone-500 block">
                        {cat.category}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {cat.tags.map((tag, tIdx) => {
                          const active = isTagSelected(tag.text);
                          return (
                            <button
                              type="button"
                              key={tIdx}
                              onClick={() => handleToggleTag(tag.text, tag.price)}
                              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition flex items-center gap-1 border ${
                                active
                                  ? 'bg-[#1400B9] text-white border-[#1400B9] shadow-xs'
                                  : 'bg-white text-stone-700 border-stone-200 hover:border-stone-400 hover:bg-stone-100'
                              }`}
                            >
                              {active ? <Check className="w-3 h-3 text-white" /> : <Plus className="w-3 h-3 text-stone-400" />}
                              <span>{tag.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Freeform Notes / Custom Instructions Text Area */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                      <span>Especificación Libre para Cocina / Barra:</span>
                    </label>
                    {customNotes && (
                      <button
                        type="button"
                        onClick={() => {
                          setCustomNotes('');
                          setCustomExtraPrice(0);
                        }}
                        className="text-[10px] text-rose-600 hover:underline font-bold"
                      >
                        Limpiar notas
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={2}
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    placeholder="Ej. Sin cebolla morada, salsa verde aparte bien caliente, huevo estrellado tierno..."
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl p-3 text-xs text-[#403F3F] focus:ring-2 focus:ring-[#1400B9] focus:outline-none placeholder:text-stone-400 font-medium"
                  />
                </div>

                {/* Custom Monetary Extra Manual Charge (if cashier wants to specify extra price) */}
                <div className="flex items-center justify-between bg-[#FAF8F5] p-3 rounded-xl border border-stone-200 text-xs">
                  <div>
                    <span className="font-bold text-stone-800 block">Cargo Adicional por Extras:</span>
                    <span className="text-[10px] text-stone-500">Agrega suplemento monetario por ingredientes especiales</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-stone-600">$</span>
                    <input
                      type="number"
                      min="0"
                      step="5"
                      value={customExtraPrice}
                      onChange={(e) => setCustomExtraPrice(Math.max(0, Number(e.target.value)))}
                      className="w-20 bg-white border border-stone-300 rounded-lg px-2 py-1 text-xs font-bold text-right text-[#403F3F] focus:outline-none focus:ring-2 focus:ring-[#1400B9]"
                    />
                    <span className="font-bold text-[10px] text-stone-500">MXN</span>
                  </div>
                </div>

              </div>

              {/* Quantity Counter */}
              <div className="flex items-center justify-between pt-3 border-t border-stone-200">
                <span className="font-bold text-stone-900 text-xs">Cantidad de piezas:</span>
                <div className="flex items-center gap-3 bg-stone-100 rounded-xl p-1 border border-stone-200">
                  <button
                    type="button"
                    onClick={() => setCustomQuantity(Math.max(1, customQuantity - 1))}
                    className="w-8 h-8 rounded-lg bg-white text-stone-800 font-bold shadow-xs hover:bg-stone-200 flex items-center justify-center text-sm"
                  >
                    -
                  </button>
                  <span className="font-extrabold text-stone-900 text-sm px-2">{customQuantity}</span>
                  <button
                    type="button"
                    onClick={() => setCustomQuantity(customQuantity + 1)}
                    className="w-8 h-8 rounded-lg bg-white text-stone-800 font-bold shadow-xs hover:bg-stone-200 flex items-center justify-center text-sm"
                  >
                    +
                  </button>
                </div>
              </div>

            </div>

            {/* Modal Footer with Live Price & Add Button */}
            <div className="p-4 sm:p-5 bg-[#FAF8F5] border-t border-stone-200 flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-stone-500 block">Total con Extras:</span>
                <span className="font-serif font-black text-xl text-[#1400B9]">
                  ${modalTotal.toFixed(2)} MXN
                </span>
              </div>

              <button
                type="button"
                onClick={handleConfirmCustomAdd}
                className="py-3 px-6 bg-[#1400B9] hover:bg-[#0f008c] text-white rounded-2xl font-bold text-xs shadow-md transition flex items-center gap-2 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Agregar a la Comanda</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: EDITAR NOTA / DESCRIPCIÓN EXTRA DIRECTO EN COMANDA ACTIVA */}
      {/* ========================================================================= */}
      {ajusteOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setAjusteOpen(false);
          }}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
        >
          <div className="bg-white text-[#403F3F] rounded-3xl shadow-2xl max-w-sm w-full p-5 space-y-4 border border-stone-200">
            <div className="border-b border-stone-200 pb-3">
              <h3 className="font-bold text-sm">Ajuste a la cuenta</h3>
              <p className="text-[11px] text-stone-500">Suma o resta un monto que no está en el menú. Sale en el ticket con su concepto.</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(['restar', 'sumar'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setAjusteTipo(t)}
                  className={`py-2 rounded-xl border text-xs font-bold ${
                    ajusteTipo === t
                      ? t === 'restar'
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-[#1400B9] text-white border-[#1400B9]'
                      : 'border-stone-300 text-stone-600'
                  }`}
                >
                  {t === 'restar' ? '− Restar' : '+ Sumar'}
                </button>
              ))}
            </div>
            <div>
              <label className="text-[10px] font-bold text-stone-500 uppercase block mb-1">Monto</label>
              <input
                inputMode="decimal"
                autoFocus
                value={ajusteMonto}
                onChange={(e) => setAjusteMonto(e.target.value)}
                className="w-full border border-stone-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#1400B9]/40"
                placeholder="$0.00"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-stone-500 uppercase block mb-1">Concepto</label>
              <input
                value={ajusteConcepto}
                onChange={(e) => setAjusteConcepto(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && agregarAjuste()}
                className="w-full border border-stone-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1400B9]/40"
                placeholder={ajusteTipo === 'restar' ? 'Ej. platillo tardó, descuento cliente frecuente' : 'Ej. pastel de cumpleaños, servicio de evento'}
              />
            </div>
            {ajusteError && <p className="text-xs text-rose-700">{ajusteError}</p>}
            <div className="flex gap-2">
              <button type="button" onClick={() => setAjusteOpen(false)} className="flex-1 py-2 rounded-xl border border-stone-300 text-xs font-bold">
                Cancelar
              </button>
              <button type="button" onClick={agregarAjuste} className="flex-1 py-2 rounded-xl bg-[#1400B9] text-white text-xs font-bold">
                Agregar ajuste
              </button>
            </div>
          </div>
        </div>
      )}

      {promoOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setPromoOpen(false);
          }}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
        >
          <div className="bg-white text-[#403F3F] rounded-3xl shadow-2xl max-w-md w-full p-5 space-y-4 border border-stone-200">
            <div className="border-b border-stone-200 pb-3">
              <h3 className="font-bold text-sm">2x1 combinado</h3>
              <p className="text-[11px] text-stone-500">
                Marca los productos de la promoción. Se cobra el más caro de cada par y el otro queda en $0.
              </p>
            </div>
            <div className="space-y-1.5 max-h-72 overflow-y-auto">
              {cartItems
                .filter((it) => it.originalPrice === undefined && !it.ajuste && it.unitPrice > 0)
                .map((it) => {
                  const checked = promoIds.includes(it.id);
                  const free = promoPlan.freeById.get(it.id) ?? 0;
                  return (
                    <label
                      key={it.id}
                      className={`flex items-center gap-2 p-2 rounded-xl border text-xs cursor-pointer ${
                        checked ? 'border-emerald-400 bg-emerald-50' : 'border-stone-200'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setPromoIds((prev) =>
                            checked ? prev.filter((x) => x !== it.id) : [...prev, it.id]
                          )
                        }
                      />
                      <span className="flex-1 font-semibold">
                        {it.quantity}x {it.productName}
                      </span>
                      <span className="font-mono">${it.unitPrice.toFixed(2)}</span>
                      {free > 0 && (
                        <span className="text-[10px] font-bold text-emerald-700">{free} en $0</span>
                      )}
                    </label>
                  );
                })}
            </div>
            <div className="text-xs bg-stone-50 rounded-xl p-2.5">
              {promoPlan.piezas < 2 ? (
                <span className="text-stone-500">Elige al menos 2 piezas.</span>
              ) : (
                <span>
                  {promoPlan.piezas} piezas · se descuentan <b>${promoPlan.ahorro.toFixed(2)}</b>
                  {promoPlan.piezas % 2 === 1 && ' (la pieza sobrante se cobra normal)'}
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPromoOpen(false)}
                className="flex-1 py-2 rounded-xl border border-stone-300 text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={promoPlan.piezas < 2}
                onClick={applyPromo}
                className="flex-1 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold disabled:opacity-40"
              >
                Aplicar 2x1
              </button>
            </div>
          </div>
        </div>
      )}

      {editingCartItemIdx !== null && cartItems[editingCartItemIdx] && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingCartItemIdx(null);
          }}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
        >
          <div className="bg-white text-[#403F3F] rounded-3xl shadow-2xl max-w-md w-full p-5 space-y-4 border border-stone-200">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-[#1400B9]" />
                <div>
                  <h3 className="font-bold text-sm text-[#403F3F]">
                    Modificar Nota de {cartItems[editingCartItemIdx].productName}
                  </h3>
                  <p className="text-[10px] text-stone-500">Agrega o quita instrucciones para cocina/barra</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Cerrar editor de nota"
                onClick={() => setEditingCartItemIdx(null)}
                className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-stone-700 block">Descripción Extra / Quitar / Extras:</label>
              <textarea
                rows={3}
                value={editCartNoteText}
                onChange={(e) => setEditCartNoteText(e.target.value)}
                placeholder="Ej. Sin cebolla, salsa aparte, huevo bien cocido..."
                className="w-full bg-stone-50 border border-stone-300 rounded-xl p-3 text-xs text-[#403F3F] focus:ring-2 focus:ring-[#1400B9] focus:outline-none"
              />

              {/* Quick Tags for In-Cart Editor */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {['Sin cebolla', 'Sin crema', 'Sin queso', 'Salsa aparte', 'Huevo tierno', 'Bien dorado', 'Para llevar'].map((t, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => {
                      const cur = editCartNoteText.trim();
                      const sep = cur.length > 0 ? ', ' : '';
                      setEditCartNoteText(`${cur}${sep}${t}`);
                    }}
                    className="px-2 py-0.5 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] font-bold rounded-md border border-stone-200"
                  >
                    + {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-stone-200">
              <button
                type="button"
                onClick={() => setEditingCartItemIdx(null)}
                className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold rounded-xl"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveCartNote}
                className="px-4 py-2 bg-[#1400B9] hover:bg-[#0f008c] text-white text-xs font-bold rounded-xl shadow-xs"
              >
                Guardar Nota
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Agregar un combo de promoción */}
      {comboAbierto && (() => {
        const principales = productosDe(comboAbierto.alcance);
        const acomps = productosDe(comboAbierto.acompanante!);
        const listo = comboPrincipal && comboAcomp;
        const opcion = (p: Product, sel: boolean, onClick: () => void) => (
          <button
            key={p.id}
            type="button"
            onClick={onClick}
            className={`text-left p-2.5 rounded-xl border text-xs transition ${
              sel ? 'bg-[#1400B9] text-white border-[#1400B9]' : 'border-stone-200 hover:bg-stone-50'
            }`}
          >
            <div className="font-bold leading-tight">{p.name}</div>
            <div className={sel ? 'text-white/80' : 'text-stone-500'}>${p.price}</div>
          </button>
        );
        return (
          <div
            onClick={(e) => e.target === e.currentTarget && setComboAbierto(null)}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-white rounded-2xl p-5 w-full max-w-md space-y-3 shadow-xl max-h-[90vh] overflow-y-auto">
              <h3 className="font-black text-lg text-[#1400B9]">
                🥪 {comboAbierto.nombre} · ${comboAbierto.precioCombo}
              </h3>
              <div>
                <span className="text-[10px] font-bold text-stone-500 uppercase block mb-1">1. Elige el platillo</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {principales.map((p) => opcion(p, comboPrincipal === p.id, () => setComboPrincipal(p.id)))}
                </div>
              </div>
              <div>
                <span className="text-[10px] font-bold text-stone-500 uppercase block mb-1">2. Acompañante</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {acomps.map((p) => opcion(p, comboAcomp === p.id, () => setComboAcomp(p.id)))}
                </div>
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setComboAbierto(null)}
                  className="flex-1 py-2.5 rounded-xl border border-stone-300 font-bold text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={!listo}
                  onClick={() => {
                    const pr = products.find((p) => p.id === comboPrincipal);
                    const ac = products.find((p) => p.id === comboAcomp);
                    if (pr) handleQuickAdd(pr);
                    if (ac) handleQuickAdd(ac);
                    setComboAbierto(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-[#1400B9] text-white font-bold text-sm disabled:opacity-40"
                >
                  Agregar combo
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Confirmar eliminar cuenta abierta */}
      {(() => {
        const c = cuentasAbiertas.find((x) => x.id === eliminandoCuentaId);
        if (!c) return null;
        return (
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setEliminandoCuentaId(null);
            }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-white rounded-2xl p-5 w-full max-w-sm space-y-3 shadow-xl">
              <h3 className="font-black text-lg text-red-700">🗑 Eliminar cuenta de {c.nombre}</h3>
              <p className="text-xs text-stone-600">
                Se cancelan {c.rondas.length === 1 ? 'su ronda' : `sus ${c.rondas.length} rondas`} (${c.subtotal.toFixed(2)}): salen de
                cocina y barra y no cuentan como venta. No se puede deshacer.
              </p>
              <ul className="text-[11px] bg-stone-50 rounded-xl p-2 max-h-40 overflow-auto space-y-0.5">
                {c.rondas.flatMap((r) => r.items).map((i) => (
                  <li key={i.id} className="flex justify-between gap-2">
                    <span className="truncate">{i.quantity}× {i.productName}</span>
                    <span className="font-mono">${(i.unitPrice * i.quantity).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
              <input
                value={motivoEliminar}
                onChange={(e) => setMotivoEliminar(e.target.value)}
                placeholder="Motivo (opcional): ej. me equivoqué de mesa"
                className="w-full border border-stone-300 rounded-xl px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEliminandoCuentaId(null)}
                  className="flex-1 py-2 rounded-xl border border-stone-300 font-bold text-sm"
                >
                  No, regresar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onEliminarCuenta?.(c.id, motivoEliminar);
                    setEliminandoCuentaId(null);
                    if (cuentaActiva?.id === c.id) setCuentaActiva(null);
                    setCuentaMsg(`Se eliminó la cuenta de ${c.nombre}.`);
                  }}
                  className="flex-1 py-2 rounded-xl bg-red-600 text-white font-bold text-sm"
                >
                  Sí, eliminar
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Thermal Receipt Preview Modal */}
      {cuentaCobrando && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setCobrandoCuentaId(null);
          }}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
        >
          <div className="bg-white text-[#403F3F] rounded-3xl shadow-2xl max-w-md w-full p-5 space-y-4 border border-stone-200 max-h-[90vh] overflow-y-auto">
            <div className="border-b border-stone-200 pb-3">
              <h3 className="font-bold text-sm">Cobrar cuenta de {cuentaCobrando.nombre}</h3>
              <p className="text-[11px] text-stone-500">
                {cuentaCobrando.mesa} · {cuentaCobrando.rondas.length} {cuentaCobrando.rondas.length === 1 ? 'ronda' : 'rondas'}
              </p>
            </div>
            <div className="space-y-1 text-xs max-h-56 overflow-y-auto">
              {cuentaCobrando.rondas.flatMap((r) =>
                r.items.map((it) => (
                  <div key={`${r.id}-${it.id}`} className="flex justify-between gap-2">
                    <span>
                      {it.quantity}x {it.productName}
                      {it.promoLabel ? <span className="text-emerald-700"> ({it.promoLabel})</span> : null}
                    </span>
                    <span className="font-mono">
                      {it.unitPrice < 0 ? '-' : ''}${Math.abs(it.unitPrice * it.quantity).toFixed(2)}
                    </span>
                  </div>
                ))
              )}
            </div>
            <div>
              <span className="text-[10px] font-bold text-stone-500 uppercase block mb-1">Propina</span>
              <div className="grid grid-cols-4 gap-1">
                {[0, 10, 15, 20].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setCuentaTipPct(pct)}
                    className={`py-1 rounded-lg text-xs font-bold border ${
                      cuentaTipPct === pct ? 'bg-[#1400B9] text-white border-[#1400B9]' : 'border-stone-200 text-stone-600'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="text-[10px] font-bold text-stone-500 uppercase block mb-1">Método de cobro</span>
              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    ['cash', 'Efectivo'],
                    ['pos_card', 'Terminal'],
                    ['spei', 'SPEI / QR']
                  ] as [PaymentMethod, string][]
                ).map(([id, txt]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCuentaPago(id)}
                    className={`py-1.5 rounded-lg text-xs font-bold border ${
                      cuentaPago === id ? 'bg-[#1400B9] text-white border-[#1400B9]' : 'border-stone-200 text-stone-600'
                    }`}
                  >
                    {txt}
                  </button>
                ))}
              </div>
            </div>
            {cuentaPago === 'cash' && (() => {
              const total = cuentaSubtotal + cuentaTipMonto;
              const redondeo = Math.ceil(total / 50) * 50;
              const atajos = [...new Set([redondeo, 100, 200, 500, 1000].filter((b) => b >= total))].slice(0, 4);
              return (
                <div className="bg-amber-50 p-3 rounded-2xl border border-amber-300 space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-amber-900 uppercase">💵 Efectivo recibido</span>
                    {cuentaEfectivo !== null && (
                      <button type="button" onClick={() => setCuentaEfectivo(null)} className="text-[10px] text-amber-800 font-bold underline">
                        Limpiar
                      </button>
                    )}
                  </div>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 font-bold text-stone-500 text-sm">$</span>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      inputMode="decimal"
                      value={cuentaEfectivo ?? ''}
                      onChange={(e) => setCuentaEfectivo(e.target.value === '' ? null : Math.max(0, parseFloat(e.target.value)))}
                      placeholder={`Ej. ${redondeo.toFixed(2)}`}
                      className="w-full pl-7 pr-3 py-2 bg-white border border-amber-300 rounded-xl text-sm font-black font-mono focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {atajos.map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setCuentaEfectivo(b)}
                        className={`flex-1 min-w-[50px] py-1 rounded-lg text-[11px] font-bold border ${
                          cuentaEfectivo === b ? 'bg-amber-700 text-white border-amber-700' : 'bg-white text-amber-900 border-amber-200'
                        }`}
                      >
                        ${b}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setCuentaEfectivo(total)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold border ${
                        cuentaEfectivo === total ? 'bg-amber-700 text-white border-amber-700' : 'bg-amber-100 text-amber-900 border-amber-300'
                      }`}
                    >
                      Exacto
                    </button>
                  </div>
                  {cuentaEfectivo !== null && cuentaEfectivo > 0 && (
                    cuentaEfectivo >= total ? (
                      <div className="flex justify-between items-center bg-emerald-50 border border-emerald-300 rounded-xl px-3 py-2 text-emerald-900">
                        <span className="font-bold">Cambio a entregar</span>
                        <span className="font-black text-lg font-mono">${(cuentaEfectivo - total).toFixed(2)}</span>
                      </div>
                    ) : (
                      <div className="flex justify-between items-center bg-rose-50 border border-rose-300 rounded-xl px-3 py-2 text-rose-900">
                        <span className="font-bold">Faltan</span>
                        <span className="font-black text-lg font-mono">${(total - cuentaEfectivo).toFixed(2)}</span>
                      </div>
                    )
                  )}
                </div>
              );
            })()}
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-stone-500 uppercase block">Código de descuento</span>
              {cuentaCodigo ? (
                <div className="flex items-center justify-between gap-2 text-xs bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                  <span>
                    🎟️ <b className="font-mono">{cuentaCodigo.codigo}</b> · {cuentaCodigo.cliente} · −{cuentaCodigo.porcentaje}%
                  </span>
                  <button type="button" onClick={() => setCuentaCodigo(null)} className="text-stone-500 hover:text-rose-600 font-bold" title="Quitar código">
                    ✕
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    value={cuentaCodigoTxt}
                    onChange={(e) => {
                      setCuentaCodigoTxt(e.target.value.toUpperCase());
                      setCuentaCodigoError(null);
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && aplicarCodigoCuenta()}
                    placeholder="Escribe el código"
                    className="flex-1 min-w-0 border border-stone-200 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#1400B9]/30"
                  />
                  <button
                    type="button"
                    onClick={aplicarCodigoCuenta}
                    className="px-3 rounded-xl border border-[#1400B9] text-[#1400B9] text-xs font-bold hover:bg-[#1400B9]/5"
                  >
                    Aplicar
                  </button>
                </div>
              )}
              {cuentaCodigoError && <p className="text-[11px] text-rose-700">{cuentaCodigoError}</p>}
              {cuentaCodigo && cuentaConCodigo && cuentaConCodigo.descuento === 0 && (
                <p className="text-[11px] text-amber-700">Este código no aplica a nada de esta cuenta.</p>
              )}
            </div>
            <div className="bg-[#FAF8F5] p-3 rounded-2xl border border-stone-200 space-y-1 text-xs">
              <div className="flex justify-between"><span>{cuentaConCodigo && cuentaConCodigo.descuento > 0 ? 'Subtotal sin descuento' : 'Subtotal'}</span><span className="font-mono">${cuentaCobrando.subtotal.toFixed(2)}</span></div>
              {cuentaCodigo && cuentaConCodigo && cuentaConCodigo.descuento > 0 && (
                <>
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>🏷️ Código {cuentaCodigo.codigo} −{cuentaCodigo.porcentaje}%</span>
                    <span className="font-mono">−${cuentaConCodigo.descuento.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between"><span>Subtotal</span><span className="font-mono">${cuentaSubtotal.toFixed(2)}</span></div>
                </>
              )}
              {cuentaTipMonto > 0 && (
                <div className="flex justify-between text-[#1400B9]"><span>Propina ({cuentaTipPct}%)</span><span className="font-mono">+${cuentaTipMonto.toFixed(2)}</span></div>
              )}
              <div className="flex justify-between font-black text-base pt-1 border-t border-stone-200">
                <span>Total</span><span className="text-[#1400B9]">${(cuentaSubtotal + cuentaTipMonto).toFixed(2)}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setCobrandoCuentaId(null)} className="flex-1 py-2.5 rounded-xl border border-stone-300 text-xs font-bold">
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarCobroCuenta}
                disabled={cuentaPago === 'cash' && cuentaEfectivo !== null && cuentaEfectivo < cuentaSubtotal + cuentaTipMonto}
                className="flex-1 py-2.5 rounded-xl bg-[#1400B9] text-white text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Cobrar ${(cuentaSubtotal + cuentaTipMonto).toFixed(2)}
              </button>
            </div>
          </div>
        </div>
      )}

      {completedOrderForReceipt && (
        <ThermalReceipt
          order={completedOrderForReceipt}
          onClose={() => setCompletedOrderForReceipt(null)}
        />
      )}

    </div>
  );
};
