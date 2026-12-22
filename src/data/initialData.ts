import { Category, Product, InventoryItem, RecipeBOM, CostingSheet, CulturalPillar } from '../types';

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-chilaquiles',
    name: 'Chilaquiles',
    description: 'Totopos horneados de maíz criollo, salsas tatemadas artesanales y proteínas selectas',
    icon: 'UtensilsCrossed',
    printStation: 'kitchen'
  },
  {
    id: 'cat-sandwiches',
    name: 'Sandwiches',
    description: 'Panadería artesanal de masa madre y multicereal con ingredientes frescos',
    icon: 'Sandwich',
    printStation: 'kitchen'
  },
  {
    id: 'cat-baguettes',
    name: 'Baguettes',
    description: 'Baguettes crujientes horneadas a diario con charcutería y quesos selectos',
    icon: 'Wheat',
    printStation: 'kitchen'
  },
  {
    id: 'cat-toasts',
    name: 'Toasts',
    description: 'Rebanadas gruesas de pan rústico de masa madre con toppings vanguardistas',
    icon: 'Sparkles',
    printStation: 'kitchen'
  },
  {
    id: 'cat-ensaladas',
    name: 'Ensaladas & Bowls',
    description: 'Combinaciones frescas y balanceadas con brotes, hojas verdes y aderezos de la casa',
    icon: 'Salad',
    printStation: 'kitchen'
  },
  {
    id: 'cat-hotcakes',
    name: 'Hotcakes',
    description: 'Mini hotcakes esponjosos hechos al momento',
    icon: 'Cake',
    printStation: 'kitchen'
  },
  {
    id: 'cat-waffles',
    name: 'Waffles',
    description: 'Waffles hechos al momento con harinas alternativas',
    icon: 'Cake',
    printStation: 'kitchen'
  },
  {
    id: 'cat-dulces',
    name: 'Dulces & Repostería',
    description: 'Hot cakes, waffles belgas y french toast elaborados al momento con ingredientes puros',
    icon: 'Cake',
    printStation: 'kitchen'
  },
  {
    id: 'cat-especiales',
    name: 'Especial del Fin de Semana',
    description: 'Creaciones tradicionales de edición especial y sabor de fiesta',
    icon: 'Star',
    printStation: 'kitchen'
  },
  {
    id: 'cat-tacos',
    name: 'Tacos de Guisado',
    description: 'Taco de guisado del día en tortilla de maíz',
    icon: 'UtensilsCrossed',
    printStation: 'kitchen'
  },
  {
    id: 'cat-chai',
    name: 'Bebidas & Especialidades Chai',
    description: 'Infusiones especiadas con cardamomo, canela, jengibre y blends de autor',
    icon: 'Coffee',
    printStation: 'bar'
  },
  {
    id: 'cat-cafeteria',
    name: 'Cafetería Clásica',
    description: 'Granos de especialidad de Chiapas y Veracruz con tueste medio y extracción perfecta',
    icon: 'Coffee',
    printStation: 'bar'
  },
  {
    id: 'cat-frios',
    name: 'Fríos & Lattes Fríos',
    description: 'Café y lattes con hielo; en el restaurante vaso de 400 ml, para llevar 16 oz',
    icon: 'Coffee',
    printStation: 'bar'
  },
  {
    id: 'cat-frappes',
    name: 'Frappés',
    description: 'Nuestros sabores, en frappé',
    icon: 'Coffee',
    printStation: 'bar'
  },
  {
    id: 'cat-bebidas-frescas',
    name: 'Bebidas Frescas',
    description: 'Limonadas, naranjadas y agua del día, 400 ml',
    icon: 'Coffee',
    printStation: 'bar'
  },
  {
    id: 'cat-refrescos',
    name: 'Refrescos',
    description: 'Coca-Cola y Coca-Cola Zero de 600 ml',
    icon: 'Coffee',
    printStation: 'bar'
  }
];

export const INITIAL_PRODUCTS: Product[] = [];

export const INITIAL_INVENTORY: InventoryItem[] = [
  // Harinas & Masas (ej. Saco 1kg rinde 6 waffles)
  {
    id: 'inv-harina-trigo',
    name: 'Harina de Trigo Especial Repostería',
    category: 'Harinas & Masas',
    unit: 'kg',
    currentStock: 18.0,
    minStock: 5.0,
    costPerUnit: 28.0,
    packageType: 'saco',
    packageCost: 28.0,
    packageContent: 1000,
    packageUnit: 'gr',
    yieldPercent: 100,
    realCostPerUnit: 0.028
  },
  // Panadería (ej. Caja / Paquete de 16 rebanadas para 8 sandwiches)
  {
    id: 'inv-pan-caja-madre',
    name: 'Pan de Caja Rústico Masa Madre',
    category: 'Panadería',
    unit: 'rebanada',
    currentStock: 128,
    minStock: 32,
    costPerUnit: 3.50,
    packageType: 'caja',
    packageCost: 56.0,
    packageContent: 16,
    packageUnit: 'rebanada',
    yieldPercent: 100,
    realCostPerUnit: 3.50
  },
  {
    id: 'inv-baguette',
    name: 'Baguettes Artesanales Frescas',
    category: 'Panadería',
    unit: 'pza',
    currentStock: 45,
    minStock: 10,
    costPerUnit: 18.0,
    packageType: 'paquete',
    packageCost: 18.0,
    packageContent: 1,
    packageUnit: 'pza',
    yieldPercent: 100,
    realCostPerUnit: 18.0
  },
  // Lácteos & Huevos (ej. Cono de huevo 30 pzas, Garrafa de leche 4L)
  {
    id: 'inv-huevo-organico',
    name: 'Huevo Orgánico Libre Pastoreo',
    category: 'Lácteos & Huevos',
    unit: 'pza',
    currentStock: 90,
    minStock: 30,
    costPerUnit: 3.17,
    packageType: 'cono',
    packageCost: 95.0,
    packageContent: 30,
    packageUnit: 'pza',
    yieldPercent: 100,
    realCostPerUnit: 3.17
  },
  {
    id: 'inv-leche-entera',
    name: 'Leche Entera Granjas Locales',
    category: 'Lácteos & Bebidas',
    unit: 'lt',
    currentStock: 24.0,
    minStock: 8.0,
    costPerUnit: 27.50,
    packageType: 'garrafa',
    packageCost: 110.0,
    packageContent: 4000,
    packageUnit: 'ml',
    yieldPercent: 100,
    realCostPerUnit: 0.0275
  },
  {
    id: 'inv-leche-avena',
    name: 'Leche de Avena Edición Barista',
    category: 'Lácteos & Bebidas',
    unit: 'lt',
    currentStock: 30.0,
    minStock: 10.0,
    costPerUnit: 48.0,
    packageType: 'bote',
    packageCost: 48.0,
    packageContent: 1000,
    packageUnit: 'ml',
    yieldPercent: 98,
    realCostPerUnit: 0.049
  },
  {
    id: 'inv-mantequilla',
    name: 'Mantequilla Pura de Vaca Sin Sal',
    category: 'Lácteos & Huevos',
    unit: 'kg',
    currentStock: 8.0,
    minStock: 2.0,
    costPerUnit: 160.0,
    packageType: 'saco',
    packageCost: 160.0,
    packageContent: 1000,
    packageUnit: 'gr',
    yieldPercent: 100,
    realCostPerUnit: 0.160
  },
  {
    id: 'inv-queso-manchego',
    name: 'Queso Manchego Curado Regional',
    category: 'Lácteos & Huevos',
    unit: 'kg',
    currentStock: 12.0,
    minStock: 3.0,
    costPerUnit: 180.0,
    packageType: 'saco',
    packageCost: 180.0,
    packageContent: 1000,
    packageUnit: 'gr',
    yieldPercent: 100,
    realCostPerUnit: 0.180
  },
  {
    id: 'inv-queso-fresco',
    name: 'Queso Fresco Hidrocálido',
    category: 'Lácteos & Huevos',
    unit: 'kg',
    currentStock: 15.0,
    minStock: 4.0,
    costPerUnit: 120.0,
    packageType: 'saco',
    packageCost: 120.0,
    packageContent: 1000,
    packageUnit: 'gr',
    yieldPercent: 100,
    realCostPerUnit: 0.120
  },
  // Cafetería & Polvos de Sabores (Botes de 1kg, Bolsas de 1kg)
  {
    id: 'inv-polvo-chai',
    name: 'Polvo Chai Blend Especias Tradicional',
    category: 'Cafetería & Polvos',
    unit: 'kg',
    currentStock: 7.0,
    minStock: 2.0,
    costPerUnit: 320.0,
    packageType: 'bote',
    packageCost: 320.0,
    packageContent: 1000,
    packageUnit: 'gr',
    yieldPercent: 100,
    realCostPerUnit: 0.320
  },
  {
    id: 'inv-polvo-vainilla',
    name: 'Polvo Base Vainilla Francesa Frappé',
    category: 'Cafetería & Polvos',
    unit: 'kg',
    currentStock: 6.0,
    minStock: 2.0,
    costPerUnit: 290.0,
    packageType: 'bote',
    packageCost: 290.0,
    packageContent: 1000,
    packageUnit: 'gr',
    yieldPercent: 100,
    realCostPerUnit: 0.290
  },
  {
    id: 'inv-cafe-chiapas',
    name: 'Café en Grano Especialidad Chiapas',
    category: 'Cafetería & Polvos',
    unit: 'kg',
    currentStock: 22.0,
    minStock: 5.0,
    costPerUnit: 280.0,
    packageType: 'bolsa',
    packageCost: 280.0,
    packageContent: 1000,
    packageUnit: 'gr',
    yieldPercent: 98,
    realCostPerUnit: 0.286
  },
  // Frutas & Verduras (con Merma real calculada)
  {
    id: 'inv-fresa',
    name: 'Fresa Fresca de Selección',
    category: 'Frutas & Verduras',
    unit: 'kg',
    currentStock: 14.0,
    minStock: 4.0,
    costPerUnit: 70.0,
    packageType: 'caja',
    packageCost: 140.0,
    packageContent: 2000,
    packageUnit: 'gr',
    yieldPercent: 85, // 15% merma por hojas y desinfección
    realCostPerUnit: 0.082
  },
  {
    id: 'inv-platano',
    name: 'Plátano Tabasco Maduro',
    category: 'Frutas & Verduras',
    unit: 'kg',
    currentStock: 12.0,
    minStock: 3.0,
    costPerUnit: 24.0,
    packageType: 'kg',
    packageCost: 24.0,
    packageContent: 1000,
    packageUnit: 'gr',
    yieldPercent: 68, // 32% merma de cáscara
    realCostPerUnit: 0.035
  },
  {
    id: 'inv-aguacate',
    name: 'Aguacate Hass Michoacán',
    category: 'Frutas & Verduras',
    unit: 'kg',
    currentStock: 18.0,
    minStock: 5.0,
    costPerUnit: 75.0,
    packageType: 'kg',
    packageCost: 75.0,
    packageContent: 1000,
    packageUnit: 'gr',
    yieldPercent: 75, // 25% merma por cáscara y hueso
    realCostPerUnit: 0.100
  },
  {
    id: 'inv-jitomate',
    name: 'Jitomate Saladette Maduro',
    category: 'Frutas & Verduras',
    unit: 'kg',
    currentStock: 16.0,
    minStock: 4.0,
    costPerUnit: 32.0,
    packageType: 'kg',
    packageCost: 32.0,
    packageContent: 1000,
    packageUnit: 'gr',
    yieldPercent: 90,
    realCostPerUnit: 0.035
  },
  {
    id: 'inv-cebolla-morada',
    name: 'Cebolla Morada Dulce',
    category: 'Frutas & Verduras',
    unit: 'kg',
    currentStock: 10.0,
    minStock: 2.0,
    costPerUnit: 28.0,
    packageType: 'kg',
    packageCost: 28.0,
    packageContent: 1000,
    packageUnit: 'gr',
    yieldPercent: 88,
    realCostPerUnit: 0.032
  },
  // Proteínas & Charcutería
  {
    id: 'inv-pollo',
    name: 'Pechuga de Pollo Fresca',
    category: 'Proteínas',
    unit: 'kg',
    currentStock: 25.0,
    minStock: 6.0,
    costPerUnit: 110.0,
    packageType: 'kg',
    packageCost: 110.0,
    packageContent: 1000,
    packageUnit: 'gr',
    yieldPercent: 85, // 15% merma tras cocción y deshebrado
    realCostPerUnit: 0.129
  },
  {
    id: 'inv-jamon-serrano',
    name: 'Jamón Serrano Curado',
    category: 'Proteínas',
    unit: 'kg',
    currentStock: 8.0,
    minStock: 2.0,
    costPerUnit: 320.0,
    packageType: 'paquete',
    packageCost: 160.0,
    packageContent: 500,
    packageUnit: 'gr',
    yieldPercent: 100,
    realCostPerUnit: 0.320
  },
  // Abarrotes, Salsas & Dulces
  {
    id: 'inv-totopos',
    name: 'Totopos Maíz Criollo Horneado',
    category: 'Abarrotes & Totopos',
    unit: 'kg',
    currentStock: 35.0,
    minStock: 8.0,
    costPerUnit: 60.0,
    packageType: 'bolsa',
    packageCost: 150.0,
    packageContent: 2500,
    packageUnit: 'gr',
    yieldPercent: 100,
    realCostPerUnit: 0.060
  },
  {
    id: 'inv-salsa-verde',
    name: 'Salsa Verde Tatemada Artesanal',
    category: 'Salsas',
    unit: 'lt',
    currentStock: 28.0,
    minStock: 8.0,
    costPerUnit: 35.0,
    packageType: 'garrafa',
    packageCost: 140.0,
    packageContent: 4000,
    packageUnit: 'ml',
    yieldPercent: 95,
    realCostPerUnit: 0.037
  },
  {
    id: 'inv-miel-maple',
    name: 'Miel Maple & Abeja Pura',
    category: 'Dulces & Jarabes',
    unit: 'lt',
    currentStock: 10.0,
    minStock: 3.0,
    costPerUnit: 145.0,
    packageType: 'bote',
    packageCost: 145.0,
    packageContent: 1000,
    packageUnit: 'ml',
    yieldPercent: 100,
    realCostPerUnit: 0.145
  },
  {
    id: 'inv-empaque',
    name: 'Empaque Biodegradable & Servilleta Kraft',
    category: 'Empaques',
    unit: 'pza',
    currentStock: 300,
    minStock: 80,
    costPerUnit: 3.50,
    packageType: 'caja',
    packageCost: 350.0,
    packageContent: 100,
    packageUnit: 'pza',
    yieldPercent: 100,
    realCostPerUnit: 3.50
  }
];

export const INITIAL_RECIPES: RecipeBOM[] = [
  { id: 'bom-1', productId: 'p-josefa-ortiz', inventoryItemId: 'inv-totopos', quantityRequired: 0.100, yieldPercentage: 100 },
  { id: 'bom-2', productId: 'p-josefa-ortiz', inventoryItemId: 'inv-pollo', quantityRequired: 0.120, yieldPercentage: 85 },
  { id: 'bom-3', productId: 'p-josefa-ortiz', inventoryItemId: 'inv-salsa-verde', quantityRequired: 0.180, yieldPercentage: 95 },
  { id: 'bom-4', productId: 'p-josefa-ortiz', inventoryItemId: 'inv-queso-fresco', quantityRequired: 0.030, yieldPercentage: 100 },
  { id: 'bom-5', productId: 'p-frida-kahlo', inventoryItemId: 'inv-pan-caja-madre', quantityRequired: 2, yieldPercentage: 100 },
  { id: 'bom-6', productId: 'p-frida-kahlo', inventoryItemId: 'inv-jamon-serrano', quantityRequired: 0.050, yieldPercentage: 100 },
  { id: 'bom-7', productId: 'p-frida-kahlo', inventoryItemId: 'inv-queso-manchego', quantityRequired: 0.040, yieldPercentage: 100 },
  { id: 'bom-8', productId: 'p-frida-kahlo', inventoryItemId: 'inv-aguacate', quantityRequired: 0.050, yieldPercentage: 75 },
  { id: 'bom-9', productId: 'p-leonora-carrington', inventoryItemId: 'inv-harina-trigo', quantityRequired: 0.167, yieldPercentage: 100 },
  { id: 'bom-10', productId: 'p-leonora-carrington', inventoryItemId: 'inv-huevo-organico', quantityRequired: 1, yieldPercentage: 100 },
  { id: 'bom-11', productId: 'p-leonora-carrington', inventoryItemId: 'inv-leche-entera', quantityRequired: 0.150, yieldPercentage: 100 },
  { id: 'bom-12', productId: 'p-consuelo-velazquez', inventoryItemId: 'inv-polvo-chai', quantityRequired: 0.025, yieldPercentage: 100 },
  { id: 'bom-13', productId: 'p-consuelo-velazquez', inventoryItemId: 'inv-leche-entera', quantityRequired: 0.250, yieldPercentage: 100 },
  { id: 'bom-14', productId: 'p-cappuccino', inventoryItemId: 'inv-cafe-chiapas', quantityRequired: 0.018, yieldPercentage: 98 },
  { id: 'bom-15', productId: 'p-cappuccino', inventoryItemId: 'inv-leche-entera', quantityRequired: 0.220, yieldPercentage: 100 }
];

export const SAMPLE_COSTING_SHEET: CostingSheet = {
  productId: 'p-josefa-ortiz',
  productName: 'Josefa Ortiz de Domínguez (Chilaquiles Verdes con Pollo)',
  ingredients: [
    { name: 'Totopos de Maíz Criollo Horneados', quantity: 0.100, unit: 'kg', grossCost: 60.00, yieldPercent: 100, realCost: 60.00, netAmount: 6.00 },
    { name: 'Pechuga de Pollo Deshebrada', quantity: 0.120, unit: 'kg', grossCost: 110.00, yieldPercent: 85, realCost: 129.41, netAmount: 15.53 },
    { name: 'Salsa Verde Tatemada', quantity: 0.180, unit: 'lt', grossCost: 35.00, yieldPercent: 95, realCost: 36.84, netAmount: 6.63 },
    { name: 'Queso Fresco Regional', quantity: 0.030, unit: 'kg', grossCost: 120.00, yieldPercent: 100, realCost: 120.00, netAmount: 3.60 },
    { name: 'Frijoles Refritos de la Casa', quantity: 0.080, unit: 'kg', grossCost: 28.00, yieldPercent: 100, realCost: 28.00, netAmount: 2.24 },
    { name: 'Cebolla Morada y Crema', quantity: 0.025, unit: 'kg', grossCost: 40.00, yieldPercent: 90, realCost: 44.44, netAmount: 1.11 }
  ],
  packagingCost: 0.00,
  unforeseenCost: 0.39,
  totalCost: 35.50,
  targetFoodCostPercent: 28,
  suggestedPriceNoTax: 126.78,
  suggestedPriceFinal: 145.00
};

export const CULTURAL_PILLARS: CulturalPillar[] = [
  {
    id: 'cp-deshilado',
    title: 'El Deshilado de Aguascalientes',
    subtitle: 'Patrimonio Textil e Iconografía Artesanal',
    historicalPeriod: 'Tradición Siglo XIX - Presente',
    description: 'Técnica artesanal de bordado geométrico y calado de telas transmitida por generaciones de mujeres hidrocálidas. Inspira la gráfica digital y el diseño Boho Chic de Domenica Brunch.',
    imageUrl: 'https://images.unsplash.com/photo-1606744888344-493238951221?auto=format&fit=crop&w=800&q=80',
    tag: 'Artesanía & Textil'
  },
  {
    id: 'cp-dolores-castro',
    title: 'Dolores Castro Varela',
    subtitle: '1923 – 2022 | Gran Poetisa y Ensayista Hidrocálida',
    historicalPeriod: 'Premio Nacional de Ciencias y Artes',
    description: 'Fundamento lírico del concepto. Fragmentos de su poesía adornan el espacio físico del patio y la pantalla de confirmación de órdenes de la Web App.',
    quote: '"¿Qué es el tiempo sino una luz intacta donde respiran los sueños y la memoria?"',
    imageUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=800&q=80',
    tag: 'Literatura & Poesía'
  },
  {
    id: 'cp-anita-brenner',
    title: 'Anita Brenner',
    subtitle: '1905 – 1974 | Antropóloga e Historiadora del Arte',
    historicalPeriod: 'Difusión Internacional del Arte Mexicano',
    description: 'Nacida en Aguascalientes, figura clave para proyectar la plástica y las tradiciones mexicanas en el mundo. Inspira la museografía y estética del patio gastronómico.',
    imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80',
    tag: 'Arte & Cultura'
  },
  {
    id: 'cp-maria-elena',
    title: 'María Elena Cardona Velasco',
    subtitle: 'Creadora de la Coreografía de "La Pelea de Gallos"',
    historicalPeriod: 'Feria Nacional de San Marcos 1962',
    description: 'Creadora en 1962 del baile representativo e icónico de la Feria de San Marcos, preservando el folclore y la identidad viva del estado.',
    imageUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=800&q=80',
    tag: 'Danza & Folclore'
  },
  {
    id: 'cp-lideres',
    title: 'Dolores Jiménez y María del Carmen Martín del Campo',
    subtitle: 'Pioneras en Revolución y Servicio Público',
    historicalPeriod: 'Primera Alcaldesa del Municipio de Aguascalientes',
    description: 'Legado de liderazgo femenino de Aguascalientes que da fuerza a Domenica Brunch como una empresa familiar fundada por mujeres emprendedoras.',
    imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
    tag: 'Liderazgo & Sociedad'
  }
];
