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
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  // ==========================================
  // 1. CHILAQUILES
  // ==========================================
  {
    id: 'p-josefa-ortiz',
    categoryId: 'cat-chilaquiles',
    name: 'Josefa Ortiz de Domínguez',
    description: 'Inspirados en la tradición, fuerza y liderazgo insurgente. Totopos horneados en salsa verde tatemada, crema, queso fresco, cebolla morada y frijoles refritos. Elige tu proteína: Huevo / Pollo.',
    price: 145,
    cost: 35.50,
    imageUrl: 'https://images.unsplash.com/photo-1640719028782-9334b08227a2?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    engineeringCategory: 'Estrella',
    optionGroups: [
      {
        id: 'og-proteina',
        name: 'Elige tu Proteína',
        required: true,
        options: [
          { id: 'opt-pollo', name: 'Pechuga de Pollo Deshebrada (120g)', priceExtra: 0 },
          { id: 'opt-huevo', name: '2 Huevos Orgánicos al Gusto', priceExtra: 0 },
          { id: 'opt-mixto', name: 'Mixto (Pollo + 1 Huevo Estrellado)', priceExtra: 20 }
        ]
      },
      {
        id: 'og-extras-chilaquiles',
        name: 'Personalización & Extras',
        required: false,
        maxSelection: 3,
        options: [
          { id: 'opt-aguacate', name: 'Extra Aguacate Hass (50g)', priceExtra: 25 },
          { id: 'opt-queso-extra', name: 'Extra Queso Fresco', priceExtra: 15 },
          { id: 'opt-frijoles-extra', name: 'Porción Extra Frijoles Refritos', priceExtra: 20 }
        ]
      }
    ]
  },
  {
    id: 'p-leona-vicario',
    categoryId: 'cat-chilaquiles',
    name: 'Leona Vicario',
    description: 'Carácter e ímpetu. Totopos horneados en salsa cremosa de chipotle, crema, queso fresco, cebolla morada y frijoles refritos. Elige tu proteína: Huevo / Pollo.',
    price: 150,
    cost: 37.20,
    imageUrl: 'https://images.unsplash.com/photo-1599789197514-47270cd526b4?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    engineeringCategory: 'Estrella',
    optionGroups: [
      {
        id: 'og-proteina',
        name: 'Elige tu Proteína',
        required: true,
        options: [
          { id: 'opt-pollo', name: 'Pechuga de Pollo Deshebrada (120g)', priceExtra: 0 },
          { id: 'opt-huevo', name: '2 Huevos Orgánicos al Gusto', priceExtra: 0 },
          { id: 'opt-mixto', name: 'Mixto (Pollo + 1 Huevo Estrellado)', priceExtra: 20 }
        ]
      },
      {
        id: 'og-extras-chilaquiles',
        name: 'Extras Gourmet',
        required: false,
        maxSelection: 2,
        options: [
          { id: 'opt-aguacate', name: 'Extra Aguacate Hass (50g)', priceExtra: 25 },
          { id: 'opt-gratinado', name: 'Gratinado con Queso Manchego', priceExtra: 25 }
        ]
      }
    ]
  },
  {
    id: 'p-sor-juana',
    categoryId: 'cat-chilaquiles',
    name: 'Sor Juana Inés de la Cruz',
    description: 'Dualidad y equilibrio. Totopos horneados mitad salsa verde y mitad salsa roja, dos huevos estrellados, crema, queso fresco y frijoles refritos.',
    price: 155,
    cost: 38.00,
    imageUrl: 'https://images.unsplash.com/photo-1613514785940-daed07799d9b?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    engineeringCategory: 'Estrella',
    optionGroups: [
      {
        id: 'og-termino-huevo',
        name: 'Término de los Huevos',
        required: true,
        options: [
          { id: 'opt-tiernos', name: 'Huevos Tiernos (Yema líquida)', priceExtra: 0 },
          { id: 'opt-bien-cocidos', name: 'Huevos Bien Cocidos (Yema dura)', priceExtra: 0 },
          { id: 'opt-revueltos', name: 'Huevos Revueltos', priceExtra: 0 }
        ]
      }
    ]
  },
  {
    id: 'p-carmen-serdan',
    categoryId: 'cat-chilaquiles',
    name: 'Carmen Serdán',
    description: 'Ligera pero combatiente. Totopos horneados con pollo a la plancha, queso panela, aguacate, crema ligera y brotes frescos.',
    price: 160,
    cost: 41.50,
    imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    engineeringCategory: 'Caballo de Batalla'
  },

  // ==========================================
  // 2. SANDWICHES
  // ==========================================
  {
    id: 'p-frida-kahlo',
    categoryId: 'cat-sandwiches',
    name: 'Frida Kahlo',
    description: 'Intensa, colorida y llena de matices. Pan artesanal de masa madre con jamón serrano, queso manchego curado, aguacate, jitomate y arúgula fresca.',
    price: 165,
    cost: 44.50,
    originalCost: 41.00,
    packagingCost: 3.50,
    indirectCostPercent: 5.0,
    imageUrl: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    engineeringCategory: 'Estrella',
    recipe: [
      {
        id: 'rec-fk-1',
        inventoryItemId: 'inv-pan-caja-madre',
        ingredientName: 'Pan de Caja Rústico Masa Madre',
        quantity: 2,
        unit: 'rebanada',
        batchYieldInfo: { batchQuantity: 1, batchUnit: 'caja', portionsProduced: 8 },
        notes: '2 rebanadas por sandwich (1 caja de 16 rinde 8 sandwiches)'
      },
      {
        id: 'rec-fk-2',
        inventoryItemId: 'inv-jamon-serrano',
        ingredientName: 'Jamón Serrano Curado',
        quantity: 50,
        unit: 'gr'
      },
      {
        id: 'rec-fk-3',
        inventoryItemId: 'inv-queso-manchego',
        ingredientName: 'Queso Manchego Curado Regional',
        quantity: 40,
        unit: 'gr'
      },
      {
        id: 'rec-fk-4',
        inventoryItemId: 'inv-aguacate',
        ingredientName: 'Aguacate Hass Michoacán',
        quantity: 50,
        unit: 'gr',
        yieldPercent: 75,
        notes: '75% rendimiento por merma de hueso y piel'
      },
      {
        id: 'rec-fk-5',
        inventoryItemId: 'inv-jitomate',
        ingredientName: 'Jitomate Saladette Maduro',
        quantity: 40,
        unit: 'gr',
        yieldPercent: 90
      }
    ],
    originalRecipe: [
      {
        id: 'rec-fk-orig-1',
        inventoryItemId: 'inv-pan-caja-madre',
        ingredientName: 'Pan de Caja Rústico Masa Madre',
        quantity: 2,
        unit: 'rebanada',
        batchYieldInfo: { batchQuantity: 1, batchUnit: 'caja', portionsProduced: 8 }
      },
      {
        id: 'rec-fk-orig-2',
        inventoryItemId: 'inv-jamon-serrano',
        ingredientName: 'Jamón Serrano Curado',
        quantity: 40,
        unit: 'gr'
      },
      {
        id: 'rec-fk-orig-3',
        inventoryItemId: 'inv-queso-manchego',
        ingredientName: 'Queso Manchego Curado Regional',
        quantity: 35,
        unit: 'gr'
      },
      {
        id: 'rec-fk-orig-4',
        inventoryItemId: 'inv-aguacate',
        ingredientName: 'Aguacate Hass Michoacán',
        quantity: 40,
        unit: 'gr',
        yieldPercent: 75
      }
    ]
  },
  {
    id: 'p-dolores-del-rio',
    categoryId: 'cat-sandwiches',
    name: 'Dolores del Río',
    description: 'Elegancia clásica. Pan artesanal con pechuga de pollo a la plancha, queso cheddar, tocino crujiente, lechuga, jitomate y aderezo artesanal.',
    price: 150,
    cost: 42.00,
    imageUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    engineeringCategory: 'Caballo de Batalla'
  },
  {
    id: 'p-elvia-carrillo',
    categoryId: 'cat-sandwiches',
    name: 'Elvia Carrillo Puerto',
    description: 'Bienestar y balance. Pan integral multicereal con pollo a la plancha, espinaca baby, queso panela, aguacate y aderezo de yogurt a la hierbabuena.',
    price: 145,
    cost: 38.50,
    imageUrl: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    engineeringCategory: 'Estrella'
  },

  // ==========================================
  // 3. BAGUETTES
  // ==========================================
  {
    id: 'p-carlota-belgica',
    categoryId: 'cat-baguettes',
    name: 'Carlota de Bélgica',
    description: 'Sofisticación europea. Baguette artesanal con jamón serrano, queso manchego, arúgula, jitomate y aceite de oliva extra virgen.',
    price: 160,
    cost: 45.00,
    imageUrl: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    engineeringCategory: 'Rompecabezas'
  },
  {
    id: 'p-matilde-montoya',
    categoryId: 'cat-baguettes',
    name: 'Matilde Montoya',
    description: 'Precisión, calidez y sustancia. Baguette artesanal con pollo a la plancha, queso gratinado, lechuga fresca, jitomate y cebolla morada.',
    price: 145,
    cost: 39.00,
    imageUrl: 'https://images.unsplash.com/photo-1621852004158-f3bc188ace2d?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    engineeringCategory: 'Caballo de Batalla'
  },

  // ==========================================
  // 4. TOASTS
  // ==========================================
  {
    id: 'p-rosario-castellanos',
    categoryId: 'cat-toasts',
    name: 'Rosario Castellanos',
    description: 'Pensamiento profundo y honesto. Pan de masa madre tostado con cremoso de aguacate, huevo pochado, queso feta y hojuelas de chile seco.',
    price: 135,
    cost: 33.00,
    imageUrl: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    engineeringCategory: 'Estrella',
    optionGroups: [
      {
        id: 'og-huevo-poche',
        name: 'Término del Pochado',
        required: true,
        options: [
          { id: 'opt-tierno', name: 'Poché Tierno (Yema cremosa)', priceExtra: 0 },
          { id: 'opt-firme', name: 'Poché Firme', priceExtra: 0 }
        ]
      }
    ]
  },
  {
    id: 'p-nahui-olin',
    categoryId: 'cat-toasts',
    name: 'Nahui Olin',
    description: 'Vanguardista y libre. Pan de masa madre tostado con queso crema suave, jamón serrano, arúgula y miel de abeja pura.',
    price: 145,
    cost: 36.00,
    imageUrl: 'https://images.unsplash.com/photo-1588137378633-dea1336ce1e2?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    engineeringCategory: 'Estrella'
  },

  // ==========================================
  // 5. ENSALADAS & BOWLS
  // ==========================================
  {
    id: 'p-antonieta-rivas',
    categoryId: 'cat-ensaladas',
    name: 'Antonieta Rivas Mercado',
    description: 'Combinación estructurada e inspiradora. Mix de lechugas, pollo a la plancha, garbanzo sazonado, pepino, jitomate, aguacate y aderezo de yogurt.',
    price: 140,
    cost: 34.00,
    imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    engineeringCategory: 'Caballo de Batalla'
  },
  {
    id: 'p-amalia-hernandez',
    categoryId: 'cat-ensaladas',
    name: 'Amalia Hernández',
    description: 'Movimiento, color y ritmo. Mix de hojas verdes, queso panela, nuez garapiñada, arándanos, manzana fuji y vinagreta de miel y mostaza.',
    price: 135,
    cost: 32.50,
    imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    engineeringCategory: 'Estrella'
  },

  // ==========================================
  // 6. DULCES & REPOSTERÍA
  // ==========================================
  {
    id: 'p-las-adelitas-hotcakes',
    categoryId: 'cat-hotcakes',
    name: 'Las Adelitas',
    description: 'Pequeñas, valientes y siempre juntas. Mini hotcakes esponjosos, con mantequilla, miel de maple sin azúcar, fresas, plátano y azúcar glass.',
    price: 115,
    cost: 0,
    imageUrl: '/assets/menu/las-adelitas.jpg',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    optionGroups: [
      {
        id: 'og-adelitas-fruta',
        name: 'Agrega fruta (hasta 2)',
        required: false,
        maxSelection: 2,
        options: [
          { id: 'opt-adelitas-kiwi', name: 'Kiwi', priceExtra: 0 },
          { id: 'opt-adelitas-arandanos', name: 'Arándanos', priceExtra: 0 },
          { id: 'opt-adelitas-nuez', name: 'Nuez', priceExtra: 0 },
          { id: 'opt-adelitas-coco', name: 'Coco rallado', priceExtra: 0 }
        ]
      },
      {
        id: 'og-adelitas-topping',
        name: 'Agrega un topping',
        required: false,
        maxSelection: 1,
        options: [
          { id: 'opt-adelitas-chocolate', name: 'Chocolate H', priceExtra: 0 },
          { id: 'opt-adelitas-lechera', name: 'Lechera', priceExtra: 0 },
          { id: 'opt-adelitas-cajeta', name: 'Cajeta', priceExtra: 0 }
        ]
      }
    ]
  },
  {
    id: 'p-maria-izquierdo',
    categoryId: 'cat-dulces',
    name: 'María Izquierdo',
    description: 'Colorida y tradicional. Tres hot cakes con mantequilla de la casa, plátano fresco y miel maple pura.',
    price: 125,
    cost: 28.00,
    imageUrl: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    engineeringCategory: 'Estrella'
  },
  {
    id: 'p-guadalupe-amor',
    categoryId: 'cat-dulces',
    name: 'Guadalupe Amor',
    description: 'Audaz y contemporánea. Hot cakes de harina de almendra con yogurt griego, frutos rojos y miel de agave orgánica.',
    price: 145,
    cost: 35.00,
    imageUrl: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    engineeringCategory: 'Estrella'
  },
  {
    id: 'p-leonora-carrington',
    categoryId: 'cat-dulces',
    name: 'Leonora Carrington (Waffles Belgas)',
    description: 'Surrealista y rica. Waffle belga doradito con frutos rojos, crema batida artesanal y miel maple.',
    price: 135,
    cost: 29.80,
    originalCost: 27.50,
    packagingCost: 3.50,
    indirectCostPercent: 5.0,
    imageUrl: 'https://images.unsplash.com/photo-1562376552-0d160a2f238d?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    engineeringCategory: 'Estrella',
    recipe: [
      {
        id: 'rec-wfl-1',
        inventoryItemId: 'inv-harina-trigo',
        ingredientName: 'Harina de Trigo Especial Repostería',
        quantity: 166.7,
        unit: 'gr',
        batchYieldInfo: { batchQuantity: 1, batchUnit: 'kg', portionsProduced: 6 },
        notes: '166.7g por waffle (1 kg de harina rinde 6 waffles)'
      },
      {
        id: 'rec-wfl-2',
        inventoryItemId: 'inv-huevo-organico',
        ingredientName: 'Huevo Orgánico Libre Pastoreo',
        quantity: 1,
        unit: 'pza'
      },
      {
        id: 'rec-wfl-3',
        inventoryItemId: 'inv-leche-entera',
        ingredientName: 'Leche Entera Granjas Locales',
        quantity: 150,
        unit: 'ml'
      },
      {
        id: 'rec-wfl-4',
        inventoryItemId: 'inv-mantequilla',
        ingredientName: 'Mantequilla Pura de Vaca Sin Sal',
        quantity: 25,
        unit: 'gr'
      },
      {
        id: 'rec-wfl-5',
        inventoryItemId: 'inv-fresa',
        ingredientName: 'Fresa Fresca de Selección',
        quantity: 60,
        unit: 'gr',
        yieldPercent: 85,
        notes: '85% aprovechamiento por merma de hojas y lavado'
      },
      {
        id: 'rec-wfl-6',
        inventoryItemId: 'inv-platano',
        ingredientName: 'Plátano Tabasco Maduro',
        quantity: 40,
        unit: 'gr',
        yieldPercent: 68,
        notes: '68% aprovechamiento por merma de cáscara'
      },
      {
        id: 'rec-wfl-7',
        inventoryItemId: 'inv-miel-maple',
        ingredientName: 'Miel Maple & Abeja Pura',
        quantity: 30,
        unit: 'ml'
      }
    ],
    originalRecipe: [
      {
        id: 'rec-wfl-orig-1',
        inventoryItemId: 'inv-harina-trigo',
        ingredientName: 'Harina de Trigo Especial Repostería',
        quantity: 166.7,
        unit: 'gr',
        batchYieldInfo: { batchQuantity: 1, batchUnit: 'kg', portionsProduced: 6 }
      },
      {
        id: 'rec-wfl-orig-2',
        inventoryItemId: 'inv-huevo-organico',
        ingredientName: 'Huevo Orgánico Libre Pastoreo',
        quantity: 1,
        unit: 'pza'
      },
      {
        id: 'rec-wfl-orig-3',
        inventoryItemId: 'inv-leche-entera',
        ingredientName: 'Leche Entera Granjas Locales',
        quantity: 150,
        unit: 'ml'
      },
      {
        id: 'rec-wfl-orig-4',
        inventoryItemId: 'inv-mantequilla',
        ingredientName: 'Mantequilla Pura de Vaca Sin Sal',
        quantity: 20,
        unit: 'gr'
      },
      {
        id: 'rec-wfl-orig-5',
        inventoryItemId: 'inv-fresa',
        ingredientName: 'Fresa Fresca de Selección',
        quantity: 50,
        unit: 'gr',
        yieldPercent: 85
      },
      {
        id: 'rec-wfl-orig-6',
        inventoryItemId: 'inv-miel-maple',
        ingredientName: 'Miel Maple & Abeja Pura',
        quantity: 25,
        unit: 'ml'
      }
    ]
  },
  {
    id: 'p-victoria-doria',
    categoryId: 'cat-dulces',
    name: 'Victoria Doria',
    description: 'Clásica y reconfortante. French toast con pan brioche artesanal, canela, frutos rojos y azúcar glass.',
    price: 135,
    cost: 30.50,
    imageUrl: 'https://images.unsplash.com/photo-1484723091739-00a097e8f929?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    engineeringCategory: 'Caballo de Batalla'
  },

  // ==========================================
  // 7. ESPECIAL DEL FIN DE SEMANA
  // ==========================================
  {
    id: 'p-las-adelitas',
    categoryId: 'cat-especiales',
    name: 'Juana Gallo',
    description: 'Sabor de tradición, fuerza e historia. Tres quesabirrias de res en tortilla de maíz nixtamalizado con queso gratinado, consomé, cebolla, cilantro y limón.',
    price: 165,
    cost: 48.00,
    imageUrl: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'kitchen',
    area_destino: 'cocina',
    engineeringCategory: 'Estrella'
  },

  // ==========================================
  // 8. BEBIDAS & ESPECIALIDADES CHAI
  // ==========================================
  {
    id: 'p-consuelo-velazquez',
    categoryId: 'cat-chai',
    name: 'Consuelo Velázquez (Chai Tradicional)',
    description: 'Infusión especiada con cardamomo, canela, jengibre y clavo, con leche a tu elección.',
    price: 75,
    cost: 15.00,
    imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'bar',
    area_destino: 'barra',
    engineeringCategory: 'Estrella',
    optionGroups: [
      {
        id: 'og-leche-chai',
        name: 'Tipo de Leche',
        required: true,
        options: [
          { id: 'opt-entera', name: 'Leche Entera / Deslactosada', priceExtra: 0 },
          { id: 'opt-avena', name: 'Leche de Avena Barista', priceExtra: 15 },
          { id: 'opt-almendra', name: 'Leche de Almendra', priceExtra: 12 },
          { id: 'opt-soya', name: 'Leche de Soya', priceExtra: 10 }
        ]
      },
      {
        id: 'og-temp-chai',
        name: 'Temperatura',
        required: true,
        options: [
          { id: 'opt-caliente', name: 'Caliente (Vaporizado)', priceExtra: 0 },
          { id: 'opt-frio', name: 'Iced / Con Hielo', priceExtra: 5 },
          { id: 'opt-frappe', name: 'Frappé', priceExtra: 10 }
        ]
      }
    ]
  },
  {
    id: 'p-eulalia-guzman',
    categoryId: 'cat-chai',
    name: 'Eulalia Guzmán (Vanilla & Honey Chai)',
    description: 'Chai suave con vainilla natural y miel de abeja orgánica.',
    price: 80,
    cost: 17.00,
    imageUrl: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'bar',
    area_destino: 'barra',
    engineeringCategory: 'Estrella',
    optionGroups: [
      {
        id: 'og-leche-chai',
        name: 'Tipo de Leche',
        required: true,
        options: [
          { id: 'opt-entera', name: 'Leche Entera / Deslactosada', priceExtra: 0 },
          { id: 'opt-avena', name: 'Leche de Avena Barista', priceExtra: 15 },
          { id: 'opt-almendra', name: 'Leche de Almendra', priceExtra: 12 }
        ]
      }
    ]
  },
  {
    id: 'p-eulalia-carrillo',
    categoryId: 'cat-chai',
    name: 'Eulalia Carrillo (Dirty Chai)',
    description: 'Chai especiado con un shot de espresso de especialidad.',
    price: 85,
    cost: 18.50,
    imageUrl: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'bar',
    area_destino: 'barra',
    engineeringCategory: 'Estrella'
  },
  {
    id: 'p-graciela-iturbide',
    categoryId: 'cat-chai',
    name: 'Graciela Iturbide (Golden Matcha Chai)',
    description: 'Fusión de té verde matcha con especias de Chai y leche vegetal.',
    price: 85,
    cost: 20.00,
    imageUrl: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'bar',
    area_destino: 'barra',
    engineeringCategory: 'Estrella'
  },

  // ==========================================
  // 9. CAFETERÍA CLÁSICA
  // ==========================================
  {
    id: 'p-espresso',
    categoryId: 'cat-cafeteria',
    name: 'Espresso Sencillo / Doble',
    description: 'Extracción pura de café de especialidad de altura Chiapas con notas achocolatadas y densa crema.',
    price: 40,
    cost: 8.00,
    imageUrl: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'bar',
    area_destino: 'cafeteria',
    engineeringCategory: 'Caballo de Batalla',
    optionGroups: [
      {
        id: 'og-shot',
        name: 'Extracción',
        required: true,
        options: [
          { id: 'opt-sencillo', name: 'Espresso Sencillo (30ml)', priceExtra: 0 },
          { id: 'opt-doble', name: 'Espresso Doble (60ml)', priceExtra: 10 }
        ]
      }
    ]
  },
  {
    id: 'p-americano',
    categoryId: 'cat-cafeteria',
    name: 'Americano',
    description: 'Doble shot de espresso de especialidad rebajado con agua caliente a 92°C.',
    price: 45,
    cost: 9.00,
    imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'bar',
    area_destino: 'cafeteria',
    engineeringCategory: 'Caballo de Batalla'
  },
  {
    id: 'p-cortado',
    categoryId: 'cat-cafeteria',
    name: 'Cortado',
    description: 'Espresso doble cortado en partes iguales con leche vaporizada a textura sedosa.',
    price: 50,
    cost: 11.00,
    imageUrl: 'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'bar',
    area_destino: 'cafeteria',
    engineeringCategory: 'Estrella'
  },
  {
    id: 'p-cappuccino',
    categoryId: 'cat-cafeteria',
    name: 'Cappuccino',
    description: 'Espresso con un balance clásico de leche vaporizada y abundante espuma aterciopelada.',
    price: 60,
    cost: 13.50,
    imageUrl: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'bar',
    area_destino: 'cafeteria',
    engineeringCategory: 'Estrella'
  },
  {
    id: 'p-latte',
    categoryId: 'cat-cafeteria',
    name: 'Latte',
    description: 'Café de especialidad con leche cremosa vaporizada y fino arte latte.',
    price: 60,
    cost: 14.00,
    imageUrl: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'bar',
    area_destino: 'cafeteria',
    engineeringCategory: 'Estrella'
  },
  {
    id: 'p-flat-white',
    categoryId: 'cat-cafeteria',
    name: 'Flat White',
    description: 'Doble ristretto intenso cubierto con una fina y sedosa capa de microespuma.',
    price: 60,
    cost: 14.00,
    imageUrl: 'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'bar',
    area_destino: 'cafeteria',
    engineeringCategory: 'Rompecabezas'
  },
  {
    id: 'p-mocha',
    categoryId: 'cat-cafeteria',
    name: 'Mocha',
    description: 'Espresso doble combinado con chocolate semiamargo mexicano artesanal y leche vaporizada.',
    price: 68,
    cost: 16.50,
    imageUrl: 'https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?auto=format&fit=crop&w=800&q=80',
    isActive: true,
    station: 'bar',
    area_destino: 'cafeteria',
    engineeringCategory: 'Estrella'
  }
];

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
