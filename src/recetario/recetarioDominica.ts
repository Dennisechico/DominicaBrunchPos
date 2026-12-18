// Recetario de Dominica Brunch (generado desde la hoja "Recetario y costeo").
// Cantidades por porción servida. Los costos salen de los insumos de abajo:
// si cambia un precio en Insumos, el costo del platillo se recalcula solo.

export interface RecetarioInsumo {
  id: string;
  name: string;
  unit: 'gr' | 'ml' | 'pza';
  packageContent: number;
  packageCost: number;
  yieldPercent: number;
  category: string;
  missingPrice: boolean;
}

export interface RecetarioLinea {
  insumoId: string;
  ingredientName: string;
  quantity: number;
  unit: 'gr' | 'ml' | 'pza';
}

export interface RecetarioProducto {
  sku: string;
  name: string;
  matchNames: string[];
  categoryId: string;
  price: number;
  station: 'kitchen' | 'bar';
  area_destino: 'cocina' | 'barra';
  note: string;
  description?: string;
  recipe: RecetarioLinea[];
  proteinExtras: boolean;
  milkOptions: boolean;
  shotExtra: boolean;
}

export const RECETARIO_VERSION = '2026-12-18';

export const RECETARIO_INSUMOS: RecetarioInsumo[] = [
  {
    "id": "inv-rec-totopos",
    "name": "Totopos",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 90,
    "yieldPercent": 100,
    "category": "Panadería & Masas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-salsa-verde-tatemada-preparada",
    "name": "Salsa verde tatemada (preparada)",
    "unit": "ml",
    "packageContent": 1000,
    "packageCost": 45,
    "yieldPercent": 100,
    "category": "Salsas & Preparados",
    "missingPrice": false
  },
  {
    "id": "inv-rec-salsa-cremosa-de-chipotle-preparada",
    "name": "Salsa cremosa de chipotle (preparada)",
    "unit": "ml",
    "packageContent": 1000,
    "packageCost": 75,
    "yieldPercent": 100,
    "category": "Salsas & Preparados",
    "missingPrice": false
  },
  {
    "id": "inv-rec-salsa-roja-preparada",
    "name": "Salsa roja (preparada)",
    "unit": "ml",
    "packageContent": 1000,
    "packageCost": 55,
    "yieldPercent": 100,
    "category": "Salsas & Preparados",
    "missingPrice": false
  },
  {
    "id": "inv-rec-crema",
    "name": "Crema",
    "unit": "ml",
    "packageContent": 1000,
    "packageCost": 85,
    "yieldPercent": 100,
    "category": "Lácteos",
    "missingPrice": false
  },
  {
    "id": "inv-rec-crema-ligera",
    "name": "Crema ligera",
    "unit": "ml",
    "packageContent": 1000,
    "packageCost": 80,
    "yieldPercent": 100,
    "category": "Lácteos",
    "missingPrice": false
  },
  {
    "id": "inv-rec-queso-adobera",
    "name": "Queso adobera",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 145,
    "yieldPercent": 100,
    "category": "Lácteos",
    "missingPrice": false
  },
  {
    "id": "inv-rec-queso-panela",
    "name": "Queso panela",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 120,
    "yieldPercent": 100,
    "category": "Lácteos",
    "missingPrice": false
  },
  {
    "id": "inv-rec-cebolla-morada",
    "name": "Cebolla morada",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 24,
    "yieldPercent": 90,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-cebolla-blanca",
    "name": "Cebolla blanca",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 18,
    "yieldPercent": 90,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-cebolla-caramelizada-preparada",
    "name": "Cebolla caramelizada (preparada)",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 40,
    "yieldPercent": 100,
    "category": "Salsas & Preparados",
    "missingPrice": false
  },
  {
    "id": "inv-rec-frijoles-refritos",
    "name": "Frijoles refritos",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 35,
    "yieldPercent": 100,
    "category": "Salsas & Preparados",
    "missingPrice": false
  },
  {
    "id": "inv-rec-huevo",
    "name": "Huevo",
    "unit": "pza",
    "packageContent": 16,
    "packageCost": 41,
    "yieldPercent": 100,
    "category": "Proteínas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-pechuga-de-pollo",
    "name": "Pechuga de pollo",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 170,
    "yieldPercent": 75,
    "category": "Proteínas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-chistorra",
    "name": "Chistorra",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 140,
    "yieldPercent": 85,
    "category": "Proteínas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-diezmillo",
    "name": "Diezmillo",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 240,
    "yieldPercent": 75,
    "category": "Proteínas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-jamon-serrano",
    "name": "Jamón serrano",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 760,
    "yieldPercent": 100,
    "category": "Proteínas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-jamon-ahumado",
    "name": "Jamón ahumado",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 200,
    "yieldPercent": 100,
    "category": "Proteínas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-tocino",
    "name": "Tocino",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 200,
    "yieldPercent": 50,
    "category": "Proteínas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-baguette",
    "name": "Baguette",
    "unit": "pza",
    "packageContent": 1,
    "packageCost": 8,
    "yieldPercent": 100,
    "category": "Panadería & Masas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-pan-artesanal-porcion",
    "name": "Pan artesanal (porción)",
    "unit": "pza",
    "packageContent": 1,
    "packageCost": 17.84,
    "yieldPercent": 100,
    "category": "Panadería & Masas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-aguacate",
    "name": "Aguacate",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 37,
    "yieldPercent": 65,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-jitomate",
    "name": "Jitomate",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 67.5,
    "yieldPercent": 90,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-jitomate-cherry",
    "name": "Jitomate cherry",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 55,
    "yieldPercent": 95,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-lechuga",
    "name": "Lechuga",
    "unit": "gr",
    "packageContent": 454,
    "packageCost": 35,
    "yieldPercent": 95,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-arugula",
    "name": "Arúgula",
    "unit": "gr",
    "packageContent": 200,
    "packageCost": 60,
    "yieldPercent": 95,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-espinaca",
    "name": "Espinaca",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 49,
    "yieldPercent": 95,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-pepino",
    "name": "Pepino",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 15,
    "yieldPercent": 85,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-pera",
    "name": "Pera",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 60,
    "yieldPercent": 85,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-aceite-de-oliva",
    "name": "Aceite de oliva",
    "unit": "ml",
    "packageContent": 5000,
    "packageCost": 550,
    "yieldPercent": 100,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-aderezo-de-la-casa-preparado",
    "name": "Aderezo de la casa (preparado)",
    "unit": "ml",
    "packageContent": 1000,
    "packageCost": 0,
    "yieldPercent": 100,
    "category": "Salsas & Preparados",
    "missingPrice": true
  },
  {
    "id": "inv-rec-vinagreta-balsamica-con-miel-preparada",
    "name": "Vinagreta balsámica con miel (preparada)",
    "unit": "ml",
    "packageContent": 1000,
    "packageCost": 0,
    "yieldPercent": 100,
    "category": "Salsas & Preparados",
    "missingPrice": true
  },
  {
    "id": "inv-rec-mezcla-para-hotcakes-y-waffles",
    "name": "Mezcla para hotcakes y waffles",
    "unit": "pza",
    "packageContent": 5,
    "packageCost": 83.65,
    "yieldPercent": 100,
    "category": "Panadería & Masas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-mezcla-de-brownie-waffle",
    "name": "Mezcla de brownie (waffle)",
    "unit": "pza",
    "packageContent": 5,
    "packageCost": 95.23,
    "yieldPercent": 100,
    "category": "Panadería & Masas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-mantequilla",
    "name": "Mantequilla",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 0,
    "yieldPercent": 100,
    "category": "Lácteos",
    "missingPrice": true
  },
  {
    "id": "inv-rec-azucar-glass",
    "name": "Azúcar glass",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 0,
    "yieldPercent": 100,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": true
  },
  {
    "id": "inv-rec-canela-molida",
    "name": "Canela molida",
    "unit": "gr",
    "packageContent": 100,
    "packageCost": 15.8,
    "yieldPercent": 100,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-platano",
    "name": "Plátano",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 15.5,
    "yieldPercent": 70,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-fresas",
    "name": "Fresas",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 55,
    "yieldPercent": 90,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-kiwi",
    "name": "Kiwi",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 125,
    "yieldPercent": 80,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-nuez",
    "name": "Nuez",
    "unit": "gr",
    "packageContent": 907,
    "packageCost": 240,
    "yieldPercent": 100,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-coco-rallado",
    "name": "Coco rallado",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 95,
    "yieldPercent": 100,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-arandanos",
    "name": "Arándanos",
    "unit": "gr",
    "packageContent": 1200,
    "packageCost": 110,
    "yieldPercent": 100,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-lechera",
    "name": "Lechera",
    "unit": "gr",
    "packageContent": 900,
    "packageCost": 61.38,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-miel-de-maple",
    "name": "Miel de maple",
    "unit": "ml",
    "packageContent": 1200,
    "packageCost": 69.5,
    "yieldPercent": 100,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-chocolate-hershey-s-jarabe",
    "name": "Chocolate Hershey's (jarabe)",
    "unit": "gr",
    "packageContent": 3400,
    "packageCost": 278.25,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-tortilla-de-maiz",
    "name": "Tortilla de maíz",
    "unit": "pza",
    "packageContent": 15,
    "packageCost": 28,
    "yieldPercent": 100,
    "category": "Panadería & Masas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-birria-de-res-preparada",
    "name": "Birria de res (preparada)",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 650,
    "yieldPercent": 100,
    "category": "Proteínas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-consome-de-birria",
    "name": "Consomé de birria",
    "unit": "ml",
    "packageContent": 1000,
    "packageCost": 0,
    "yieldPercent": 100,
    "category": "Proteínas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-cilantro",
    "name": "Cilantro",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 0,
    "yieldPercent": 70,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": true
  },
  {
    "id": "inv-rec-limon",
    "name": "Limón",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 20,
    "yieldPercent": 100,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-naranja",
    "name": "Naranja",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 13,
    "yieldPercent": 100,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-guisado-del-dia",
    "name": "Guisado del día",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 0,
    "yieldPercent": 100,
    "category": "Proteínas",
    "missingPrice": true
  },
  {
    "id": "inv-rec-cafe-en-grano",
    "name": "Café en grano",
    "unit": "gr",
    "packageContent": 8000,
    "packageCost": 2341,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-leche-entera",
    "name": "Leche entera",
    "unit": "ml",
    "packageContent": 12000,
    "packageCost": 370.32,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-leche-vegetal",
    "name": "Leche vegetal",
    "unit": "ml",
    "packageContent": 5676,
    "packageCost": 194.37,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-matcha",
    "name": "Matcha",
    "unit": "gr",
    "packageContent": 1590,
    "packageCost": 767,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-taro-en-polvo",
    "name": "Taro en polvo",
    "unit": "gr",
    "packageContent": 1590,
    "packageCost": 767,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-chai-en-polvo",
    "name": "Chai en polvo",
    "unit": "gr",
    "packageContent": 700,
    "packageCost": 419,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-jarabe-saborizado",
    "name": "Jarabe saborizado",
    "unit": "ml",
    "packageContent": 750,
    "packageCost": 0,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": true
  },
  {
    "id": "inv-rec-azucar",
    "name": "Azúcar",
    "unit": "gr",
    "packageContent": 1000,
    "packageCost": 27.5,
    "yieldPercent": 100,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-agua-mineral",
    "name": "Agua mineral",
    "unit": "ml",
    "packageContent": 16000,
    "packageCost": 147.3,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-spring-mix-organico-earthbound",
    "name": "Spring mix orgánico (Earthbound)",
    "unit": "gr",
    "packageContent": 454,
    "packageCost": 98,
    "yieldPercent": 95,
    "category": "Frutas, Verduras & Abarrotes",
    "missingPrice": false
  },
  {
    "id": "inv-rec-leche-deslactosada",
    "name": "Leche deslactosada",
    "unit": "ml",
    "packageContent": 12000,
    "packageCost": 366.23,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-agua-de-jamaica-concentrado",
    "name": "Agua de jamaica (concentrado)",
    "unit": "ml",
    "packageContent": 5000,
    "packageCost": 394.86,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-agua-de-horchata-concentrado",
    "name": "Agua de horchata (concentrado)",
    "unit": "ml",
    "packageContent": 3700,
    "packageCost": 259,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-coca-cola-zero-600-ml",
    "name": "Coca-Cola Zero 600 ml",
    "unit": "pza",
    "packageContent": 12,
    "packageCost": 235.28,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-coca-cola-600-ml",
    "name": "Coca-Cola 600 ml",
    "unit": "pza",
    "packageContent": 24,
    "packageCost": 472.62,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-polvo-chocolate-blanco",
    "name": "Polvo chocolate blanco",
    "unit": "gr",
    "packageContent": 1300,
    "packageCost": 314,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-polvo-chocolate-mexicano",
    "name": "Polvo chocolate mexicano",
    "unit": "gr",
    "packageContent": 1300,
    "packageCost": 387,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-polvo-mocha",
    "name": "Polvo mocha",
    "unit": "gr",
    "packageContent": 1590,
    "packageCost": 705,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-polvo-caramelo",
    "name": "Polvo caramelo",
    "unit": "gr",
    "packageContent": 1590,
    "packageCost": 705,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-polvo-coco",
    "name": "Polvo coco",
    "unit": "gr",
    "packageContent": 1590,
    "packageCost": 767,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-vaso-papel-12-oz",
    "name": "Vaso papel 12 oz",
    "unit": "pza",
    "packageContent": 50,
    "packageCost": 68.32,
    "yieldPercent": 100,
    "category": "Empaques",
    "missingPrice": false
  },
  {
    "id": "inv-rec-vaso-papel-16-oz",
    "name": "Vaso papel 16 oz",
    "unit": "pza",
    "packageContent": 50,
    "packageCost": 81.13,
    "yieldPercent": 100,
    "category": "Empaques",
    "missingPrice": false
  },
  {
    "id": "inv-rec-tapa-negra-10-20-oz",
    "name": "Tapa negra 10-20 oz",
    "unit": "pza",
    "packageContent": 50,
    "packageCost": 48.14,
    "yieldPercent": 100,
    "category": "Empaques",
    "missingPrice": false
  },
  {
    "id": "inv-rec-agua-purificada-garrafon",
    "name": "Agua purificada (garrafón)",
    "unit": "ml",
    "packageContent": 20000,
    "packageCost": 45,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  },
  {
    "id": "inv-rec-saborizante-para-agua",
    "name": "Saborizante para agua",
    "unit": "ml",
    "packageContent": 1000,
    "packageCost": 140,
    "yieldPercent": 100,
    "category": "Barra & Bebidas",
    "missingPrice": false
  }
];

export const RECETARIO_PRODUCTOS: RecetarioProducto[] = [
  {
    "sku": "CHI-01",
    "name": "Josefa Ortiz de Domínguez",
    "matchNames": [
      "Josefa Ortiz de Domínguez"
    ],
    "categoryId": "cat-chilaquiles",
    "price": 145.0,
    "station": "kitchen",
    "area_destino": "cocina",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-totopos",
        "ingredientName": "Totopos",
        "quantity": 80.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-salsa-verde-tatemada-preparada",
        "ingredientName": "Salsa verde tatemada (preparada)",
        "quantity": 250.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-crema",
        "ingredientName": "Crema",
        "quantity": 30.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-queso-adobera",
        "ingredientName": "Queso adobera",
        "quantity": 30.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cebolla-morada",
        "ingredientName": "Cebolla morada",
        "quantity": 15.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-frijoles-refritos",
        "ingredientName": "Frijoles refritos",
        "quantity": 80.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-huevo",
        "ingredientName": "Huevo",
        "quantity": 2.0,
        "unit": "pza"
      }
    ],
    "proteinExtras": true,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "CHI-02",
    "name": "Leona Vicario",
    "matchNames": [
      "Leona Vicario"
    ],
    "categoryId": "cat-chilaquiles",
    "price": 150.0,
    "station": "kitchen",
    "area_destino": "cocina",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-totopos",
        "ingredientName": "Totopos",
        "quantity": 80.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-salsa-cremosa-de-chipotle-preparada",
        "ingredientName": "Salsa cremosa de chipotle (preparada)",
        "quantity": 250.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-crema",
        "ingredientName": "Crema",
        "quantity": 30.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-queso-adobera",
        "ingredientName": "Queso adobera",
        "quantity": 30.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cebolla-morada",
        "ingredientName": "Cebolla morada",
        "quantity": 15.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-frijoles-refritos",
        "ingredientName": "Frijoles refritos",
        "quantity": 80.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-huevo",
        "ingredientName": "Huevo",
        "quantity": 2.0,
        "unit": "pza"
      }
    ],
    "proteinExtras": true,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "CHI-03",
    "name": "Sor Juana Inés de la Cruz",
    "matchNames": [
      "Sor Juana Inés de la Cruz"
    ],
    "categoryId": "cat-chilaquiles",
    "price": 155.0,
    "station": "kitchen",
    "area_destino": "cocina",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-totopos",
        "ingredientName": "Totopos",
        "quantity": 80.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-salsa-verde-tatemada-preparada",
        "ingredientName": "Salsa verde tatemada (preparada)",
        "quantity": 125.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-salsa-roja-preparada",
        "ingredientName": "Salsa roja (preparada)",
        "quantity": 125.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-crema",
        "ingredientName": "Crema",
        "quantity": 30.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-queso-adobera",
        "ingredientName": "Queso adobera",
        "quantity": 30.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-frijoles-refritos",
        "ingredientName": "Frijoles refritos",
        "quantity": 80.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-huevo",
        "ingredientName": "Huevo",
        "quantity": 2.0,
        "unit": "pza"
      }
    ],
    "proteinExtras": true,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "CHI-04",
    "name": "Carmen Serdán",
    "matchNames": [
      "Carmen Serdán"
    ],
    "categoryId": "cat-chilaquiles",
    "price": 160.0,
    "station": "kitchen",
    "area_destino": "cocina",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-totopos",
        "ingredientName": "Totopos",
        "quantity": 80.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-salsa-verde-tatemada-preparada",
        "ingredientName": "Salsa verde tatemada (preparada)",
        "quantity": 250.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-pechuga-de-pollo",
        "ingredientName": "Pechuga de pollo",
        "quantity": 100.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-queso-panela",
        "ingredientName": "Queso panela",
        "quantity": 30.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-aguacate",
        "ingredientName": "Aguacate",
        "quantity": 50.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-crema-ligera",
        "ingredientName": "Crema ligera",
        "quantity": 30.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-huevo",
        "ingredientName": "Huevo",
        "quantity": 2.0,
        "unit": "pza"
      }
    ],
    "proteinExtras": true,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "BAG-01",
    "name": "Carlota de Bélgica",
    "matchNames": [
      "Carlota de Bélgica"
    ],
    "categoryId": "cat-baguettes",
    "price": 135.0,
    "station": "kitchen",
    "area_destino": "cocina",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-baguette",
        "ingredientName": "Baguette",
        "quantity": 1.0,
        "unit": "pza"
      },
      {
        "insumoId": "inv-rec-jamon-serrano",
        "ingredientName": "Jamón serrano",
        "quantity": 30.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-queso-adobera",
        "ingredientName": "Queso adobera",
        "quantity": 40.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-arugula",
        "ingredientName": "Arúgula",
        "quantity": 10.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-jitomate",
        "ingredientName": "Jitomate",
        "quantity": 40.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-aceite-de-oliva",
        "ingredientName": "Aceite de oliva",
        "quantity": 5.0,
        "unit": "ml"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "BAG-02",
    "name": "Matilde Montoya",
    "matchNames": [
      "Matilde Montoya"
    ],
    "categoryId": "cat-baguettes",
    "price": 125.0,
    "station": "kitchen",
    "area_destino": "cocina",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-baguette",
        "ingredientName": "Baguette",
        "quantity": 1.0,
        "unit": "pza"
      },
      {
        "insumoId": "inv-rec-pechuga-de-pollo",
        "ingredientName": "Pechuga de pollo",
        "quantity": 100.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-queso-adobera",
        "ingredientName": "Queso adobera",
        "quantity": 40.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-lechuga",
        "ingredientName": "Lechuga",
        "quantity": 20.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-jitomate",
        "ingredientName": "Jitomate",
        "quantity": 40.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cebolla-morada",
        "ingredientName": "Cebolla morada",
        "quantity": 15.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "SAN-01",
    "name": "Frida Kahlo",
    "matchNames": [
      "Frida Kahlo"
    ],
    "categoryId": "cat-sandwiches",
    "price": 145.0,
    "station": "kitchen",
    "area_destino": "cocina",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-pan-artesanal-porcion",
        "ingredientName": "Pan artesanal (porción)",
        "quantity": 1.0,
        "unit": "pza"
      },
      {
        "insumoId": "inv-rec-jamon-serrano",
        "ingredientName": "Jamón serrano",
        "quantity": 30.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-queso-adobera",
        "ingredientName": "Queso adobera",
        "quantity": 40.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-aguacate",
        "ingredientName": "Aguacate",
        "quantity": 35.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-pera",
        "ingredientName": "Pera",
        "quantity": 30.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-arugula",
        "ingredientName": "Arúgula",
        "quantity": 10.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "SAN-02",
    "name": "Dolores del Río",
    "matchNames": [
      "Dolores del Río"
    ],
    "categoryId": "cat-sandwiches",
    "price": 135.0,
    "station": "kitchen",
    "area_destino": "cocina",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-pan-artesanal-porcion",
        "ingredientName": "Pan artesanal (porción)",
        "quantity": 1.0,
        "unit": "pza"
      },
      {
        "insumoId": "inv-rec-pechuga-de-pollo",
        "ingredientName": "Pechuga de pollo",
        "quantity": 80.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-queso-adobera",
        "ingredientName": "Queso adobera",
        "quantity": 50.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-lechuga",
        "ingredientName": "Lechuga",
        "quantity": 20.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-jitomate",
        "ingredientName": "Jitomate",
        "quantity": 40.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-aguacate",
        "ingredientName": "Aguacate",
        "quantity": 35.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cebolla-caramelizada-preparada",
        "ingredientName": "Cebolla caramelizada (preparada)",
        "quantity": 25.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "SAN-03",
    "name": "Rosario Castellanos",
    "matchNames": [
      "Rosario Castellanos"
    ],
    "categoryId": "cat-sandwiches",
    "price": 130.0,
    "station": "kitchen",
    "area_destino": "cocina",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-pan-artesanal-porcion",
        "ingredientName": "Pan artesanal (porción)",
        "quantity": 1.0,
        "unit": "pza"
      },
      {
        "insumoId": "inv-rec-jamon-ahumado",
        "ingredientName": "Jamón ahumado",
        "quantity": 60.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-queso-panela",
        "ingredientName": "Queso panela",
        "quantity": 50.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-aguacate",
        "ingredientName": "Aguacate",
        "quantity": 35.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-espinaca",
        "ingredientName": "Espinaca",
        "quantity": 15.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-jitomate",
        "ingredientName": "Jitomate",
        "quantity": 40.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "SAN-04",
    "name": "María Izquierdo",
    "matchNames": [
      "María Izquierdo"
    ],
    "categoryId": "cat-sandwiches",
    "price": 135.0,
    "station": "kitchen",
    "area_destino": "cocina",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-pan-artesanal-porcion",
        "ingredientName": "Pan artesanal (porción)",
        "quantity": 1.0,
        "unit": "pza"
      },
      {
        "insumoId": "inv-rec-tocino",
        "ingredientName": "Tocino",
        "quantity": 40.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-queso-adobera",
        "ingredientName": "Queso adobera",
        "quantity": 50.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-lechuga",
        "ingredientName": "Lechuga",
        "quantity": 15.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-espinaca",
        "ingredientName": "Espinaca",
        "quantity": 15.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-jitomate",
        "ingredientName": "Jitomate",
        "quantity": 40.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-aguacate",
        "ingredientName": "Aguacate",
        "quantity": 35.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cebolla-caramelizada-preparada",
        "ingredientName": "Cebolla caramelizada (preparada)",
        "quantity": 25.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "SAN-05",
    "name": "Elena Garro",
    "matchNames": [
      "Elena Garro"
    ],
    "categoryId": "cat-sandwiches",
    "price": 140.0,
    "station": "kitchen",
    "area_destino": "cocina",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-pan-artesanal-porcion",
        "ingredientName": "Pan artesanal (porción)",
        "quantity": 1.0,
        "unit": "pza"
      },
      {
        "insumoId": "inv-rec-chistorra",
        "ingredientName": "Chistorra",
        "quantity": 80.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-queso-adobera",
        "ingredientName": "Queso adobera",
        "quantity": 50.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-lechuga",
        "ingredientName": "Lechuga",
        "quantity": 15.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-arugula",
        "ingredientName": "Arúgula",
        "quantity": 10.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-jitomate",
        "ingredientName": "Jitomate",
        "quantity": 40.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-aguacate",
        "ingredientName": "Aguacate",
        "quantity": 35.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cebolla-caramelizada-preparada",
        "ingredientName": "Cebolla caramelizada (preparada)",
        "quantity": 25.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "SAN-06",
    "name": "Antonieta Rivas Mercado",
    "matchNames": [
      "Antonieta Rivas Mercado"
    ],
    "categoryId": "cat-sandwiches",
    "price": 145.0,
    "station": "kitchen",
    "area_destino": "cocina",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-pan-artesanal-porcion",
        "ingredientName": "Pan artesanal (porción)",
        "quantity": 1.0,
        "unit": "pza"
      },
      {
        "insumoId": "inv-rec-diezmillo",
        "ingredientName": "Diezmillo",
        "quantity": 80.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-queso-adobera",
        "ingredientName": "Queso adobera",
        "quantity": 50.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-lechuga",
        "ingredientName": "Lechuga",
        "quantity": 15.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-arugula",
        "ingredientName": "Arúgula",
        "quantity": 10.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-jitomate",
        "ingredientName": "Jitomate",
        "quantity": 40.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-aguacate",
        "ingredientName": "Aguacate",
        "quantity": 35.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cebolla-caramelizada-preparada",
        "ingredientName": "Cebolla caramelizada (preparada)",
        "quantity": 25.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "WAF-01",
    "name": "Gertrudis Bocanegra",
    "matchNames": [
      "Gertrudis Bocanegra"
    ],
    "categoryId": "cat-hotcakes",
    "price": 120.0,
    "station": "kitchen",
    "area_destino": "cocina",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-mezcla-de-brownie-waffle",
        "ingredientName": "Mezcla de brownie (waffle)",
        "quantity": 1.0,
        "unit": "pza"
      },
      {
        "insumoId": "inv-rec-platano",
        "ingredientName": "Plátano",
        "quantity": 50.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-fresas",
        "ingredientName": "Fresas",
        "quantity": 50.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-nuez",
        "ingredientName": "Nuez",
        "quantity": 15.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-lechera",
        "ingredientName": "Lechera",
        "quantity": 20.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-azucar-glass",
        "ingredientName": "Azúcar glass",
        "quantity": 5.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "WAF-02",
    "name": "La Güera Rodríguez",
    "matchNames": [
      "La Güera Rodríguez"
    ],
    "categoryId": "cat-hotcakes",
    "price": 120.0,
    "station": "kitchen",
    "area_destino": "cocina",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-mezcla-para-hotcakes-y-waffles",
        "ingredientName": "Mezcla para hotcakes y waffles",
        "quantity": 1.0,
        "unit": "pza"
      },
      {
        "insumoId": "inv-rec-canela-molida",
        "ingredientName": "Canela molida",
        "quantity": 1.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-fresas",
        "ingredientName": "Fresas",
        "quantity": 60.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-miel-de-maple",
        "ingredientName": "Miel de maple",
        "quantity": 30.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-azucar-glass",
        "ingredientName": "Azúcar glass",
        "quantity": 5.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "HOT-01",
    "name": "Las Adelitas",
    "matchNames": [
      "Las Adelitas"
    ],
    "categoryId": "cat-hotcakes",
    "price": 115.0,
    "station": "kitchen",
    "area_destino": "cocina",
    "note": "Frutas, topping y líquido a elegir; costeado con la combinación más cara",
    "recipe": [
      {
        "insumoId": "inv-rec-mezcla-para-hotcakes-y-waffles",
        "ingredientName": "Mezcla para hotcakes y waffles",
        "quantity": 1.0,
        "unit": "pza"
      },
      {
        "insumoId": "inv-rec-mantequilla",
        "ingredientName": "Mantequilla",
        "quantity": 10.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-azucar-glass",
        "ingredientName": "Azúcar glass",
        "quantity": 5.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-fresas",
        "ingredientName": "Fresas",
        "quantity": 40.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-kiwi",
        "ingredientName": "Kiwi",
        "quantity": 40.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-nuez",
        "ingredientName": "Nuez",
        "quantity": 15.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-lechera",
        "ingredientName": "Lechera",
        "quantity": 20.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "QBI-01",
    "name": "Rita Pérez de Moreno",
    "matchNames": [
      "Quesabirrias Rita Pérez de Moreno",
      "Rita Pérez de Moreno",
      "Rita Pérez de Moreno (pieza)"
    ],
    "categoryId": "cat-especiales",
    "price": 55.0,
    "station": "kitchen",
    "area_destino": "cocina",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-tortilla-de-maiz",
        "ingredientName": "Tortilla de maíz",
        "quantity": 1.0,
        "unit": "pza"
      },
      {
        "insumoId": "inv-rec-birria-de-res-preparada",
        "ingredientName": "Birria de res (preparada)",
        "quantity": 25.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-queso-adobera",
        "ingredientName": "Queso adobera",
        "quantity": 20.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-consome-de-birria",
        "ingredientName": "Consomé de birria",
        "quantity": 80.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-cebolla-blanca",
        "ingredientName": "Cebolla blanca",
        "quantity": 5.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cilantro",
        "ingredientName": "Cilantro",
        "quantity": 2.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-limon",
        "ingredientName": "Limón",
        "quantity": 10.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false,
    "description": "Orgullo de Jalisco, con fuego y corazón.\nTortilla dorada en el consomé de la birria, rellena de birria de res deshebrada y queso fundido. Van con cebolla, cilantro, limón y un consomé caliente para remojar.\nPrecio por pieza. Solo viernes, sábado y domingo."
  },
  {
    "sku": "TAC-01",
    "name": "Juana Belén Gutiérrez",
    "matchNames": [
      "Juana Belén Gutiérrez",
      "Juana Belén Gutiérrez (taco)"
    ],
    "categoryId": "cat-tacos",
    "price": 18.0,
    "station": "kitchen",
    "area_destino": "cocina",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-tortilla-de-maiz",
        "ingredientName": "Tortilla de maíz",
        "quantity": 1.0,
        "unit": "pza"
      },
      {
        "insumoId": "inv-rec-guisado-del-dia",
        "ingredientName": "Guisado del día",
        "quantity": 60.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false,
    "description": "Del pueblo y para el pueblo; cada día una historia distinta.\nTaco de guisado del día en tortilla de maíz. Pregunta por el guisado de hoy.\nPrecio por taco."
  },
  {
    "sku": "ENS-01",
    "name": "Antonia Nava \"La Generala\"",
    "matchNames": [
      "Antonia Nava \"La Generala\""
    ],
    "categoryId": "cat-ensaladas",
    "price": 160.0,
    "station": "kitchen",
    "area_destino": "cocina",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-spring-mix-organico-earthbound",
        "ingredientName": "Spring mix orgánico (Earthbound)",
        "quantity": 80.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-pechuga-de-pollo",
        "ingredientName": "Pechuga de pollo",
        "quantity": 100.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-jitomate-cherry",
        "ingredientName": "Jitomate cherry",
        "quantity": 50.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-pepino",
        "ingredientName": "Pepino",
        "quantity": 40.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-aguacate",
        "ingredientName": "Aguacate",
        "quantity": 40.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-queso-panela",
        "ingredientName": "Queso panela",
        "quantity": 40.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-aderezo-de-la-casa-preparado",
        "ingredientName": "Aderezo de la casa (preparado)",
        "quantity": 40.0,
        "unit": "ml"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "ENS-02",
    "name": "Mariana Rodríguez del Toro",
    "matchNames": [
      "Mariana Rodríguez del Toro"
    ],
    "categoryId": "cat-ensaladas",
    "price": 165.0,
    "station": "kitchen",
    "area_destino": "cocina",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-spring-mix-organico-earthbound",
        "ingredientName": "Spring mix orgánico (Earthbound)",
        "quantity": 90.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-jamon-serrano",
        "ingredientName": "Jamón serrano",
        "quantity": 30.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-queso-panela",
        "ingredientName": "Queso panela",
        "quantity": 40.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-pera",
        "ingredientName": "Pera",
        "quantity": 40.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-fresas",
        "ingredientName": "Fresas",
        "quantity": 40.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-nuez",
        "ingredientName": "Nuez",
        "quantity": 15.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-vinagreta-balsamica-con-miel-preparada",
        "ingredientName": "Vinagreta balsámica con miel (preparada)",
        "quantity": 40.0,
        "unit": "ml"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "CAL-03-12",
    "name": "Dolores del Río (latte) · 12 oz",
    "matchNames": [
      "Dolores del Río (latte)"
    ],
    "categoryId": "cat-cafeteria",
    "price": 50.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar. Receta por confirmar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 265.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 9.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "CAL-03-16",
    "name": "Dolores del Río (latte) · 16 oz",
    "matchNames": [
      "Dolores del Río (latte)"
    ],
    "categoryId": "cat-cafeteria",
    "price": 60.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar. Receta por confirmar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 350.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "CAL-04-12",
    "name": "Laura Esquivel (mocha) · 12 oz",
    "matchNames": [
      "Laura Esquivel (mocha)"
    ],
    "categoryId": "cat-cafeteria",
    "price": 70.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 265.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-polvo-mocha",
        "ingredientName": "Polvo mocha",
        "quantity": 30.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 9.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "CAL-04-16",
    "name": "Laura Esquivel (mocha) · 16 oz",
    "matchNames": [
      "Laura Esquivel (mocha)"
    ],
    "categoryId": "cat-cafeteria",
    "price": 80.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 350.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-polvo-mocha",
        "ingredientName": "Polvo mocha",
        "quantity": 45.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "CAL-05-12",
    "name": "Silvia Pinal (caramel) · 12 oz",
    "matchNames": [
      "Silvia Pinal (caramel)"
    ],
    "categoryId": "cat-cafeteria",
    "price": 70.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 265.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-polvo-caramelo",
        "ingredientName": "Polvo caramelo",
        "quantity": 30.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 9.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "CAL-05-16",
    "name": "Silvia Pinal (caramel) · 16 oz",
    "matchNames": [
      "Silvia Pinal (caramel)"
    ],
    "categoryId": "cat-cafeteria",
    "price": 80.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 350.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-polvo-caramelo",
        "ingredientName": "Polvo caramelo",
        "quantity": 45.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "CAL-06-12",
    "name": "Frida Kahlo (latte de sabor) · 12 oz",
    "matchNames": [
      "Frida Kahlo (latte de sabor)"
    ],
    "categoryId": "cat-cafeteria",
    "price": 70.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar. Jarabe por confirmar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 265.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 9.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-jarabe-saborizado",
        "ingredientName": "Jarabe saborizado",
        "quantity": 20.0,
        "unit": "ml"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "CAL-06-16",
    "name": "Frida Kahlo (latte de sabor) · 16 oz",
    "matchNames": [
      "Frida Kahlo (latte de sabor)"
    ],
    "categoryId": "cat-cafeteria",
    "price": 80.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar. Jarabe por confirmar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 350.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-jarabe-saborizado",
        "ingredientName": "Jarabe saborizado",
        "quantity": 30.0,
        "unit": "ml"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "ESP-01-12",
    "name": "Remedios Varo (matcha) · 12 oz",
    "matchNames": [
      "Remedios Varo (matcha)"
    ],
    "categoryId": "cat-chai",
    "price": 70.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 265.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-matcha",
        "ingredientName": "Matcha",
        "quantity": 40.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": false
  },
  {
    "sku": "ESP-01-16",
    "name": "Remedios Varo (matcha) · 16 oz",
    "matchNames": [
      "Remedios Varo (matcha)"
    ],
    "categoryId": "cat-chai",
    "price": 80.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 360.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-matcha",
        "ingredientName": "Matcha",
        "quantity": 60.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": false
  },
  {
    "sku": "ESP-02-12",
    "name": "Leonora Carrington (taro) · 12 oz",
    "matchNames": [
      "Leonora Carrington (taro)"
    ],
    "categoryId": "cat-chai",
    "price": 65.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 265.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-taro-en-polvo",
        "ingredientName": "Taro en polvo",
        "quantity": 30.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": false
  },
  {
    "sku": "ESP-02-16",
    "name": "Leonora Carrington (taro) · 16 oz",
    "matchNames": [
      "Leonora Carrington (taro)"
    ],
    "categoryId": "cat-chai",
    "price": 75.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 350.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-taro-en-polvo",
        "ingredientName": "Taro en polvo",
        "quantity": 45.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": false
  },
  {
    "sku": "ESP-03-12",
    "name": "Nahui Olin (chai) · 12 oz",
    "matchNames": [
      "Nahui Olin (chai)"
    ],
    "categoryId": "cat-chai",
    "price": 65.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 265.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-chai-en-polvo",
        "ingredientName": "Chai en polvo",
        "quantity": 10.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": false
  },
  {
    "sku": "ESP-03-16",
    "name": "Nahui Olin (chai) · 16 oz",
    "matchNames": [
      "Nahui Olin (chai)"
    ],
    "categoryId": "cat-chai",
    "price": 75.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 350.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-chai-en-polvo",
        "ingredientName": "Chai en polvo",
        "quantity": 15.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": false
  },
  {
    "sku": "ESP-04-12",
    "name": "Lupe Vélez (dirty chai) · 12 oz",
    "matchNames": [
      "Lupe Vélez (dirty chai)"
    ],
    "categoryId": "cat-chai",
    "price": 70.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 265.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-chai-en-polvo",
        "ingredientName": "Chai en polvo",
        "quantity": 10.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 9.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "ESP-04-16",
    "name": "Lupe Vélez (dirty chai) · 16 oz",
    "matchNames": [
      "Lupe Vélez (dirty chai)"
    ],
    "categoryId": "cat-chai",
    "price": 80.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 350.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-chai-en-polvo",
        "ingredientName": "Chai en polvo",
        "quantity": 15.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "ESP-05-12",
    "name": "Consuelo (coco) · 12 oz",
    "matchNames": [
      "Consuelo (coco)"
    ],
    "categoryId": "cat-chai",
    "price": 70.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 265.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-polvo-coco",
        "ingredientName": "Polvo coco",
        "quantity": 30.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 9.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "ESP-05-16",
    "name": "Consuelo (coco) · 16 oz",
    "matchNames": [
      "Consuelo (coco)"
    ],
    "categoryId": "cat-chai",
    "price": 80.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 350.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-polvo-coco",
        "ingredientName": "Polvo coco",
        "quantity": 45.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "ESP-06-12",
    "name": "Nellie (chocolate blanco) · 12 oz",
    "matchNames": [
      "Nellie (chocolate blanco)"
    ],
    "categoryId": "cat-chai",
    "price": 65.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 265.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-polvo-chocolate-blanco",
        "ingredientName": "Polvo chocolate blanco",
        "quantity": 30.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 9.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "ESP-06-16",
    "name": "Nellie (chocolate blanco) · 16 oz",
    "matchNames": [
      "Nellie (chocolate blanco)"
    ],
    "categoryId": "cat-chai",
    "price": 75.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 350.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-polvo-chocolate-blanco",
        "ingredientName": "Polvo chocolate blanco",
        "quantity": 45.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "ESP-07-12",
    "name": "María Sabina (chocolate mexicano) · 12 oz",
    "matchNames": [
      "María Sabina (chocolate mexicano)"
    ],
    "categoryId": "cat-chai",
    "price": 65.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 265.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-polvo-chocolate-mexicano",
        "ingredientName": "Polvo chocolate mexicano",
        "quantity": 30.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 9.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "ESP-07-16",
    "name": "María Sabina (chocolate mexicano) · 16 oz",
    "matchNames": [
      "María Sabina (chocolate mexicano)"
    ],
    "categoryId": "cat-chai",
    "price": 75.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 350.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-polvo-chocolate-mexicano",
        "ingredientName": "Polvo chocolate mexicano",
        "quantity": 45.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "CAL-01-12",
    "name": "Margarita Maza (americano) · 12 oz",
    "matchNames": [
      "Margarita Maza (americano)"
    ],
    "categoryId": "cat-cafeteria",
    "price": 40.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": true
  },
  {
    "sku": "CAL-01-16",
    "name": "Margarita Maza (americano) · 16 oz",
    "matchNames": [
      "Margarita Maza (americano)"
    ],
    "categoryId": "cat-cafeteria",
    "price": 50.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar.",
    "recipe": [
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 27.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": true
  },
  {
    "sku": "CAL-02-12",
    "name": "María Félix (cappuccino) · 12 oz",
    "matchNames": [
      "María Félix (cappuccino)"
    ],
    "categoryId": "cat-cafeteria",
    "price": 50.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 140.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 9.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "CAL-02-16",
    "name": "María Félix (cappuccino) · 16 oz",
    "matchNames": [
      "María Félix (cappuccino)"
    ],
    "categoryId": "cat-cafeteria",
    "price": 60.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "16 oz solo para llevar. Receta por confirmar.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 190.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "FRI-01",
    "name": "Lola Beltrán (iced latte) · 16 oz / 400 ml",
    "matchNames": [
      "Lola Beltrán (iced latte)"
    ],
    "categoryId": "cat-frios",
    "price": 60.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 200.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "FRI-02",
    "name": "Juana Gallo (iced americano) · 16 oz / 400 ml",
    "matchNames": [
      "Juana Gallo (iced americano)"
    ],
    "categoryId": "cat-frios",
    "price": 55.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
    "recipe": [
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 27.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": true
  },
  {
    "sku": "LFR-01",
    "name": "Laura Esquivel frío (mocha) · 16 oz / 400 ml",
    "matchNames": [
      "Laura Esquivel frío (mocha)"
    ],
    "categoryId": "cat-frios",
    "price": 75.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 200.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-polvo-mocha",
        "ingredientName": "Polvo mocha",
        "quantity": 45.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "LFR-02",
    "name": "Silvia Pinal frío (caramel) · 16 oz / 400 ml",
    "matchNames": [
      "Silvia Pinal frío (caramel)"
    ],
    "categoryId": "cat-frios",
    "price": 75.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 200.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-polvo-caramelo",
        "ingredientName": "Polvo caramelo",
        "quantity": 45.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "LFR-03",
    "name": "Consuelo frío (coco) · 16 oz / 400 ml",
    "matchNames": [
      "Consuelo frío (coco)"
    ],
    "categoryId": "cat-frios",
    "price": 75.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 200.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-polvo-coco",
        "ingredientName": "Polvo coco",
        "quantity": 45.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "LFR-04",
    "name": "Nellie frío (chocolate blanco) · 16 oz / 400 ml",
    "matchNames": [
      "Nellie frío (chocolate blanco)"
    ],
    "categoryId": "cat-frios",
    "price": 75.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 200.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-polvo-chocolate-blanco",
        "ingredientName": "Polvo chocolate blanco",
        "quantity": 45.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "LFR-05",
    "name": "María Sabina frío (chocolate mexicano) · 16 oz / 400 ml",
    "matchNames": [
      "María Sabina frío (chocolate mexicano)"
    ],
    "categoryId": "cat-frios",
    "price": 75.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 200.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-polvo-chocolate-mexicano",
        "ingredientName": "Polvo chocolate mexicano",
        "quantity": 45.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "LFR-06",
    "name": "Leonora Carrington frío (taro) · 16 oz / 400 ml",
    "matchNames": [
      "Leonora Carrington frío (taro)"
    ],
    "categoryId": "cat-frios",
    "price": 75.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 200.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-taro-en-polvo",
        "ingredientName": "Taro en polvo",
        "quantity": 45.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": false
  },
  {
    "sku": "LFR-07",
    "name": "Remedios Varo frío (matcha) · 16 oz / 400 ml",
    "matchNames": [
      "Remedios Varo frío (matcha)"
    ],
    "categoryId": "cat-frios",
    "price": 80.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 200.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-matcha",
        "ingredientName": "Matcha",
        "quantity": 50.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": false
  },
  {
    "sku": "LFR-08",
    "name": "Nahui Olin frío (chai) · 16 oz / 400 ml",
    "matchNames": [
      "Nahui Olin frío (chai)"
    ],
    "categoryId": "cat-frios",
    "price": 75.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 200.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-chai-en-polvo",
        "ingredientName": "Chai en polvo",
        "quantity": 15.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": false
  },
  {
    "sku": "LFR-09",
    "name": "Lupe Vélez frío (dirty chai) · 16 oz / 400 ml",
    "matchNames": [
      "Lupe Vélez frío (dirty chai)"
    ],
    "categoryId": "cat-frios",
    "price": 75.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 200.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-chai-en-polvo",
        "ingredientName": "Chai en polvo",
        "quantity": 15.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": true,
    "shotExtra": true
  },
  {
    "sku": "FRA-01",
    "name": "Frappé chocolate blanco · 16 oz / 400 ml",
    "matchNames": [
      "Frappé chocolate blanco"
    ],
    "categoryId": "cat-frappes",
    "price": 80.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Para llevar 16 oz; restaurante vaso de 400 ml.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 240.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-polvo-chocolate-blanco",
        "ingredientName": "Polvo chocolate blanco",
        "quantity": 60.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-azucar",
        "ingredientName": "Azúcar",
        "quantity": 15.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "FRA-02",
    "name": "Frappé chocolate mexicano · 16 oz / 400 ml",
    "matchNames": [
      "Frappé chocolate mexicano"
    ],
    "categoryId": "cat-frappes",
    "price": 80.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Para llevar 16 oz; restaurante vaso de 400 ml.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 240.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-polvo-chocolate-mexicano",
        "ingredientName": "Polvo chocolate mexicano",
        "quantity": 60.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-azucar",
        "ingredientName": "Azúcar",
        "quantity": 15.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "FRA-03",
    "name": "Frappé chai · 16 oz / 400 ml",
    "matchNames": [
      "Frappé chai"
    ],
    "categoryId": "cat-frappes",
    "price": 80.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Para llevar 16 oz; restaurante vaso de 400 ml.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 240.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-chai-en-polvo",
        "ingredientName": "Chai en polvo",
        "quantity": 20.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-azucar",
        "ingredientName": "Azúcar",
        "quantity": 15.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "FRA-04",
    "name": "Frappé dirty chai · 16 oz / 400 ml",
    "matchNames": [
      "Frappé dirty chai"
    ],
    "categoryId": "cat-frappes",
    "price": 80.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Para llevar 16 oz; restaurante vaso de 400 ml.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 180.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-chai-en-polvo",
        "ingredientName": "Chai en polvo",
        "quantity": 20.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-azucar",
        "ingredientName": "Azúcar",
        "quantity": 15.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "FRA-05",
    "name": "Frappé matcha · 16 oz / 400 ml",
    "matchNames": [
      "Frappé matcha"
    ],
    "categoryId": "cat-frappes",
    "price": 85.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Para llevar 16 oz; restaurante vaso de 400 ml.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 240.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-matcha",
        "ingredientName": "Matcha",
        "quantity": 67.5,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "FRA-06",
    "name": "Frappé taro · 16 oz / 400 ml",
    "matchNames": [
      "Frappé taro"
    ],
    "categoryId": "cat-frappes",
    "price": 85.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Para llevar 16 oz; restaurante vaso de 400 ml.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 240.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-taro-en-polvo",
        "ingredientName": "Taro en polvo",
        "quantity": 60.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-azucar",
        "ingredientName": "Azúcar",
        "quantity": 15.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "FRA-07",
    "name": "Frappé mocha · 16 oz / 400 ml",
    "matchNames": [
      "Frappé mocha"
    ],
    "categoryId": "cat-frappes",
    "price": 85.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Para llevar 16 oz; restaurante vaso de 400 ml.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 180.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-polvo-mocha",
        "ingredientName": "Polvo mocha",
        "quantity": 60.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-azucar",
        "ingredientName": "Azúcar",
        "quantity": 15.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "FRA-08",
    "name": "Frappé caramel · 16 oz / 400 ml",
    "matchNames": [
      "Frappé caramel"
    ],
    "categoryId": "cat-frappes",
    "price": 85.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Para llevar 16 oz; restaurante vaso de 400 ml.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 180.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-polvo-caramelo",
        "ingredientName": "Polvo caramelo",
        "quantity": 60.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-azucar",
        "ingredientName": "Azúcar",
        "quantity": 15.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "FRA-09",
    "name": "Frappé coco · 16 oz / 400 ml",
    "matchNames": [
      "Frappé coco"
    ],
    "categoryId": "cat-frappes",
    "price": 85.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Para llevar 16 oz; restaurante vaso de 400 ml.",
    "recipe": [
      {
        "insumoId": "inv-rec-leche-entera",
        "ingredientName": "Leche entera",
        "quantity": 180.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-polvo-coco",
        "ingredientName": "Polvo coco",
        "quantity": 60.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-cafe-en-grano",
        "ingredientName": "Café en grano",
        "quantity": 18.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-azucar",
        "ingredientName": "Azúcar",
        "quantity": 15.0,
        "unit": "gr"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "FRE-01",
    "name": "Amalia Hernández (limonada natural) · 400 ml",
    "matchNames": [
      "Amalia Hernández (limonada natural)"
    ],
    "categoryId": "cat-bebidas-frescas",
    "price": 45.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "2 limones pequeños.",
    "recipe": [
      {
        "insumoId": "inv-rec-limon",
        "ingredientName": "Limón",
        "quantity": 60.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-agua-purificada-garrafon",
        "ingredientName": "Agua purificada (garrafón)",
        "quantity": 400.0,
        "unit": "ml"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "FRE-02",
    "name": "Amalia Hernández (limonada mineral) · 400 ml",
    "matchNames": [
      "Amalia Hernández (limonada mineral)"
    ],
    "categoryId": "cat-bebidas-frescas",
    "price": 45.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "2 limones pequeños.",
    "recipe": [
      {
        "insumoId": "inv-rec-limon",
        "ingredientName": "Limón",
        "quantity": 60.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-agua-mineral",
        "ingredientName": "Agua mineral",
        "quantity": 400.0,
        "unit": "ml"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "FRE-03",
    "name": "Elvia Carrillo Puerto (naranjada natural) · 400 ml",
    "matchNames": [
      "Elvia Carrillo Puerto (naranjada natural)"
    ],
    "categoryId": "cat-bebidas-frescas",
    "price": 45.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Receta por confirmar.",
    "recipe": [
      {
        "insumoId": "inv-rec-naranja",
        "ingredientName": "Naranja",
        "quantity": 400.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-agua-purificada-garrafon",
        "ingredientName": "Agua purificada (garrafón)",
        "quantity": 200.0,
        "unit": "ml"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "FRE-04",
    "name": "Elvia Carrillo Puerto (naranjada mineral) · 400 ml",
    "matchNames": [
      "Elvia Carrillo Puerto (naranjada mineral)"
    ],
    "categoryId": "cat-bebidas-frescas",
    "price": 45.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Receta por confirmar.",
    "recipe": [
      {
        "insumoId": "inv-rec-naranja",
        "ingredientName": "Naranja",
        "quantity": 400.0,
        "unit": "gr"
      },
      {
        "insumoId": "inv-rec-agua-mineral",
        "ingredientName": "Agua mineral",
        "quantity": 200.0,
        "unit": "ml"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "FRE-05",
    "name": "Hermila Galindo (agua de sabor) · 400 ml",
    "matchNames": [
      "Hermila Galindo (agua de sabor)"
    ],
    "categoryId": "cat-bebidas-frescas",
    "price": 35.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "Sabor del día; si es jamaica u horchata, cambiar concentrado.",
    "recipe": [
      {
        "insumoId": "inv-rec-saborizante-para-agua",
        "ingredientName": "Saborizante para agua",
        "quantity": 20.0,
        "unit": "ml"
      },
      {
        "insumoId": "inv-rec-agua-purificada-garrafon",
        "ingredientName": "Agua purificada (garrafón)",
        "quantity": 380.0,
        "unit": "ml"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "REF-01",
    "name": "Coca-Cola 600 ml",
    "matchNames": [
      "Coca-Cola 600 ml"
    ],
    "categoryId": "cat-refrescos",
    "price": 25.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-coca-cola-600-ml",
        "ingredientName": "Coca-Cola 600 ml",
        "quantity": 1.0,
        "unit": "pza"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  },
  {
    "sku": "REF-02",
    "name": "Coca-Cola Zero 600 ml",
    "matchNames": [
      "Coca-Cola Zero 600 ml"
    ],
    "categoryId": "cat-refrescos",
    "price": 25.0,
    "station": "bar",
    "area_destino": "barra",
    "note": "",
    "recipe": [
      {
        "insumoId": "inv-rec-coca-cola-zero-600-ml",
        "ingredientName": "Coca-Cola Zero 600 ml",
        "quantity": 1.0,
        "unit": "pza"
      }
    ],
    "proteinExtras": false,
    "milkOptions": false,
    "shotExtra": false
  }
];
