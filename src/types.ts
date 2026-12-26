export type PrintStation = 'kitchen' | 'bar';

export type KitchenStation = 'all' | 'plancha_caliente' | 'fria_reposteria' | 'barra_cafe' | 'expedicion';

export type AreaDestino = 'cocina' | 'barra' | 'cafeteria';
export type TipoServicio = 'comedor' | 'para_llevar';

export type OrderStatus = 'pending' | 'in_preparation' | 'ready' | 'listo_cocina' | 'completed' | 'cancelled';

export type PaymentMethod = 'digital_card' | 'mercado_pago' | 'spei' | 'cash' | 'pos_card' | 'plataforma';
// Apps de entrega: el pedido lo cobra la plataforma y luego deposita.
export type Plataforma = 'rappi' | 'uber' | 'didi';

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  printStation: PrintStation;
}

export interface OptionGroup {
  id: string;
  name: string;
  required: boolean;
  maxSelection?: number;
  options: {
    id: string;
    name: string;
    priceExtra: number;
  }[];
}

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  cost: number;
  originalCost?: number;
  recipe?: RecipeItem[];
  originalRecipe?: RecipeItem[];
  recipeYieldPortions?: number; // Para cuántas porciones o personas rinde la receta (ej. 6 waffles, 1 platillo)
  originalRecipeYieldPortions?: number;
  packagingCost?: number;
  indirectCostPercent?: number;
  imageUrl: string;
  isActive: boolean;
  station: PrintStation;
  kitchenStation?: KitchenStation;
  area_destino?: AreaDestino;
  optionGroups?: OptionGroup[];
  engineeringCategory?: 'Estrella' | 'Caballo de Batalla' | 'Rompecabezas' | 'Perro';
}

export interface SelectedOption {
  groupId: string;
  groupName: string;
  optionId: string;
  optionName: string;
  priceExtra: number;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  unitPrice: number;
  // Precio normal cuando en caja se dejó en $0 (2x1 / cortesía).
  originalPrice?: number;
  // Nombre de la promoción o código que cambió el precio.
  promoLabel?: string;
  // Ajuste manual de caja (suma o resta un monto); no va a cocina/barra ni a inventario.
  ajuste?: boolean;
  quantity: number;
  selectedOptions: SelectedOption[];
  notes?: string;
  station: PrintStation;
  kitchenStation?: KitchenStation;
  area_destino?: 'cocina' | 'barra' | 'cafeteria';
  isCompleted?: boolean;
}

export interface SplitPersonPayment {
  id: string;
  personName: string;
  assignedItemIds: string[];
  subtotal: number;
  tipPercentage: number;
  tipAmount: number;
  total: number;
  paymentMethod: PaymentMethod;
  isPaid: boolean;
  paidAt?: string;
}

export interface SplitBillData {
  mode: 'even' | 'by_items' | 'custom';
  splitCount: number;
  persons: SplitPersonPayment[];
}

export interface LuckyReward {
  isWinner: boolean;
  ticketMilestone: number; // e.g. ticket count in cycle (1 to 50)
  discountPercentage: 10 | 15 | 20;
  couponCode: string;
  expiresAt: string;
}

export interface Order {
  id: string;
  orderNumber: number; // e.g. 101, 102
  tableNumber: string; // 'Mesa 1', 'Mesa 4', 'Para Llevar'
  tipo_servicio?: 'comedor' | 'para_llevar';
  customerName?: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  tipAmount?: number;
  tipPercentage?: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'paid' | 'pending';
  splitBill?: SplitBillData;
  luckyReward?: LuckyReward;
  createdAt: string; // ISO string
  updatedAt: string;
  elapsedMinutes?: number;
  readyAt?: string;
  // Áreas (cocina / barra) que ya terminaron su parte de la comanda.
  readyAreas?: string[];
  // Cuenta abierta: varias comandas (rondas) que se cobran juntas al final.
  cuentaId?: string;
  cuentaNombre?: string;
  // Motivo cuando se elimina una cuenta abierta por error.
  motivoCancelacion?: string;
  plataforma?: Plataforma;
}

// Biometric & Timeclock types
export interface Employee {
  id: string;
  name: string;
  role: 'chef' | 'cocinero' | 'barista' | 'cajero' | 'hostess' | 'encargado';
  roleTitle: string;
  pin: string;
  biometricRegistered: boolean;
  avatarUrl?: string;
  currentStatus: 'checked_out' | 'working' | 'on_break';
  lastPunchTime?: string;
  hourlyRate?: number;
}

export interface TimeLog {
  id: string;
  employeeId: string;
  employeeName: string;
  roleTitle: string;
  type: 'clock_in' | 'break_start' | 'break_end' | 'clock_out';
  timestamp: string;
  verificationMethod: 'fingerprint' | 'facial_recognition' | 'pin';
  location: string;
  notes?: string;
}

export type PackageType = 'caja' | 'bolsa' | 'bote' | 'garrafa' | 'saco' | 'cono' | 'kg' | 'lt' | 'pza' | 'paquete';

export interface InventoryItem {
  id: string;
  name: string;
  unit: 'kg' | 'lt' | 'pza' | 'gr' | 'ml' | 'rebanada';
  currentStock: number;
  minStock: number;
  costPerUnit: number;
  category: string;
  // Detalle de Presentación de Compra & Empaque para costeo
  packageType?: PackageType;
  packageCost?: number; // Costo por presentación (ej. $56 por caja)
  packageContent?: number; // Contenido en la presentación (ej. 16 rebanadas, 1000 gr)
  packageUnit?: 'rebanada' | 'gr' | 'ml' | 'pza' | 'kg' | 'lt';
  approxPiecesPerPackage?: number; // Equivalencia aproximada (ej. 1kg de huevo = 16 pzas)
  yieldPercent?: number; // % Rendimiento / merma (ej. 85%)
  realCostPerUnit?: number; // Costo real neto considerando merma
}

export interface ManualRecipeCostConfig {
  isManualMode: boolean;
  purchasePrice: number; // Costo que pagas por presentación/kilo/litro (ej. $48)
  purchaseQuantity: number; // Cantidad de esa presentación (ej. 1 kg, 1000 gr, 1 lt)
  purchaseUnit: 'gr' | 'kg' | 'ml' | 'lt' | 'pza' | 'rebanada';
  approxPiecesPerPackage?: number; // Ej. 1 kg trae aprox 16 huevos / piezas
}

export interface RecipeItem {
  id: string;
  inventoryItemId: string;
  ingredientName: string;
  quantity: number;
  unit: 'gr' | 'kg' | 'ml' | 'lt' | 'pza' | 'rebanada' | 'cda' | 'cdta' | 'taza' | 'oz' | 'porcion';
  yieldPercent?: number;
  manualCostConfig?: ManualRecipeCostConfig;
  batchYieldInfo?: {
    batchQuantity: number;
    batchUnit: string;
    portionsProduced: number;
  };
  notes?: string;
}

export interface RecipeBOM {
  id: string;
  productId: string;
  inventoryItemId: string;
  quantityRequired: number; // in unit of inventory
  yieldPercentage: number; // %R (0-100)
}

export interface CostingIngredient {
  name: string;
  quantity: number;
  unit: string;
  grossCost: number; // C_bruto per unit
  yieldPercent: number; // %R (e.g. 80)
  realCost: number; // C_real per unit
  netAmount: number; // Qi * C_real
}

export interface CostingSheet {
  productId: string;
  productName: string;
  ingredients: CostingIngredient[];
  packagingCost: number;
  unforeseenCost: number;
  totalCost: number; // C_platillo
  targetFoodCostPercent: number; // %FC default 28%
  suggestedPriceNoTax: number;
  suggestedPriceFinal: number; // with 16% IVA
}

export interface CulturalPillar {
  id: string;
  title: string;
  subtitle: string;
  historicalPeriod?: string;
  description: string;
  quote?: string;
  imageUrl: string;
  tag: string;
}
