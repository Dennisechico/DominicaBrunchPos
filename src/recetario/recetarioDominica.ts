// Recetario de Dominica Brunch, en el mismo formato que los CSV
// (productos.csv, recetas.csv e insumos.csv). Es el que se carga con
// "Cargar recetario de Dominica"; los CSV que se suban lo reemplazan.

export interface FilaProducto {
  sku: string;
  producto: string;
  categoria: string;
  variante: string;
  precio: number;
  nota: string;
  descripcion: string;
}

export interface FilaReceta {
  sku: string;
  producto: string;
  insumo: string;
  cantidad: number;
  unidad: string;
}

export interface FilaInsumo {
  insumo: string;
  unidad: string;
  cantidad: number;
  precio: number | null;
  rendimiento: number;
  categoria: string;
}

export interface Recetario {
  productos: FilaProducto[];
  recetas: FilaReceta[];
  insumos: FilaInsumo[];
}

export const RECETARIO_DOMINICA: Recetario = {
  "productos": [
    {
      "sku": "CHI-01",
      "producto": "Josefa Ortiz de Domínguez",
      "categoria": "Chilaquiles",
      "variante": "",
      "precio": 145,
      "nota": "",
      "descripcion": "Inspirados en la tradición, fuerza y liderazgo insurgente. Totopos horneados bañados en salsa verde tatemada de la casa, acompañados de crema, queso adobera, cebolla morada y frijoles refritos.\nIncluye 2 huevos.\nProteína extra: Pollo +$35 · Chistorra +$25 · Diezmillo +$35"
    },
    {
      "sku": "CHI-02",
      "producto": "Leona Vicario",
      "categoria": "Chilaquiles",
      "variante": "",
      "precio": 150,
      "nota": "",
      "descripcion": "Carácter e ímpetu. Una propuesta con un toque picante y ahumado. Totopos horneados bañados en salsa cremosa de chipotle, acompañados de crema, queso adobera, cebolla morada y frijoles refritos.\nIncluye 2 huevos.\nProteína extra: Pollo +$35 · Chistorra +$25 · Diezmillo +$35"
    },
    {
      "sku": "CHI-03",
      "producto": "Sor Juana Inés de la Cruz",
      "categoria": "Chilaquiles",
      "variante": "",
      "precio": 155,
      "nota": "",
      "descripcion": "Dualidad y equilibrio. La perfecta unión de dos mundos en un solo plato. Totopos horneados bañados mitad en salsa verde y mitad en salsa roja, servidos con dos huevos estrellados, crema, queso adobera y frijoles refritos.\nIncluye 2 huevos.\nProteína extra: Pollo +$35 · Chistorra +$25 · Diezmillo +$35"
    },
    {
      "sku": "CHI-04",
      "producto": "Carmen Serdán",
      "categoria": "Chilaquiles",
      "variante": "",
      "precio": 160,
      "nota": "",
      "descripcion": "Ligera pero combatiente. Balance nutritivo con proteína limpia y frescura. Totopos horneados con pollo a la plancha, queso panela, aguacate y crema ligera. Bañados con salsa de su elección.\nIncluye 2 huevos.\nProteína extra: Pollo +$35 · Chistorra +$25 · Diezmillo +$35"
    },
    {
      "sku": "BAG-01",
      "producto": "Carlota de Bélgica",
      "categoria": "Baguettes",
      "variante": "",
      "precio": 135,
      "nota": "",
      "descripcion": "Sofisticación con perfil de inspiración europea. Baguette artesanal crujiente con jamón serrano, queso adobera, arúgula, jitomate y un toque de aceite de oliva extra virgen."
    },
    {
      "sku": "BAG-02",
      "producto": "Matilde Montoya",
      "categoria": "Baguettes",
      "variante": "",
      "precio": 125,
      "nota": "",
      "descripcion": "La primera médica mexicana; precisión, calidez y sustancia. Baguette artesanal con pollo a la plancha, queso adobera gratinado, lechuga fresca, jitomate y cebolla morada."
    },
    {
      "sku": "SAN-01",
      "producto": "Frida Kahlo",
      "categoria": "Sándwiches",
      "variante": "",
      "precio": 145,
      "nota": "",
      "descripcion": "Intensa, colorida y llena de matices de sabor. Pan artesanal con jamón serrano, queso adobera, aguacate, pera y arúgula fresca."
    },
    {
      "sku": "SAN-02",
      "producto": "Dolores del Río",
      "categoria": "Sándwiches",
      "variante": "",
      "precio": 135,
      "nota": "",
      "descripcion": "Elegancia clásica y sofisticación. Pan artesanal con pechuga de pollo a la plancha, queso adobera, lechuga, jitomate, aguacate y cebolla caramelizada."
    },
    {
      "sku": "SAN-03",
      "producto": "Rosario Castellanos",
      "categoria": "Sándwiches",
      "variante": "",
      "precio": 130,
      "nota": "",
      "descripcion": "Palabra clara y equilibrio. Fresco y ligero. Pan artesanal con jamón ahumado, queso panela, aguacate, espinaca y jitomate."
    },
    {
      "sku": "SAN-04",
      "producto": "María Izquierdo",
      "categoria": "Sándwiches",
      "variante": "",
      "precio": 135,
      "nota": "",
      "descripcion": "Color y carácter: dulce, ahumado y crujiente. Pan artesanal con tocino crujiente, queso adobera, lechuga, espinaca, jitomate, aguacate y cebolla caramelizada."
    },
    {
      "sku": "SAN-05",
      "producto": "Elena Garro",
      "categoria": "Sándwiches",
      "variante": "",
      "precio": 140,
      "nota": "",
      "descripcion": "Audaz e irreverente, con sabor intenso. Pan artesanal con chistorra, queso adobera, lechuga, arúgula, jitomate, aguacate y cebolla caramelizada."
    },
    {
      "sku": "SAN-06",
      "producto": "Antonieta Rivas Mercado",
      "categoria": "Sándwiches",
      "variante": "",
      "precio": 145,
      "nota": "",
      "descripcion": "Apasionada y generosa, de sabor profundo. Pan artesanal con diezmillo, queso adobera, lechuga, arúgula, jitomate, aguacate y cebolla caramelizada."
    },
    {
      "sku": "WAF-01",
      "producto": "Gertrudis Bocanegra",
      "categoria": "Waffles",
      "variante": "",
      "precio": 120,
      "nota": "",
      "descripcion": "Intensa y de corazón oscuro. Nunca se rindió. Waffle de brownie con plátano, fresas, nuez, un hilo de lechera sin azúcar y azúcar glass.\nHarina a base de almendra y avena."
    },
    {
      "sku": "WAF-02",
      "producto": "La Güera Rodríguez",
      "categoria": "Waffles",
      "variante": "",
      "precio": 120,
      "nota": "",
      "descripcion": "Dulce, elegante y con un toque de canela. Waffle de vainilla con canela, con fresas frescas, miel de maple sin azúcar y azúcar glass.\nHarina a base de arroz, garbanzo y amaranto."
    },
    {
      "sku": "HOT-01",
      "producto": "Las Adelitas",
      "categoria": "Hotcakes",
      "variante": "",
      "precio": 115,
      "nota": "Frutas, topping y líquido a elegir; costeado con la combinación más cara",
      "descripcion": "Pequeñas, valientes y siempre juntas. Mini hotcakes esponjosos, con mantequilla y azúcar glass. Incluyen 2 frutas, 1 topping a elegir y 1 topping líquido.\nHarina a base de arroz, garbanzo y amaranto.\nElige 2 frutas: Kiwi / Fresas / Plátano\nElige 1: Nuez / Coco rallado / Arándanos\nElige 1 topping líquido: Chocolate Hershey’s / Lechera / Miel Maple"
    },
    {
      "sku": "QBI-01",
      "producto": "Rita Pérez de Moreno (pieza)",
      "categoria": "Quesabirrias",
      "variante": "",
      "precio": 55,
      "nota": "",
      "descripcion": "Orgullo de Jalisco, con fuego y corazón. Tortilla dorada en el consomé de la birria, rellena de birria de res deshebrada y queso fundido. Van con cebolla, cilantro, limón y un consomé caliente para remojar.\nPrecio por pieza. Solo viernes, sábado y domingo."
    },
    {
      "sku": "TAC-01",
      "producto": "Juana Belén Gutiérrez (taco)",
      "categoria": "Tacos de guisado",
      "variante": "",
      "precio": 18,
      "nota": "",
      "descripcion": "Del pueblo y para el pueblo; cada día una historia distinta. Taco de guisado del día en tortilla de maíz. Pregunta por el guisado de hoy.\nPrecio por taco."
    },
    {
      "sku": "ENS-01",
      "producto": "Antonia Nava \"La Generala\"",
      "categoria": "Ensaladas",
      "variante": "",
      "precio": 160,
      "nota": "",
      "descripcion": "Fuerte, completa y lista para la batalla. Mezcla de lechugas con pollo a la plancha, jitomate cherry, pepino, aguacate, queso panela y aderezo de la casa."
    },
    {
      "sku": "ENS-02",
      "producto": "Mariana Rodríguez del Toro",
      "categoria": "Ensaladas",
      "variante": "",
      "precio": 165,
      "nota": "",
      "descripcion": "Elegante y con un toque europeo. Arúgula y lechugas con jamón serrano, queso panela, pera, fresa, nuez y vinagreta de balsámico con miel."
    },
    {
      "sku": "EXT-01",
      "producto": "Extra pollo",
      "categoria": "Extras (modificador)",
      "variante": "",
      "precio": 35,
      "nota": "",
      "descripcion": ""
    },
    {
      "sku": "EXT-02",
      "producto": "Extra chistorra",
      "categoria": "Extras (modificador)",
      "variante": "",
      "precio": 25,
      "nota": "",
      "descripcion": ""
    },
    {
      "sku": "EXT-03",
      "producto": "Extra diezmillo",
      "categoria": "Extras (modificador)",
      "variante": "",
      "precio": 35,
      "nota": "",
      "descripcion": ""
    },
    {
      "sku": "CAL-03-12",
      "producto": "Dolores del Río (latte)",
      "categoria": "Café caliente",
      "variante": "12 oz",
      "precio": 50,
      "nota": "16 oz solo para llevar. Receta por confirmar.",
      "descripcion": "Suave, elegante y de época de oro. Espresso con más leche vaporizada y una capa fina de espuma."
    },
    {
      "sku": "CAL-03-16",
      "producto": "Dolores del Río (latte)",
      "categoria": "Café caliente",
      "variante": "16 oz",
      "precio": 60,
      "nota": "16 oz solo para llevar. Receta por confirmar.",
      "descripcion": "Suave, elegante y de época de oro. Espresso con más leche vaporizada y una capa fina de espuma."
    },
    {
      "sku": "CAL-04-12",
      "producto": "Laura Esquivel (mocha)",
      "categoria": "Café caliente",
      "variante": "12 oz",
      "precio": 70,
      "nota": "16 oz solo para llevar.",
      "descripcion": "Como agua para chocolate. Espresso con chocolate y leche vaporizada."
    },
    {
      "sku": "CAL-04-16",
      "producto": "Laura Esquivel (mocha)",
      "categoria": "Café caliente",
      "variante": "16 oz",
      "precio": 80,
      "nota": "16 oz solo para llevar.",
      "descripcion": "Como agua para chocolate. Espresso con chocolate y leche vaporizada."
    },
    {
      "sku": "CAL-05-12",
      "producto": "Silvia Pinal (caramel)",
      "categoria": "Café caliente",
      "variante": "12 oz",
      "precio": 70,
      "nota": "16 oz solo para llevar.",
      "descripcion": "Dorada y dulce, la última diva del cine. Espresso con leche vaporizada y caramelo. Dulce y dorado."
    },
    {
      "sku": "CAL-05-16",
      "producto": "Silvia Pinal (caramel)",
      "categoria": "Café caliente",
      "variante": "16 oz",
      "precio": 80,
      "nota": "16 oz solo para llevar.",
      "descripcion": "Dorada y dulce, la última diva del cine. Espresso con leche vaporizada y caramelo. Dulce y dorado."
    },
    {
      "sku": "CAL-06-12",
      "producto": "Frida Kahlo (latte de sabor)",
      "categoria": "Café caliente",
      "variante": "12 oz",
      "precio": 70,
      "nota": "16 oz solo para llevar. Jarabe por confirmar.",
      "descripcion": "Llena de color: elige el tuyo. Latte clásico con jarabe de vainilla o avellana."
    },
    {
      "sku": "CAL-06-16",
      "producto": "Frida Kahlo (latte de sabor)",
      "categoria": "Café caliente",
      "variante": "16 oz",
      "precio": 80,
      "nota": "16 oz solo para llevar. Jarabe por confirmar.",
      "descripcion": "Llena de color: elige el tuyo. Latte clásico con jarabe de vainilla o avellana."
    },
    {
      "sku": "ESP-01-12",
      "producto": "Remedios Varo (matcha)",
      "categoria": "Especialidad",
      "variante": "12 oz",
      "precio": 70,
      "nota": "16 oz solo para llevar.",
      "descripcion": "Mística, serena y verde como un sueño. Té verde matcha japonés con leche vaporizada. Sabor herbal y suave."
    },
    {
      "sku": "ESP-01-16",
      "producto": "Remedios Varo (matcha)",
      "categoria": "Especialidad",
      "variante": "16 oz",
      "precio": 80,
      "nota": "16 oz solo para llevar.",
      "descripcion": "Mística, serena y verde como un sueño. Té verde matcha japonés con leche vaporizada. Sabor herbal y suave."
    },
    {
      "sku": "ESP-02-12",
      "producto": "Leonora Carrington (taro)",
      "categoria": "Especialidad",
      "variante": "12 oz",
      "precio": 65,
      "nota": "16 oz solo para llevar.",
      "descripcion": "Surrealista y lila, como sus cuadros. Raíz de taro con leche. Dulce y cremoso, con notas de vainilla."
    },
    {
      "sku": "ESP-02-16",
      "producto": "Leonora Carrington (taro)",
      "categoria": "Especialidad",
      "variante": "16 oz",
      "precio": 75,
      "nota": "16 oz solo para llevar.",
      "descripcion": "Surrealista y lila, como sus cuadros. Raíz de taro con leche. Dulce y cremoso, con notas de vainilla."
    },
    {
      "sku": "ESP-03-12",
      "producto": "Nahui Olin (chai)",
      "categoria": "Especialidad",
      "variante": "12 oz",
      "precio": 65,
      "nota": "16 oz solo para llevar.",
      "descripcion": "Fuego, especias y espíritu libre. Té negro con canela, jengibre y cardamomo, con leche vaporizada."
    },
    {
      "sku": "ESP-03-16",
      "producto": "Nahui Olin (chai)",
      "categoria": "Especialidad",
      "variante": "16 oz",
      "precio": 75,
      "nota": "16 oz solo para llevar.",
      "descripcion": "Fuego, especias y espíritu libre. Té negro con canela, jengibre y cardamomo, con leche vaporizada."
    },
    {
      "sku": "ESP-04-12",
      "producto": "Lupe Vélez (dirty chai)",
      "categoria": "Especialidad",
      "variante": "12 oz",
      "precio": 70,
      "nota": "16 oz solo para llevar.",
      "descripcion": "Atrevida, especiada y con doble chispa. Chai latte con un shot de espresso. Especias y café en una sola taza."
    },
    {
      "sku": "ESP-04-16",
      "producto": "Lupe Vélez (dirty chai)",
      "categoria": "Especialidad",
      "variante": "16 oz",
      "precio": 80,
      "nota": "16 oz solo para llevar.",
      "descripcion": "Atrevida, especiada y con doble chispa. Chai latte con un shot de espresso. Especias y café en una sola taza."
    },
    {
      "sku": "ESP-05-12",
      "producto": "Consuelo (coco)",
      "categoria": "Especialidad",
      "variante": "12 oz",
      "precio": 70,
      "nota": "16 oz solo para llevar.",
      "descripcion": "Suave y tropical como un bolero. Espresso con leche vaporizada y coco. Cremoso y ligero."
    },
    {
      "sku": "ESP-05-16",
      "producto": "Consuelo (coco)",
      "categoria": "Especialidad",
      "variante": "16 oz",
      "precio": 80,
      "nota": "16 oz solo para llevar.",
      "descripcion": "Suave y tropical como un bolero. Espresso con leche vaporizada y coco. Cremoso y ligero."
    },
    {
      "sku": "ESP-06-12",
      "producto": "Nellie (chocolate blanco)",
      "categoria": "Especialidad",
      "variante": "12 oz",
      "precio": 65,
      "nota": "16 oz solo para llevar.",
      "descripcion": "Ligera y elegante, como su danza. Leche vaporizada con chocolate blanco. Shot de espresso opcional, sin costo."
    },
    {
      "sku": "ESP-06-16",
      "producto": "Nellie (chocolate blanco)",
      "categoria": "Especialidad",
      "variante": "16 oz",
      "precio": 75,
      "nota": "16 oz solo para llevar.",
      "descripcion": "Ligera y elegante, como su danza. Leche vaporizada con chocolate blanco. Shot de espresso opcional, sin costo."
    },
    {
      "sku": "ESP-07-12",
      "producto": "María Sabina (chocolate mexicano)",
      "categoria": "Especialidad",
      "variante": "12 oz",
      "precio": 65,
      "nota": "16 oz solo para llevar.",
      "descripcion": "Raíz de Oaxaca: cacao y canela. Chocolate de mesa con canela y leche vaporizada. Shot de espresso opcional, sin costo."
    },
    {
      "sku": "ESP-07-16",
      "producto": "María Sabina (chocolate mexicano)",
      "categoria": "Especialidad",
      "variante": "16 oz",
      "precio": 75,
      "nota": "16 oz solo para llevar.",
      "descripcion": "Raíz de Oaxaca: cacao y canela. Chocolate de mesa con canela y leche vaporizada. Shot de espresso opcional, sin costo."
    },
    {
      "sku": "CAL-01-12",
      "producto": "Margarita Maza (americano)",
      "categoria": "Café caliente",
      "variante": "12 oz",
      "precio": 40,
      "nota": "",
      "descripcion": "La compañera de siempre. Espresso alargado con agua caliente. Suave y aromático."
    },
    {
      "sku": "CAL-01-16",
      "producto": "Margarita Maza (americano)",
      "categoria": "Café caliente",
      "variante": "16 oz",
      "precio": 50,
      "nota": "16 oz solo para llevar.",
      "descripcion": "La compañera de siempre. Espresso alargado con agua caliente. Suave y aromático."
    },
    {
      "sku": "CAL-02-12",
      "producto": "María Félix (cappuccino)",
      "categoria": "Café caliente",
      "variante": "12 oz",
      "precio": 50,
      "nota": "",
      "descripcion": "La Doña, coronada de espuma. Espresso con leche vaporizada y una capa gruesa de espuma."
    },
    {
      "sku": "CAL-02-16",
      "producto": "María Félix (cappuccino)",
      "categoria": "Café caliente",
      "variante": "16 oz",
      "precio": 60,
      "nota": "16 oz solo para llevar. Receta por confirmar.",
      "descripcion": "La Doña, coronada de espuma. Espresso con leche vaporizada y una capa gruesa de espuma."
    },
    {
      "sku": "FRI-01",
      "producto": "Lola Beltrán (iced latte)",
      "categoria": "Fríos",
      "variante": "16 oz / 400 ml",
      "precio": 60,
      "nota": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
      "descripcion": "Lola la Grande, siempre fresca. Dos shots de espresso con leche fría y hielo."
    },
    {
      "sku": "FRI-02",
      "producto": "Juana Gallo (iced americano)",
      "categoria": "Fríos",
      "variante": "16 oz / 400 ml",
      "precio": 55,
      "nota": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
      "descripcion": "Brava y refrescante. Tres shots de espresso con agua y hielo."
    },
    {
      "sku": "LFR-01",
      "producto": "Laura Esquivel frío (mocha)",
      "categoria": "Lattes fríos",
      "variante": "16 oz / 400 ml",
      "precio": 75,
      "nota": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
      "descripcion": "Como agua para chocolate. Versión fría: Espresso con chocolate y leche fría y hielo."
    },
    {
      "sku": "LFR-02",
      "producto": "Silvia Pinal frío (caramel)",
      "categoria": "Lattes fríos",
      "variante": "16 oz / 400 ml",
      "precio": 75,
      "nota": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
      "descripcion": "Dorada y dulce, la última diva del cine. Versión fría: Espresso con leche fría y caramelo y hielo."
    },
    {
      "sku": "LFR-03",
      "producto": "Consuelo frío (coco)",
      "categoria": "Lattes fríos",
      "variante": "16 oz / 400 ml",
      "precio": 75,
      "nota": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
      "descripcion": "Suave y tropical como un bolero. Versión fría: Espresso con leche fría y coco y hielo."
    },
    {
      "sku": "LFR-04",
      "producto": "Nellie frío (chocolate blanco)",
      "categoria": "Lattes fríos",
      "variante": "16 oz / 400 ml",
      "precio": 75,
      "nota": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
      "descripcion": "Ligera y elegante, como su danza. Versión fría: Leche vaporizada con chocolate blanco y hielo."
    },
    {
      "sku": "LFR-05",
      "producto": "María Sabina frío (chocolate mexicano)",
      "categoria": "Lattes fríos",
      "variante": "16 oz / 400 ml",
      "precio": 75,
      "nota": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
      "descripcion": "Raíz de Oaxaca: cacao y canela. Versión fría: Chocolate de mesa con canela y leche fría y hielo."
    },
    {
      "sku": "LFR-06",
      "producto": "Leonora Carrington frío (taro)",
      "categoria": "Lattes fríos",
      "variante": "16 oz / 400 ml",
      "precio": 75,
      "nota": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
      "descripcion": "Surrealista y lila, como sus cuadros. Versión fría: Raíz de taro con leche y hielo."
    },
    {
      "sku": "LFR-07",
      "producto": "Remedios Varo frío (matcha)",
      "categoria": "Lattes fríos",
      "variante": "16 oz / 400 ml",
      "precio": 80,
      "nota": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
      "descripcion": "Mística, serena y verde como un sueño. Versión fría: Té verde matcha japonés con leche fría y hielo."
    },
    {
      "sku": "LFR-08",
      "producto": "Nahui Olin frío (chai)",
      "categoria": "Lattes fríos",
      "variante": "16 oz / 400 ml",
      "precio": 75,
      "nota": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
      "descripcion": "Fuego, especias y espíritu libre. Versión fría: Té negro con canela, jengibre y cardamomo, con leche fría y hielo."
    },
    {
      "sku": "LFR-09",
      "producto": "Lupe Vélez frío (dirty chai)",
      "categoria": "Lattes fríos",
      "variante": "16 oz / 400 ml",
      "precio": 75,
      "nota": "Para llevar 16 oz; restaurante vaso de 400 ml. Vaso lleno de hielo.",
      "descripcion": "Atrevida, especiada y con doble chispa. Versión fría: Chai latte con un shot de espresso y hielo."
    },
    {
      "sku": "FRA-01",
      "producto": "Frappé chocolate blanco",
      "categoria": "Frappés",
      "variante": "16 oz / 400 ml",
      "precio": 80,
      "nota": "Para llevar 16 oz; restaurante vaso de 400 ml.",
      "descripcion": "Nuestro chocolate blanco, en frappé: licuado con leche y hielo."
    },
    {
      "sku": "FRA-02",
      "producto": "Frappé chocolate mexicano",
      "categoria": "Frappés",
      "variante": "16 oz / 400 ml",
      "precio": 80,
      "nota": "Para llevar 16 oz; restaurante vaso de 400 ml.",
      "descripcion": "Nuestro chocolate mexicano, en frappé: licuado con leche y hielo."
    },
    {
      "sku": "FRA-03",
      "producto": "Frappé chai",
      "categoria": "Frappés",
      "variante": "16 oz / 400 ml",
      "precio": 80,
      "nota": "Para llevar 16 oz; restaurante vaso de 400 ml.",
      "descripcion": "Nuestro chai, en frappé: licuado con leche y hielo."
    },
    {
      "sku": "FRA-04",
      "producto": "Frappé dirty chai",
      "categoria": "Frappés",
      "variante": "16 oz / 400 ml",
      "precio": 80,
      "nota": "Para llevar 16 oz; restaurante vaso de 400 ml.",
      "descripcion": "Nuestro dirty chai, en frappé: licuado con leche y hielo."
    },
    {
      "sku": "FRA-05",
      "producto": "Frappé matcha",
      "categoria": "Frappés",
      "variante": "16 oz / 400 ml",
      "precio": 85,
      "nota": "Para llevar 16 oz; restaurante vaso de 400 ml.",
      "descripcion": "Nuestro matcha, en frappé: licuado con leche y hielo."
    },
    {
      "sku": "FRA-06",
      "producto": "Frappé taro",
      "categoria": "Frappés",
      "variante": "16 oz / 400 ml",
      "precio": 85,
      "nota": "Para llevar 16 oz; restaurante vaso de 400 ml.",
      "descripcion": "Nuestro taro, en frappé: licuado con leche y hielo."
    },
    {
      "sku": "FRA-07",
      "producto": "Frappé mocha",
      "categoria": "Frappés",
      "variante": "16 oz / 400 ml",
      "precio": 85,
      "nota": "Para llevar 16 oz; restaurante vaso de 400 ml.",
      "descripcion": "Nuestro mocha, en frappé: licuado con leche y hielo."
    },
    {
      "sku": "FRA-08",
      "producto": "Frappé caramel",
      "categoria": "Frappés",
      "variante": "16 oz / 400 ml",
      "precio": 85,
      "nota": "Para llevar 16 oz; restaurante vaso de 400 ml.",
      "descripcion": "Nuestro caramel, en frappé: licuado con leche y hielo."
    },
    {
      "sku": "FRA-09",
      "producto": "Frappé coco",
      "categoria": "Frappés",
      "variante": "16 oz / 400 ml",
      "precio": 85,
      "nota": "Para llevar 16 oz; restaurante vaso de 400 ml.",
      "descripcion": "Nuestro coco, en frappé: licuado con leche y hielo."
    },
    {
      "sku": "FRE-01",
      "producto": "Amalia Hernández (limonada natural)",
      "categoria": "Bebidas frescas",
      "variante": "400 ml",
      "precio": 45,
      "nota": "2 limones pequeños.",
      "descripcion": "Alegre como el Ballet Folklórico. Limón recién exprimido con agua natural."
    },
    {
      "sku": "FRE-02",
      "producto": "Amalia Hernández (limonada mineral)",
      "categoria": "Bebidas frescas",
      "variante": "400 ml",
      "precio": 45,
      "nota": "2 limones pequeños.",
      "descripcion": "Alegre como el Ballet Folklórico. Limón recién exprimido con agua mineral."
    },
    {
      "sku": "FRE-03",
      "producto": "Elvia Carrillo Puerto (naranjada natural)",
      "categoria": "Bebidas frescas",
      "variante": "400 ml",
      "precio": 45,
      "nota": "Receta por confirmar.",
      "descripcion": "Con todo el sol de Yucatán. Naranja recién exprimida con agua natural."
    },
    {
      "sku": "FRE-04",
      "producto": "Elvia Carrillo Puerto (naranjada mineral)",
      "categoria": "Bebidas frescas",
      "variante": "400 ml",
      "precio": 45,
      "nota": "Receta por confirmar.",
      "descripcion": "Con todo el sol de Yucatán. Naranja recién exprimida con agua mineral."
    },
    {
      "sku": "FRE-05",
      "producto": "Hermila Galindo (agua de sabor)",
      "categoria": "Bebidas frescas",
      "variante": "400 ml",
      "precio": 35,
      "nota": "Sabor del día (otros sabores).",
      "descripcion": "Fresca y con voz propia. Agua fresca del día. Pregunta por el sabor."
    },
    {
      "sku": "FRE-06",
      "producto": "Hermila Galindo (agua de horchata)",
      "categoria": "Bebidas frescas",
      "variante": "400 ml",
      "precio": 35,
      "nota": "Concentrado 3.71 L rinde 22.7 L.",
      "descripcion": "Fresca y con voz propia. Agua fresca de horchata."
    },
    {
      "sku": "FRE-07",
      "producto": "Hermila Galindo (agua de jamaica)",
      "categoria": "Bebidas frescas",
      "variante": "400 ml",
      "precio": 35,
      "nota": "Concentrado 5 L rinde 50 L.",
      "descripcion": "Fresca y con voz propia. Agua fresca de jamaica."
    },
    {
      "sku": "REF-01",
      "producto": "Coca-Cola 600 ml",
      "categoria": "Refrescos",
      "variante": "",
      "precio": 25,
      "nota": "",
      "descripcion": "Refresco de 600 ml."
    },
    {
      "sku": "REF-02",
      "producto": "Coca-Cola Zero 600 ml",
      "categoria": "Refrescos",
      "variante": "",
      "precio": 25,
      "nota": "",
      "descripcion": "Refresco de 600 ml, sin azúcar."
    },
    {
      "sku": "MOD-01",
      "producto": "Shot extra de espresso",
      "categoria": "Extras bebida (modificador)",
      "variante": "",
      "precio": 15,
      "nota": "",
      "descripcion": ""
    },
    {
      "sku": "MOD-02",
      "producto": "Leche vegetal (almendra, coco)",
      "categoria": "Extras bebida (modificador)",
      "variante": "",
      "precio": 15,
      "nota": "Sustituye la leche entera (12 oz).",
      "descripcion": ""
    },
    {
      "sku": "MOD-03",
      "producto": "Deslactosada",
      "categoria": "Extras bebida (modificador)",
      "variante": "",
      "precio": 0,
      "nota": "Sustituye la leche entera (12 oz).",
      "descripcion": ""
    },
    {
      "sku": "MOD-04",
      "producto": "Para llevar 12 oz",
      "categoria": "Empaque (modificador)",
      "variante": "",
      "precio": 0,
      "nota": "",
      "descripcion": ""
    },
    {
      "sku": "MOD-05",
      "producto": "Para llevar 16 oz",
      "categoria": "Empaque (modificador)",
      "variante": "",
      "precio": 0,
      "nota": "",
      "descripcion": ""
    }
  ],
  "recetas": [
    {
      "sku": "CHI-01",
      "producto": "Josefa Ortiz de Domínguez",
      "insumo": "Totopos",
      "cantidad": 80,
      "unidad": "g"
    },
    {
      "sku": "CHI-01",
      "producto": "Josefa Ortiz de Domínguez",
      "insumo": "Salsa verde tatemada (preparada)",
      "cantidad": 250,
      "unidad": "ml"
    },
    {
      "sku": "CHI-01",
      "producto": "Josefa Ortiz de Domínguez",
      "insumo": "Crema",
      "cantidad": 30,
      "unidad": "ml"
    },
    {
      "sku": "CHI-01",
      "producto": "Josefa Ortiz de Domínguez",
      "insumo": "Queso adobera",
      "cantidad": 30,
      "unidad": "g"
    },
    {
      "sku": "CHI-01",
      "producto": "Josefa Ortiz de Domínguez",
      "insumo": "Cebolla morada",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "CHI-01",
      "producto": "Josefa Ortiz de Domínguez",
      "insumo": "Frijoles refritos",
      "cantidad": 80,
      "unidad": "g"
    },
    {
      "sku": "CHI-01",
      "producto": "Josefa Ortiz de Domínguez",
      "insumo": "Huevo",
      "cantidad": 2,
      "unidad": "pz"
    },
    {
      "sku": "CHI-02",
      "producto": "Leona Vicario",
      "insumo": "Totopos",
      "cantidad": 80,
      "unidad": "g"
    },
    {
      "sku": "CHI-02",
      "producto": "Leona Vicario",
      "insumo": "Salsa cremosa de chipotle (preparada)",
      "cantidad": 250,
      "unidad": "ml"
    },
    {
      "sku": "CHI-02",
      "producto": "Leona Vicario",
      "insumo": "Crema",
      "cantidad": 30,
      "unidad": "ml"
    },
    {
      "sku": "CHI-02",
      "producto": "Leona Vicario",
      "insumo": "Queso adobera",
      "cantidad": 30,
      "unidad": "g"
    },
    {
      "sku": "CHI-02",
      "producto": "Leona Vicario",
      "insumo": "Cebolla morada",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "CHI-02",
      "producto": "Leona Vicario",
      "insumo": "Frijoles refritos",
      "cantidad": 80,
      "unidad": "g"
    },
    {
      "sku": "CHI-02",
      "producto": "Leona Vicario",
      "insumo": "Huevo",
      "cantidad": 2,
      "unidad": "pz"
    },
    {
      "sku": "CHI-03",
      "producto": "Sor Juana Inés de la Cruz",
      "insumo": "Totopos",
      "cantidad": 80,
      "unidad": "g"
    },
    {
      "sku": "CHI-03",
      "producto": "Sor Juana Inés de la Cruz",
      "insumo": "Salsa verde tatemada (preparada)",
      "cantidad": 125,
      "unidad": "ml"
    },
    {
      "sku": "CHI-03",
      "producto": "Sor Juana Inés de la Cruz",
      "insumo": "Salsa roja (preparada)",
      "cantidad": 125,
      "unidad": "ml"
    },
    {
      "sku": "CHI-03",
      "producto": "Sor Juana Inés de la Cruz",
      "insumo": "Crema",
      "cantidad": 30,
      "unidad": "ml"
    },
    {
      "sku": "CHI-03",
      "producto": "Sor Juana Inés de la Cruz",
      "insumo": "Queso adobera",
      "cantidad": 30,
      "unidad": "g"
    },
    {
      "sku": "CHI-03",
      "producto": "Sor Juana Inés de la Cruz",
      "insumo": "Frijoles refritos",
      "cantidad": 80,
      "unidad": "g"
    },
    {
      "sku": "CHI-03",
      "producto": "Sor Juana Inés de la Cruz",
      "insumo": "Huevo",
      "cantidad": 2,
      "unidad": "pz"
    },
    {
      "sku": "CHI-04",
      "producto": "Carmen Serdán",
      "insumo": "Totopos",
      "cantidad": 80,
      "unidad": "g"
    },
    {
      "sku": "CHI-04",
      "producto": "Carmen Serdán",
      "insumo": "Salsa verde tatemada (preparada)",
      "cantidad": 250,
      "unidad": "ml"
    },
    {
      "sku": "CHI-04",
      "producto": "Carmen Serdán",
      "insumo": "Pechuga de pollo",
      "cantidad": 100,
      "unidad": "g"
    },
    {
      "sku": "CHI-04",
      "producto": "Carmen Serdán",
      "insumo": "Queso panela",
      "cantidad": 30,
      "unidad": "g"
    },
    {
      "sku": "CHI-04",
      "producto": "Carmen Serdán",
      "insumo": "Aguacate",
      "cantidad": 50,
      "unidad": "g"
    },
    {
      "sku": "CHI-04",
      "producto": "Carmen Serdán",
      "insumo": "Crema ligera",
      "cantidad": 30,
      "unidad": "ml"
    },
    {
      "sku": "CHI-04",
      "producto": "Carmen Serdán",
      "insumo": "Huevo",
      "cantidad": 2,
      "unidad": "pz"
    },
    {
      "sku": "BAG-01",
      "producto": "Carlota de Bélgica",
      "insumo": "Baguette",
      "cantidad": 1,
      "unidad": "pz"
    },
    {
      "sku": "BAG-01",
      "producto": "Carlota de Bélgica",
      "insumo": "Jamón serrano",
      "cantidad": 30,
      "unidad": "g"
    },
    {
      "sku": "BAG-01",
      "producto": "Carlota de Bélgica",
      "insumo": "Queso adobera",
      "cantidad": 40,
      "unidad": "g"
    },
    {
      "sku": "BAG-01",
      "producto": "Carlota de Bélgica",
      "insumo": "Arúgula",
      "cantidad": 10,
      "unidad": "g"
    },
    {
      "sku": "BAG-01",
      "producto": "Carlota de Bélgica",
      "insumo": "Jitomate",
      "cantidad": 40,
      "unidad": "g"
    },
    {
      "sku": "BAG-01",
      "producto": "Carlota de Bélgica",
      "insumo": "Aceite de oliva",
      "cantidad": 5,
      "unidad": "ml"
    },
    {
      "sku": "BAG-02",
      "producto": "Matilde Montoya",
      "insumo": "Baguette",
      "cantidad": 1,
      "unidad": "pz"
    },
    {
      "sku": "BAG-02",
      "producto": "Matilde Montoya",
      "insumo": "Pechuga de pollo",
      "cantidad": 100,
      "unidad": "g"
    },
    {
      "sku": "BAG-02",
      "producto": "Matilde Montoya",
      "insumo": "Queso adobera",
      "cantidad": 40,
      "unidad": "g"
    },
    {
      "sku": "BAG-02",
      "producto": "Matilde Montoya",
      "insumo": "Lechuga",
      "cantidad": 20,
      "unidad": "g"
    },
    {
      "sku": "BAG-02",
      "producto": "Matilde Montoya",
      "insumo": "Jitomate",
      "cantidad": 40,
      "unidad": "g"
    },
    {
      "sku": "BAG-02",
      "producto": "Matilde Montoya",
      "insumo": "Cebolla morada",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "SAN-01",
      "producto": "Frida Kahlo",
      "insumo": "Pan artesanal (porción)",
      "cantidad": 1,
      "unidad": "pz"
    },
    {
      "sku": "SAN-01",
      "producto": "Frida Kahlo",
      "insumo": "Jamón serrano",
      "cantidad": 30,
      "unidad": "g"
    },
    {
      "sku": "SAN-01",
      "producto": "Frida Kahlo",
      "insumo": "Queso adobera",
      "cantidad": 40,
      "unidad": "g"
    },
    {
      "sku": "SAN-01",
      "producto": "Frida Kahlo",
      "insumo": "Aguacate",
      "cantidad": 35,
      "unidad": "g"
    },
    {
      "sku": "SAN-01",
      "producto": "Frida Kahlo",
      "insumo": "Pera",
      "cantidad": 30,
      "unidad": "g"
    },
    {
      "sku": "SAN-01",
      "producto": "Frida Kahlo",
      "insumo": "Arúgula",
      "cantidad": 10,
      "unidad": "g"
    },
    {
      "sku": "SAN-02",
      "producto": "Dolores del Río",
      "insumo": "Pan artesanal (porción)",
      "cantidad": 1,
      "unidad": "pz"
    },
    {
      "sku": "SAN-02",
      "producto": "Dolores del Río",
      "insumo": "Pechuga de pollo",
      "cantidad": 80,
      "unidad": "g"
    },
    {
      "sku": "SAN-02",
      "producto": "Dolores del Río",
      "insumo": "Queso adobera",
      "cantidad": 50,
      "unidad": "g"
    },
    {
      "sku": "SAN-02",
      "producto": "Dolores del Río",
      "insumo": "Lechuga",
      "cantidad": 20,
      "unidad": "g"
    },
    {
      "sku": "SAN-02",
      "producto": "Dolores del Río",
      "insumo": "Jitomate",
      "cantidad": 40,
      "unidad": "g"
    },
    {
      "sku": "SAN-02",
      "producto": "Dolores del Río",
      "insumo": "Aguacate",
      "cantidad": 35,
      "unidad": "g"
    },
    {
      "sku": "SAN-02",
      "producto": "Dolores del Río",
      "insumo": "Cebolla caramelizada (preparada)",
      "cantidad": 25,
      "unidad": "g"
    },
    {
      "sku": "SAN-03",
      "producto": "Rosario Castellanos",
      "insumo": "Pan artesanal (porción)",
      "cantidad": 1,
      "unidad": "pz"
    },
    {
      "sku": "SAN-03",
      "producto": "Rosario Castellanos",
      "insumo": "Jamón ahumado",
      "cantidad": 60,
      "unidad": "g"
    },
    {
      "sku": "SAN-03",
      "producto": "Rosario Castellanos",
      "insumo": "Queso panela",
      "cantidad": 50,
      "unidad": "g"
    },
    {
      "sku": "SAN-03",
      "producto": "Rosario Castellanos",
      "insumo": "Aguacate",
      "cantidad": 35,
      "unidad": "g"
    },
    {
      "sku": "SAN-03",
      "producto": "Rosario Castellanos",
      "insumo": "Espinaca",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "SAN-03",
      "producto": "Rosario Castellanos",
      "insumo": "Jitomate",
      "cantidad": 40,
      "unidad": "g"
    },
    {
      "sku": "SAN-04",
      "producto": "María Izquierdo",
      "insumo": "Pan artesanal (porción)",
      "cantidad": 1,
      "unidad": "pz"
    },
    {
      "sku": "SAN-04",
      "producto": "María Izquierdo",
      "insumo": "Tocino",
      "cantidad": 40,
      "unidad": "g"
    },
    {
      "sku": "SAN-04",
      "producto": "María Izquierdo",
      "insumo": "Queso adobera",
      "cantidad": 50,
      "unidad": "g"
    },
    {
      "sku": "SAN-04",
      "producto": "María Izquierdo",
      "insumo": "Lechuga",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "SAN-04",
      "producto": "María Izquierdo",
      "insumo": "Espinaca",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "SAN-04",
      "producto": "María Izquierdo",
      "insumo": "Jitomate",
      "cantidad": 40,
      "unidad": "g"
    },
    {
      "sku": "SAN-04",
      "producto": "María Izquierdo",
      "insumo": "Aguacate",
      "cantidad": 35,
      "unidad": "g"
    },
    {
      "sku": "SAN-04",
      "producto": "María Izquierdo",
      "insumo": "Cebolla caramelizada (preparada)",
      "cantidad": 25,
      "unidad": "g"
    },
    {
      "sku": "SAN-05",
      "producto": "Elena Garro",
      "insumo": "Pan artesanal (porción)",
      "cantidad": 1,
      "unidad": "pz"
    },
    {
      "sku": "SAN-05",
      "producto": "Elena Garro",
      "insumo": "Chistorra",
      "cantidad": 80,
      "unidad": "g"
    },
    {
      "sku": "SAN-05",
      "producto": "Elena Garro",
      "insumo": "Queso adobera",
      "cantidad": 50,
      "unidad": "g"
    },
    {
      "sku": "SAN-05",
      "producto": "Elena Garro",
      "insumo": "Lechuga",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "SAN-05",
      "producto": "Elena Garro",
      "insumo": "Arúgula",
      "cantidad": 10,
      "unidad": "g"
    },
    {
      "sku": "SAN-05",
      "producto": "Elena Garro",
      "insumo": "Jitomate",
      "cantidad": 40,
      "unidad": "g"
    },
    {
      "sku": "SAN-05",
      "producto": "Elena Garro",
      "insumo": "Aguacate",
      "cantidad": 35,
      "unidad": "g"
    },
    {
      "sku": "SAN-05",
      "producto": "Elena Garro",
      "insumo": "Cebolla caramelizada (preparada)",
      "cantidad": 25,
      "unidad": "g"
    },
    {
      "sku": "SAN-06",
      "producto": "Antonieta Rivas Mercado",
      "insumo": "Pan artesanal (porción)",
      "cantidad": 1,
      "unidad": "pz"
    },
    {
      "sku": "SAN-06",
      "producto": "Antonieta Rivas Mercado",
      "insumo": "Diezmillo",
      "cantidad": 80,
      "unidad": "g"
    },
    {
      "sku": "SAN-06",
      "producto": "Antonieta Rivas Mercado",
      "insumo": "Queso adobera",
      "cantidad": 50,
      "unidad": "g"
    },
    {
      "sku": "SAN-06",
      "producto": "Antonieta Rivas Mercado",
      "insumo": "Lechuga",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "SAN-06",
      "producto": "Antonieta Rivas Mercado",
      "insumo": "Arúgula",
      "cantidad": 10,
      "unidad": "g"
    },
    {
      "sku": "SAN-06",
      "producto": "Antonieta Rivas Mercado",
      "insumo": "Jitomate",
      "cantidad": 40,
      "unidad": "g"
    },
    {
      "sku": "SAN-06",
      "producto": "Antonieta Rivas Mercado",
      "insumo": "Aguacate",
      "cantidad": 35,
      "unidad": "g"
    },
    {
      "sku": "SAN-06",
      "producto": "Antonieta Rivas Mercado",
      "insumo": "Cebolla caramelizada (preparada)",
      "cantidad": 25,
      "unidad": "g"
    },
    {
      "sku": "WAF-01",
      "producto": "Gertrudis Bocanegra",
      "insumo": "Mezcla de brownie (waffle)",
      "cantidad": 1,
      "unidad": "waffle"
    },
    {
      "sku": "WAF-01",
      "producto": "Gertrudis Bocanegra",
      "insumo": "Plátano",
      "cantidad": 50,
      "unidad": "g"
    },
    {
      "sku": "WAF-01",
      "producto": "Gertrudis Bocanegra",
      "insumo": "Fresas",
      "cantidad": 50,
      "unidad": "g"
    },
    {
      "sku": "WAF-01",
      "producto": "Gertrudis Bocanegra",
      "insumo": "Nuez",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "WAF-01",
      "producto": "Gertrudis Bocanegra",
      "insumo": "Lechera",
      "cantidad": 20,
      "unidad": "g"
    },
    {
      "sku": "WAF-01",
      "producto": "Gertrudis Bocanegra",
      "insumo": "Azúcar glass",
      "cantidad": 5,
      "unidad": "g"
    },
    {
      "sku": "WAF-02",
      "producto": "La Güera Rodríguez",
      "insumo": "Mezcla para hotcakes y waffles",
      "cantidad": 1,
      "unidad": "porción"
    },
    {
      "sku": "WAF-02",
      "producto": "La Güera Rodríguez",
      "insumo": "Canela molida",
      "cantidad": 1,
      "unidad": "g"
    },
    {
      "sku": "WAF-02",
      "producto": "La Güera Rodríguez",
      "insumo": "Fresas",
      "cantidad": 60,
      "unidad": "g"
    },
    {
      "sku": "WAF-02",
      "producto": "La Güera Rodríguez",
      "insumo": "Miel de maple",
      "cantidad": 30,
      "unidad": "ml"
    },
    {
      "sku": "WAF-02",
      "producto": "La Güera Rodríguez",
      "insumo": "Azúcar glass",
      "cantidad": 5,
      "unidad": "g"
    },
    {
      "sku": "HOT-01",
      "producto": "Las Adelitas",
      "insumo": "Mezcla para hotcakes y waffles",
      "cantidad": 1,
      "unidad": "porción"
    },
    {
      "sku": "HOT-01",
      "producto": "Las Adelitas",
      "insumo": "Mantequilla",
      "cantidad": 10,
      "unidad": "g"
    },
    {
      "sku": "HOT-01",
      "producto": "Las Adelitas",
      "insumo": "Azúcar glass",
      "cantidad": 5,
      "unidad": "g"
    },
    {
      "sku": "HOT-01",
      "producto": "Las Adelitas",
      "insumo": "Fresas",
      "cantidad": 40,
      "unidad": "g"
    },
    {
      "sku": "HOT-01",
      "producto": "Las Adelitas",
      "insumo": "Kiwi",
      "cantidad": 40,
      "unidad": "g"
    },
    {
      "sku": "HOT-01",
      "producto": "Las Adelitas",
      "insumo": "Nuez",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "HOT-01",
      "producto": "Las Adelitas",
      "insumo": "Lechera",
      "cantidad": 20,
      "unidad": "g"
    },
    {
      "sku": "QBI-01",
      "producto": "Rita Pérez de Moreno (pieza)",
      "insumo": "Tortilla de maíz",
      "cantidad": 1,
      "unidad": "pz"
    },
    {
      "sku": "QBI-01",
      "producto": "Rita Pérez de Moreno (pieza)",
      "insumo": "Birria de res (preparada)",
      "cantidad": 25,
      "unidad": "g"
    },
    {
      "sku": "QBI-01",
      "producto": "Rita Pérez de Moreno (pieza)",
      "insumo": "Queso adobera",
      "cantidad": 20,
      "unidad": "g"
    },
    {
      "sku": "QBI-01",
      "producto": "Rita Pérez de Moreno (pieza)",
      "insumo": "Consomé de birria",
      "cantidad": 80,
      "unidad": "ml"
    },
    {
      "sku": "QBI-01",
      "producto": "Rita Pérez de Moreno (pieza)",
      "insumo": "Cebolla blanca",
      "cantidad": 5,
      "unidad": "g"
    },
    {
      "sku": "QBI-01",
      "producto": "Rita Pérez de Moreno (pieza)",
      "insumo": "Cilantro",
      "cantidad": 2,
      "unidad": "g"
    },
    {
      "sku": "QBI-01",
      "producto": "Rita Pérez de Moreno (pieza)",
      "insumo": "Limón",
      "cantidad": 10,
      "unidad": "g"
    },
    {
      "sku": "TAC-01",
      "producto": "Juana Belén Gutiérrez (taco)",
      "insumo": "Tortilla de maíz",
      "cantidad": 1,
      "unidad": "pz"
    },
    {
      "sku": "TAC-01",
      "producto": "Juana Belén Gutiérrez (taco)",
      "insumo": "Guisado del día",
      "cantidad": 60,
      "unidad": "g"
    },
    {
      "sku": "ENS-01",
      "producto": "Antonia Nava \"La Generala\"",
      "insumo": "Spring mix orgánico (Earthbound)",
      "cantidad": 80,
      "unidad": "g"
    },
    {
      "sku": "ENS-01",
      "producto": "Antonia Nava \"La Generala\"",
      "insumo": "Pechuga de pollo",
      "cantidad": 100,
      "unidad": "g"
    },
    {
      "sku": "ENS-01",
      "producto": "Antonia Nava \"La Generala\"",
      "insumo": "Jitomate cherry",
      "cantidad": 50,
      "unidad": "g"
    },
    {
      "sku": "ENS-01",
      "producto": "Antonia Nava \"La Generala\"",
      "insumo": "Pepino",
      "cantidad": 40,
      "unidad": "g"
    },
    {
      "sku": "ENS-01",
      "producto": "Antonia Nava \"La Generala\"",
      "insumo": "Aguacate",
      "cantidad": 40,
      "unidad": "g"
    },
    {
      "sku": "ENS-01",
      "producto": "Antonia Nava \"La Generala\"",
      "insumo": "Queso panela",
      "cantidad": 40,
      "unidad": "g"
    },
    {
      "sku": "ENS-01",
      "producto": "Antonia Nava \"La Generala\"",
      "insumo": "Aderezo de la casa (preparado)",
      "cantidad": 40,
      "unidad": "ml"
    },
    {
      "sku": "ENS-02",
      "producto": "Mariana Rodríguez del Toro",
      "insumo": "Spring mix orgánico (Earthbound)",
      "cantidad": 90,
      "unidad": "g"
    },
    {
      "sku": "ENS-02",
      "producto": "Mariana Rodríguez del Toro",
      "insumo": "Jamón serrano",
      "cantidad": 30,
      "unidad": "g"
    },
    {
      "sku": "ENS-02",
      "producto": "Mariana Rodríguez del Toro",
      "insumo": "Queso panela",
      "cantidad": 40,
      "unidad": "g"
    },
    {
      "sku": "ENS-02",
      "producto": "Mariana Rodríguez del Toro",
      "insumo": "Pera",
      "cantidad": 40,
      "unidad": "g"
    },
    {
      "sku": "ENS-02",
      "producto": "Mariana Rodríguez del Toro",
      "insumo": "Fresas",
      "cantidad": 40,
      "unidad": "g"
    },
    {
      "sku": "ENS-02",
      "producto": "Mariana Rodríguez del Toro",
      "insumo": "Nuez",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "ENS-02",
      "producto": "Mariana Rodríguez del Toro",
      "insumo": "Vinagreta balsámica con miel (preparada)",
      "cantidad": 40,
      "unidad": "ml"
    },
    {
      "sku": "EXT-01",
      "producto": "Extra pollo",
      "insumo": "Pechuga de pollo",
      "cantidad": 60,
      "unidad": "g"
    },
    {
      "sku": "EXT-02",
      "producto": "Extra chistorra",
      "insumo": "Chistorra",
      "cantidad": 60,
      "unidad": "g"
    },
    {
      "sku": "EXT-03",
      "producto": "Extra diezmillo",
      "insumo": "Diezmillo",
      "cantidad": 50,
      "unidad": "g"
    },
    {
      "sku": "CAL-03-12",
      "producto": "Dolores del Río (latte) · 12 oz",
      "insumo": "Leche entera",
      "cantidad": 265,
      "unidad": "ml"
    },
    {
      "sku": "CAL-03-12",
      "producto": "Dolores del Río (latte) · 12 oz",
      "insumo": "Café en grano",
      "cantidad": 9,
      "unidad": "g"
    },
    {
      "sku": "CAL-03-16",
      "producto": "Dolores del Río (latte) · 16 oz",
      "insumo": "Leche entera",
      "cantidad": 350,
      "unidad": "ml"
    },
    {
      "sku": "CAL-03-16",
      "producto": "Dolores del Río (latte) · 16 oz",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "CAL-04-12",
      "producto": "Laura Esquivel (mocha) · 12 oz",
      "insumo": "Leche entera",
      "cantidad": 265,
      "unidad": "ml"
    },
    {
      "sku": "CAL-04-12",
      "producto": "Laura Esquivel (mocha) · 12 oz",
      "insumo": "Polvo mocha",
      "cantidad": 30,
      "unidad": "g"
    },
    {
      "sku": "CAL-04-12",
      "producto": "Laura Esquivel (mocha) · 12 oz",
      "insumo": "Café en grano",
      "cantidad": 9,
      "unidad": "g"
    },
    {
      "sku": "CAL-04-16",
      "producto": "Laura Esquivel (mocha) · 16 oz",
      "insumo": "Leche entera",
      "cantidad": 350,
      "unidad": "ml"
    },
    {
      "sku": "CAL-04-16",
      "producto": "Laura Esquivel (mocha) · 16 oz",
      "insumo": "Polvo mocha",
      "cantidad": 45,
      "unidad": "g"
    },
    {
      "sku": "CAL-04-16",
      "producto": "Laura Esquivel (mocha) · 16 oz",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "CAL-05-12",
      "producto": "Silvia Pinal (caramel) · 12 oz",
      "insumo": "Leche entera",
      "cantidad": 265,
      "unidad": "ml"
    },
    {
      "sku": "CAL-05-12",
      "producto": "Silvia Pinal (caramel) · 12 oz",
      "insumo": "Polvo caramelo",
      "cantidad": 30,
      "unidad": "g"
    },
    {
      "sku": "CAL-05-12",
      "producto": "Silvia Pinal (caramel) · 12 oz",
      "insumo": "Café en grano",
      "cantidad": 9,
      "unidad": "g"
    },
    {
      "sku": "CAL-05-16",
      "producto": "Silvia Pinal (caramel) · 16 oz",
      "insumo": "Leche entera",
      "cantidad": 350,
      "unidad": "ml"
    },
    {
      "sku": "CAL-05-16",
      "producto": "Silvia Pinal (caramel) · 16 oz",
      "insumo": "Polvo caramelo",
      "cantidad": 45,
      "unidad": "g"
    },
    {
      "sku": "CAL-05-16",
      "producto": "Silvia Pinal (caramel) · 16 oz",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "CAL-06-12",
      "producto": "Frida Kahlo (latte de sabor) · 12 oz",
      "insumo": "Leche entera",
      "cantidad": 265,
      "unidad": "ml"
    },
    {
      "sku": "CAL-06-12",
      "producto": "Frida Kahlo (latte de sabor) · 12 oz",
      "insumo": "Café en grano",
      "cantidad": 9,
      "unidad": "g"
    },
    {
      "sku": "CAL-06-12",
      "producto": "Frida Kahlo (latte de sabor) · 12 oz",
      "insumo": "Jarabe saborizado",
      "cantidad": 20,
      "unidad": "ml"
    },
    {
      "sku": "CAL-06-16",
      "producto": "Frida Kahlo (latte de sabor) · 16 oz",
      "insumo": "Leche entera",
      "cantidad": 350,
      "unidad": "ml"
    },
    {
      "sku": "CAL-06-16",
      "producto": "Frida Kahlo (latte de sabor) · 16 oz",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "CAL-06-16",
      "producto": "Frida Kahlo (latte de sabor) · 16 oz",
      "insumo": "Jarabe saborizado",
      "cantidad": 30,
      "unidad": "ml"
    },
    {
      "sku": "ESP-01-12",
      "producto": "Remedios Varo (matcha) · 12 oz",
      "insumo": "Leche entera",
      "cantidad": 265,
      "unidad": "ml"
    },
    {
      "sku": "ESP-01-12",
      "producto": "Remedios Varo (matcha) · 12 oz",
      "insumo": "Matcha",
      "cantidad": 40,
      "unidad": "g"
    },
    {
      "sku": "ESP-01-16",
      "producto": "Remedios Varo (matcha) · 16 oz",
      "insumo": "Leche entera",
      "cantidad": 360,
      "unidad": "ml"
    },
    {
      "sku": "ESP-01-16",
      "producto": "Remedios Varo (matcha) · 16 oz",
      "insumo": "Matcha",
      "cantidad": 60,
      "unidad": "g"
    },
    {
      "sku": "ESP-02-12",
      "producto": "Leonora Carrington (taro) · 12 oz",
      "insumo": "Leche entera",
      "cantidad": 265,
      "unidad": "ml"
    },
    {
      "sku": "ESP-02-12",
      "producto": "Leonora Carrington (taro) · 12 oz",
      "insumo": "Taro en polvo",
      "cantidad": 30,
      "unidad": "g"
    },
    {
      "sku": "ESP-02-16",
      "producto": "Leonora Carrington (taro) · 16 oz",
      "insumo": "Leche entera",
      "cantidad": 350,
      "unidad": "ml"
    },
    {
      "sku": "ESP-02-16",
      "producto": "Leonora Carrington (taro) · 16 oz",
      "insumo": "Taro en polvo",
      "cantidad": 45,
      "unidad": "g"
    },
    {
      "sku": "ESP-03-12",
      "producto": "Nahui Olin (chai) · 12 oz",
      "insumo": "Leche entera",
      "cantidad": 265,
      "unidad": "ml"
    },
    {
      "sku": "ESP-03-12",
      "producto": "Nahui Olin (chai) · 12 oz",
      "insumo": "Chai en polvo",
      "cantidad": 10,
      "unidad": "g"
    },
    {
      "sku": "ESP-03-16",
      "producto": "Nahui Olin (chai) · 16 oz",
      "insumo": "Leche entera",
      "cantidad": 350,
      "unidad": "ml"
    },
    {
      "sku": "ESP-03-16",
      "producto": "Nahui Olin (chai) · 16 oz",
      "insumo": "Chai en polvo",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "ESP-04-12",
      "producto": "Lupe Vélez (dirty chai) · 12 oz",
      "insumo": "Leche entera",
      "cantidad": 265,
      "unidad": "ml"
    },
    {
      "sku": "ESP-04-12",
      "producto": "Lupe Vélez (dirty chai) · 12 oz",
      "insumo": "Chai en polvo",
      "cantidad": 10,
      "unidad": "g"
    },
    {
      "sku": "ESP-04-12",
      "producto": "Lupe Vélez (dirty chai) · 12 oz",
      "insumo": "Café en grano",
      "cantidad": 9,
      "unidad": "g"
    },
    {
      "sku": "ESP-04-16",
      "producto": "Lupe Vélez (dirty chai) · 16 oz",
      "insumo": "Leche entera",
      "cantidad": 350,
      "unidad": "ml"
    },
    {
      "sku": "ESP-04-16",
      "producto": "Lupe Vélez (dirty chai) · 16 oz",
      "insumo": "Chai en polvo",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "ESP-04-16",
      "producto": "Lupe Vélez (dirty chai) · 16 oz",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "ESP-05-12",
      "producto": "Consuelo (coco) · 12 oz",
      "insumo": "Leche entera",
      "cantidad": 265,
      "unidad": "ml"
    },
    {
      "sku": "ESP-05-12",
      "producto": "Consuelo (coco) · 12 oz",
      "insumo": "Polvo coco",
      "cantidad": 30,
      "unidad": "g"
    },
    {
      "sku": "ESP-05-12",
      "producto": "Consuelo (coco) · 12 oz",
      "insumo": "Café en grano",
      "cantidad": 9,
      "unidad": "g"
    },
    {
      "sku": "ESP-05-16",
      "producto": "Consuelo (coco) · 16 oz",
      "insumo": "Leche entera",
      "cantidad": 350,
      "unidad": "ml"
    },
    {
      "sku": "ESP-05-16",
      "producto": "Consuelo (coco) · 16 oz",
      "insumo": "Polvo coco",
      "cantidad": 45,
      "unidad": "g"
    },
    {
      "sku": "ESP-05-16",
      "producto": "Consuelo (coco) · 16 oz",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "ESP-06-12",
      "producto": "Nellie (chocolate blanco) · 12 oz",
      "insumo": "Leche entera",
      "cantidad": 265,
      "unidad": "ml"
    },
    {
      "sku": "ESP-06-12",
      "producto": "Nellie (chocolate blanco) · 12 oz",
      "insumo": "Polvo chocolate blanco",
      "cantidad": 30,
      "unidad": "g"
    },
    {
      "sku": "ESP-06-12",
      "producto": "Nellie (chocolate blanco) · 12 oz",
      "insumo": "Café en grano",
      "cantidad": 9,
      "unidad": "g"
    },
    {
      "sku": "ESP-06-16",
      "producto": "Nellie (chocolate blanco) · 16 oz",
      "insumo": "Leche entera",
      "cantidad": 350,
      "unidad": "ml"
    },
    {
      "sku": "ESP-06-16",
      "producto": "Nellie (chocolate blanco) · 16 oz",
      "insumo": "Polvo chocolate blanco",
      "cantidad": 45,
      "unidad": "g"
    },
    {
      "sku": "ESP-06-16",
      "producto": "Nellie (chocolate blanco) · 16 oz",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "ESP-07-12",
      "producto": "María Sabina (chocolate mexicano) · 12 oz",
      "insumo": "Leche entera",
      "cantidad": 265,
      "unidad": "ml"
    },
    {
      "sku": "ESP-07-12",
      "producto": "María Sabina (chocolate mexicano) · 12 oz",
      "insumo": "Polvo chocolate mexicano",
      "cantidad": 30,
      "unidad": "g"
    },
    {
      "sku": "ESP-07-12",
      "producto": "María Sabina (chocolate mexicano) · 12 oz",
      "insumo": "Café en grano",
      "cantidad": 9,
      "unidad": "g"
    },
    {
      "sku": "ESP-07-16",
      "producto": "María Sabina (chocolate mexicano) · 16 oz",
      "insumo": "Leche entera",
      "cantidad": 350,
      "unidad": "ml"
    },
    {
      "sku": "ESP-07-16",
      "producto": "María Sabina (chocolate mexicano) · 16 oz",
      "insumo": "Polvo chocolate mexicano",
      "cantidad": 45,
      "unidad": "g"
    },
    {
      "sku": "ESP-07-16",
      "producto": "María Sabina (chocolate mexicano) · 16 oz",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "CAL-01-12",
      "producto": "Margarita Maza (americano) · 12 oz",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "CAL-01-16",
      "producto": "Margarita Maza (americano) · 16 oz",
      "insumo": "Café en grano",
      "cantidad": 27,
      "unidad": "g"
    },
    {
      "sku": "CAL-02-12",
      "producto": "María Félix (cappuccino) · 12 oz",
      "insumo": "Leche entera",
      "cantidad": 140,
      "unidad": "ml"
    },
    {
      "sku": "CAL-02-12",
      "producto": "María Félix (cappuccino) · 12 oz",
      "insumo": "Café en grano",
      "cantidad": 9,
      "unidad": "g"
    },
    {
      "sku": "CAL-02-16",
      "producto": "María Félix (cappuccino) · 16 oz",
      "insumo": "Leche entera",
      "cantidad": 190,
      "unidad": "ml"
    },
    {
      "sku": "CAL-02-16",
      "producto": "María Félix (cappuccino) · 16 oz",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "FRI-01",
      "producto": "Lola Beltrán (iced latte) · 16 oz / 400 ml",
      "insumo": "Leche entera",
      "cantidad": 200,
      "unidad": "ml"
    },
    {
      "sku": "FRI-01",
      "producto": "Lola Beltrán (iced latte) · 16 oz / 400 ml",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "FRI-02",
      "producto": "Juana Gallo (iced americano) · 16 oz / 400 ml",
      "insumo": "Café en grano",
      "cantidad": 27,
      "unidad": "g"
    },
    {
      "sku": "LFR-01",
      "producto": "Laura Esquivel frío (mocha) · 16 oz / 400 ml",
      "insumo": "Leche entera",
      "cantidad": 200,
      "unidad": "ml"
    },
    {
      "sku": "LFR-01",
      "producto": "Laura Esquivel frío (mocha) · 16 oz / 400 ml",
      "insumo": "Polvo mocha",
      "cantidad": 45,
      "unidad": "g"
    },
    {
      "sku": "LFR-01",
      "producto": "Laura Esquivel frío (mocha) · 16 oz / 400 ml",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "LFR-02",
      "producto": "Silvia Pinal frío (caramel) · 16 oz / 400 ml",
      "insumo": "Leche entera",
      "cantidad": 200,
      "unidad": "ml"
    },
    {
      "sku": "LFR-02",
      "producto": "Silvia Pinal frío (caramel) · 16 oz / 400 ml",
      "insumo": "Polvo caramelo",
      "cantidad": 45,
      "unidad": "g"
    },
    {
      "sku": "LFR-02",
      "producto": "Silvia Pinal frío (caramel) · 16 oz / 400 ml",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "LFR-03",
      "producto": "Consuelo frío (coco) · 16 oz / 400 ml",
      "insumo": "Leche entera",
      "cantidad": 200,
      "unidad": "ml"
    },
    {
      "sku": "LFR-03",
      "producto": "Consuelo frío (coco) · 16 oz / 400 ml",
      "insumo": "Polvo coco",
      "cantidad": 45,
      "unidad": "g"
    },
    {
      "sku": "LFR-03",
      "producto": "Consuelo frío (coco) · 16 oz / 400 ml",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "LFR-04",
      "producto": "Nellie frío (chocolate blanco) · 16 oz / 400 ml",
      "insumo": "Leche entera",
      "cantidad": 200,
      "unidad": "ml"
    },
    {
      "sku": "LFR-04",
      "producto": "Nellie frío (chocolate blanco) · 16 oz / 400 ml",
      "insumo": "Polvo chocolate blanco",
      "cantidad": 45,
      "unidad": "g"
    },
    {
      "sku": "LFR-04",
      "producto": "Nellie frío (chocolate blanco) · 16 oz / 400 ml",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "LFR-05",
      "producto": "María Sabina frío (chocolate mexicano) · 16 oz / 400 ml",
      "insumo": "Leche entera",
      "cantidad": 200,
      "unidad": "ml"
    },
    {
      "sku": "LFR-05",
      "producto": "María Sabina frío (chocolate mexicano) · 16 oz / 400 ml",
      "insumo": "Polvo chocolate mexicano",
      "cantidad": 45,
      "unidad": "g"
    },
    {
      "sku": "LFR-05",
      "producto": "María Sabina frío (chocolate mexicano) · 16 oz / 400 ml",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "LFR-06",
      "producto": "Leonora Carrington frío (taro) · 16 oz / 400 ml",
      "insumo": "Leche entera",
      "cantidad": 200,
      "unidad": "ml"
    },
    {
      "sku": "LFR-06",
      "producto": "Leonora Carrington frío (taro) · 16 oz / 400 ml",
      "insumo": "Taro en polvo",
      "cantidad": 45,
      "unidad": "g"
    },
    {
      "sku": "LFR-07",
      "producto": "Remedios Varo frío (matcha) · 16 oz / 400 ml",
      "insumo": "Leche entera",
      "cantidad": 200,
      "unidad": "ml"
    },
    {
      "sku": "LFR-07",
      "producto": "Remedios Varo frío (matcha) · 16 oz / 400 ml",
      "insumo": "Matcha",
      "cantidad": 50,
      "unidad": "g"
    },
    {
      "sku": "LFR-08",
      "producto": "Nahui Olin frío (chai) · 16 oz / 400 ml",
      "insumo": "Leche entera",
      "cantidad": 200,
      "unidad": "ml"
    },
    {
      "sku": "LFR-08",
      "producto": "Nahui Olin frío (chai) · 16 oz / 400 ml",
      "insumo": "Chai en polvo",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "LFR-09",
      "producto": "Lupe Vélez frío (dirty chai) · 16 oz / 400 ml",
      "insumo": "Leche entera",
      "cantidad": 200,
      "unidad": "ml"
    },
    {
      "sku": "LFR-09",
      "producto": "Lupe Vélez frío (dirty chai) · 16 oz / 400 ml",
      "insumo": "Chai en polvo",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "LFR-09",
      "producto": "Lupe Vélez frío (dirty chai) · 16 oz / 400 ml",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "FRA-01",
      "producto": "Frappé chocolate blanco · 16 oz / 400 ml",
      "insumo": "Leche entera",
      "cantidad": 240,
      "unidad": "ml"
    },
    {
      "sku": "FRA-01",
      "producto": "Frappé chocolate blanco · 16 oz / 400 ml",
      "insumo": "Polvo chocolate blanco",
      "cantidad": 60,
      "unidad": "g"
    },
    {
      "sku": "FRA-01",
      "producto": "Frappé chocolate blanco · 16 oz / 400 ml",
      "insumo": "Azúcar",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "FRA-02",
      "producto": "Frappé chocolate mexicano · 16 oz / 400 ml",
      "insumo": "Leche entera",
      "cantidad": 240,
      "unidad": "ml"
    },
    {
      "sku": "FRA-02",
      "producto": "Frappé chocolate mexicano · 16 oz / 400 ml",
      "insumo": "Polvo chocolate mexicano",
      "cantidad": 60,
      "unidad": "g"
    },
    {
      "sku": "FRA-02",
      "producto": "Frappé chocolate mexicano · 16 oz / 400 ml",
      "insumo": "Azúcar",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "FRA-03",
      "producto": "Frappé chai · 16 oz / 400 ml",
      "insumo": "Leche entera",
      "cantidad": 240,
      "unidad": "ml"
    },
    {
      "sku": "FRA-03",
      "producto": "Frappé chai · 16 oz / 400 ml",
      "insumo": "Chai en polvo",
      "cantidad": 20,
      "unidad": "g"
    },
    {
      "sku": "FRA-03",
      "producto": "Frappé chai · 16 oz / 400 ml",
      "insumo": "Azúcar",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "FRA-04",
      "producto": "Frappé dirty chai · 16 oz / 400 ml",
      "insumo": "Leche entera",
      "cantidad": 180,
      "unidad": "ml"
    },
    {
      "sku": "FRA-04",
      "producto": "Frappé dirty chai · 16 oz / 400 ml",
      "insumo": "Chai en polvo",
      "cantidad": 20,
      "unidad": "g"
    },
    {
      "sku": "FRA-04",
      "producto": "Frappé dirty chai · 16 oz / 400 ml",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "FRA-04",
      "producto": "Frappé dirty chai · 16 oz / 400 ml",
      "insumo": "Azúcar",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "FRA-05",
      "producto": "Frappé matcha · 16 oz / 400 ml",
      "insumo": "Leche entera",
      "cantidad": 240,
      "unidad": "ml"
    },
    {
      "sku": "FRA-05",
      "producto": "Frappé matcha · 16 oz / 400 ml",
      "insumo": "Matcha",
      "cantidad": 67.5,
      "unidad": "g"
    },
    {
      "sku": "FRA-06",
      "producto": "Frappé taro · 16 oz / 400 ml",
      "insumo": "Leche entera",
      "cantidad": 240,
      "unidad": "ml"
    },
    {
      "sku": "FRA-06",
      "producto": "Frappé taro · 16 oz / 400 ml",
      "insumo": "Taro en polvo",
      "cantidad": 60,
      "unidad": "g"
    },
    {
      "sku": "FRA-06",
      "producto": "Frappé taro · 16 oz / 400 ml",
      "insumo": "Azúcar",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "FRA-07",
      "producto": "Frappé mocha · 16 oz / 400 ml",
      "insumo": "Leche entera",
      "cantidad": 180,
      "unidad": "ml"
    },
    {
      "sku": "FRA-07",
      "producto": "Frappé mocha · 16 oz / 400 ml",
      "insumo": "Polvo mocha",
      "cantidad": 60,
      "unidad": "g"
    },
    {
      "sku": "FRA-07",
      "producto": "Frappé mocha · 16 oz / 400 ml",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "FRA-07",
      "producto": "Frappé mocha · 16 oz / 400 ml",
      "insumo": "Azúcar",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "FRA-08",
      "producto": "Frappé caramel · 16 oz / 400 ml",
      "insumo": "Leche entera",
      "cantidad": 180,
      "unidad": "ml"
    },
    {
      "sku": "FRA-08",
      "producto": "Frappé caramel · 16 oz / 400 ml",
      "insumo": "Polvo caramelo",
      "cantidad": 60,
      "unidad": "g"
    },
    {
      "sku": "FRA-08",
      "producto": "Frappé caramel · 16 oz / 400 ml",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "FRA-08",
      "producto": "Frappé caramel · 16 oz / 400 ml",
      "insumo": "Azúcar",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "FRA-09",
      "producto": "Frappé coco · 16 oz / 400 ml",
      "insumo": "Leche entera",
      "cantidad": 180,
      "unidad": "ml"
    },
    {
      "sku": "FRA-09",
      "producto": "Frappé coco · 16 oz / 400 ml",
      "insumo": "Polvo coco",
      "cantidad": 60,
      "unidad": "g"
    },
    {
      "sku": "FRA-09",
      "producto": "Frappé coco · 16 oz / 400 ml",
      "insumo": "Café en grano",
      "cantidad": 18,
      "unidad": "g"
    },
    {
      "sku": "FRA-09",
      "producto": "Frappé coco · 16 oz / 400 ml",
      "insumo": "Azúcar",
      "cantidad": 15,
      "unidad": "g"
    },
    {
      "sku": "FRE-01",
      "producto": "Amalia Hernández (limonada natural) · 400 ml",
      "insumo": "Limón",
      "cantidad": 60,
      "unidad": "g"
    },
    {
      "sku": "FRE-01",
      "producto": "Amalia Hernández (limonada natural) · 400 ml",
      "insumo": "Agua purificada (garrafón)",
      "cantidad": 400,
      "unidad": "ml"
    },
    {
      "sku": "FRE-02",
      "producto": "Amalia Hernández (limonada mineral) · 400 ml",
      "insumo": "Limón",
      "cantidad": 60,
      "unidad": "g"
    },
    {
      "sku": "FRE-02",
      "producto": "Amalia Hernández (limonada mineral) · 400 ml",
      "insumo": "Agua mineral",
      "cantidad": 400,
      "unidad": "ml"
    },
    {
      "sku": "FRE-03",
      "producto": "Elvia Carrillo Puerto (naranjada natural) · 400 ml",
      "insumo": "Naranja",
      "cantidad": 400,
      "unidad": "g"
    },
    {
      "sku": "FRE-03",
      "producto": "Elvia Carrillo Puerto (naranjada natural) · 400 ml",
      "insumo": "Agua purificada (garrafón)",
      "cantidad": 200,
      "unidad": "ml"
    },
    {
      "sku": "FRE-04",
      "producto": "Elvia Carrillo Puerto (naranjada mineral) · 400 ml",
      "insumo": "Naranja",
      "cantidad": 400,
      "unidad": "g"
    },
    {
      "sku": "FRE-04",
      "producto": "Elvia Carrillo Puerto (naranjada mineral) · 400 ml",
      "insumo": "Agua mineral",
      "cantidad": 200,
      "unidad": "ml"
    },
    {
      "sku": "FRE-05",
      "producto": "Hermila Galindo (agua de sabor) · 400 ml",
      "insumo": "Saborizante para agua",
      "cantidad": 20,
      "unidad": "ml"
    },
    {
      "sku": "FRE-05",
      "producto": "Hermila Galindo (agua de sabor) · 400 ml",
      "insumo": "Agua purificada (garrafón)",
      "cantidad": 380,
      "unidad": "ml"
    },
    {
      "sku": "FRE-06",
      "producto": "Hermila Galindo (agua de horchata) · 400 ml",
      "insumo": "Agua de horchata (concentrado)",
      "cantidad": 65,
      "unidad": "ml"
    },
    {
      "sku": "FRE-06",
      "producto": "Hermila Galindo (agua de horchata) · 400 ml",
      "insumo": "Agua purificada (garrafón)",
      "cantidad": 335,
      "unidad": "ml"
    },
    {
      "sku": "FRE-07",
      "producto": "Hermila Galindo (agua de jamaica) · 400 ml",
      "insumo": "Agua de jamaica (concentrado)",
      "cantidad": 40,
      "unidad": "ml"
    },
    {
      "sku": "FRE-07",
      "producto": "Hermila Galindo (agua de jamaica) · 400 ml",
      "insumo": "Agua purificada (garrafón)",
      "cantidad": 360,
      "unidad": "ml"
    },
    {
      "sku": "REF-01",
      "producto": "Coca-Cola 600 ml",
      "insumo": "Coca-Cola 600 ml",
      "cantidad": 1,
      "unidad": "pz"
    },
    {
      "sku": "REF-02",
      "producto": "Coca-Cola Zero 600 ml",
      "insumo": "Coca-Cola Zero 600 ml",
      "cantidad": 1,
      "unidad": "pz"
    },
    {
      "sku": "MOD-01",
      "producto": "Shot extra de espresso",
      "insumo": "Café en grano",
      "cantidad": 9,
      "unidad": "g"
    },
    {
      "sku": "MOD-02",
      "producto": "Leche vegetal (almendra, coco)",
      "insumo": "Leche vegetal",
      "cantidad": 265,
      "unidad": "ml"
    },
    {
      "sku": "MOD-02",
      "producto": "Leche vegetal (almendra, coco)",
      "insumo": "Leche entera",
      "cantidad": -265,
      "unidad": "ml"
    },
    {
      "sku": "MOD-03",
      "producto": "Deslactosada",
      "insumo": "Leche deslactosada",
      "cantidad": 265,
      "unidad": "ml"
    },
    {
      "sku": "MOD-03",
      "producto": "Deslactosada",
      "insumo": "Leche entera",
      "cantidad": -265,
      "unidad": "ml"
    },
    {
      "sku": "MOD-04",
      "producto": "Para llevar 12 oz",
      "insumo": "Vaso papel 12 oz",
      "cantidad": 1,
      "unidad": "pz"
    },
    {
      "sku": "MOD-04",
      "producto": "Para llevar 12 oz",
      "insumo": "Tapa negra 10-20 oz",
      "cantidad": 1,
      "unidad": "pz"
    },
    {
      "sku": "MOD-05",
      "producto": "Para llevar 16 oz",
      "insumo": "Vaso papel 16 oz",
      "cantidad": 1,
      "unidad": "pz"
    },
    {
      "sku": "MOD-05",
      "producto": "Para llevar 16 oz",
      "insumo": "Tapa negra 10-20 oz",
      "cantidad": 1,
      "unidad": "pz"
    }
  ],
  "insumos": [
    {
      "insumo": "Totopos",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 90,
      "rendimiento": 100,
      "categoria": "Panadería & Masas"
    },
    {
      "insumo": "Salsa verde tatemada (preparada)",
      "unidad": "ml",
      "cantidad": 1000,
      "precio": 45,
      "rendimiento": 100,
      "categoria": "Salsas & Preparados"
    },
    {
      "insumo": "Salsa cremosa de chipotle (preparada)",
      "unidad": "ml",
      "cantidad": 1000,
      "precio": 75,
      "rendimiento": 100,
      "categoria": "Salsas & Preparados"
    },
    {
      "insumo": "Salsa roja (preparada)",
      "unidad": "ml",
      "cantidad": 1000,
      "precio": 55,
      "rendimiento": 100,
      "categoria": "Salsas & Preparados"
    },
    {
      "insumo": "Crema",
      "unidad": "ml",
      "cantidad": 1000,
      "precio": 85,
      "rendimiento": 100,
      "categoria": "Lácteos"
    },
    {
      "insumo": "Crema ligera",
      "unidad": "ml",
      "cantidad": 1000,
      "precio": 80,
      "rendimiento": 100,
      "categoria": "Lácteos"
    },
    {
      "insumo": "Queso adobera",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 145,
      "rendimiento": 100,
      "categoria": "Lácteos"
    },
    {
      "insumo": "Queso panela",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 120,
      "rendimiento": 100,
      "categoria": "Lácteos"
    },
    {
      "insumo": "Cebolla morada",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 24,
      "rendimiento": 90,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Cebolla blanca",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 18,
      "rendimiento": 90,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Cebolla caramelizada (preparada)",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 40,
      "rendimiento": 100,
      "categoria": "Salsas & Preparados"
    },
    {
      "insumo": "Frijoles refritos",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 35,
      "rendimiento": 100,
      "categoria": "Salsas & Preparados"
    },
    {
      "insumo": "Huevo",
      "unidad": "pz",
      "cantidad": 16,
      "precio": 41,
      "rendimiento": 100,
      "categoria": "Proteínas"
    },
    {
      "insumo": "Pechuga de pollo",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 170,
      "rendimiento": 75,
      "categoria": "Proteínas"
    },
    {
      "insumo": "Chistorra",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 140,
      "rendimiento": 85,
      "categoria": "Proteínas"
    },
    {
      "insumo": "Diezmillo",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 240,
      "rendimiento": 75,
      "categoria": "Proteínas"
    },
    {
      "insumo": "Jamón serrano",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 760,
      "rendimiento": 100,
      "categoria": "Proteínas"
    },
    {
      "insumo": "Jamón ahumado",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 200,
      "rendimiento": 100,
      "categoria": "Proteínas"
    },
    {
      "insumo": "Tocino",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 200,
      "rendimiento": 50,
      "categoria": "Proteínas"
    },
    {
      "insumo": "Baguette",
      "unidad": "pz",
      "cantidad": 1,
      "precio": 8,
      "rendimiento": 100,
      "categoria": "Panadería & Masas"
    },
    {
      "insumo": "Pan artesanal (porción)",
      "unidad": "pz",
      "cantidad": 1,
      "precio": 17.84,
      "rendimiento": 100,
      "categoria": "Panadería & Masas"
    },
    {
      "insumo": "Aguacate",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 37,
      "rendimiento": 65,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Jitomate",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 67.5,
      "rendimiento": 90,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Jitomate cherry",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 55,
      "rendimiento": 95,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Lechuga",
      "unidad": "g",
      "cantidad": 454,
      "precio": 35,
      "rendimiento": 95,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Arúgula",
      "unidad": "g",
      "cantidad": 200,
      "precio": 60,
      "rendimiento": 95,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Espinaca",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 49,
      "rendimiento": 95,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Pepino",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 15,
      "rendimiento": 85,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Pera",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 60,
      "rendimiento": 85,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Aceite de oliva",
      "unidad": "ml",
      "cantidad": 5000,
      "precio": 550,
      "rendimiento": 100,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Aderezo de la casa (preparado)",
      "unidad": "ml",
      "cantidad": 1000,
      "precio": null,
      "rendimiento": 100,
      "categoria": "Salsas & Preparados"
    },
    {
      "insumo": "Vinagreta balsámica con miel (preparada)",
      "unidad": "ml",
      "cantidad": 1000,
      "precio": null,
      "rendimiento": 100,
      "categoria": "Salsas & Preparados"
    },
    {
      "insumo": "Mezcla para hotcakes y waffles",
      "unidad": "pz",
      "cantidad": 5,
      "precio": 83.65,
      "rendimiento": 100,
      "categoria": "Panadería & Masas"
    },
    {
      "insumo": "Mezcla de brownie (waffle)",
      "unidad": "pz",
      "cantidad": 5,
      "precio": 95.23,
      "rendimiento": 100,
      "categoria": "Panadería & Masas"
    },
    {
      "insumo": "Mantequilla",
      "unidad": "g",
      "cantidad": 1000,
      "precio": null,
      "rendimiento": 100,
      "categoria": "Lácteos"
    },
    {
      "insumo": "Azúcar glass",
      "unidad": "g",
      "cantidad": 1000,
      "precio": null,
      "rendimiento": 100,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Canela molida",
      "unidad": "g",
      "cantidad": 100,
      "precio": 15.8,
      "rendimiento": 100,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Plátano",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 15.5,
      "rendimiento": 70,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Fresas",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 55,
      "rendimiento": 90,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Kiwi",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 125,
      "rendimiento": 80,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Nuez",
      "unidad": "g",
      "cantidad": 907,
      "precio": 240,
      "rendimiento": 100,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Coco rallado",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 95,
      "rendimiento": 100,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Arándanos",
      "unidad": "g",
      "cantidad": 1200,
      "precio": 110,
      "rendimiento": 100,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Lechera",
      "unidad": "g",
      "cantidad": 900,
      "precio": 61.38,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Miel de maple",
      "unidad": "ml",
      "cantidad": 1200,
      "precio": 69.5,
      "rendimiento": 100,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Chocolate Hershey's (jarabe)",
      "unidad": "g",
      "cantidad": 3400,
      "precio": 278.25,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Tortilla de maíz",
      "unidad": "pz",
      "cantidad": 15,
      "precio": 28,
      "rendimiento": 100,
      "categoria": "Panadería & Masas"
    },
    {
      "insumo": "Birria de res (preparada)",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 650,
      "rendimiento": 100,
      "categoria": "Proteínas"
    },
    {
      "insumo": "Consomé de birria",
      "unidad": "ml",
      "cantidad": 1000,
      "precio": 0,
      "rendimiento": 100,
      "categoria": "Proteínas"
    },
    {
      "insumo": "Cilantro",
      "unidad": "g",
      "cantidad": 1000,
      "precio": null,
      "rendimiento": 70,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Limón",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 20,
      "rendimiento": 100,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Naranja",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 13,
      "rendimiento": 100,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Guisado del día",
      "unidad": "g",
      "cantidad": 1000,
      "precio": null,
      "rendimiento": 100,
      "categoria": "Proteínas"
    },
    {
      "insumo": "Café en grano",
      "unidad": "g",
      "cantidad": 8000,
      "precio": 2341,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Leche entera",
      "unidad": "ml",
      "cantidad": 12000,
      "precio": 370.32,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Leche vegetal",
      "unidad": "ml",
      "cantidad": 5676,
      "precio": 194.37,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Matcha",
      "unidad": "g",
      "cantidad": 1590,
      "precio": 767,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Taro en polvo",
      "unidad": "g",
      "cantidad": 1590,
      "precio": 767,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Chai en polvo",
      "unidad": "g",
      "cantidad": 700,
      "precio": 419,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Jarabe saborizado",
      "unidad": "ml",
      "cantidad": 750,
      "precio": null,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Azúcar",
      "unidad": "g",
      "cantidad": 1000,
      "precio": 27.5,
      "rendimiento": 100,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Agua mineral",
      "unidad": "ml",
      "cantidad": 16000,
      "precio": 147.3,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Spring mix orgánico (Earthbound)",
      "unidad": "g",
      "cantidad": 454,
      "precio": 98,
      "rendimiento": 95,
      "categoria": "Frutas, Verduras & Abarrotes"
    },
    {
      "insumo": "Leche deslactosada",
      "unidad": "ml",
      "cantidad": 12000,
      "precio": 366.23,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Agua de jamaica (concentrado)",
      "unidad": "ml",
      "cantidad": 5000,
      "precio": 394.86,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Agua de horchata (concentrado)",
      "unidad": "ml",
      "cantidad": 3710,
      "precio": 259,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Coca-Cola Zero 600 ml",
      "unidad": "pz",
      "cantidad": 12,
      "precio": 235.28,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Coca-Cola 600 ml",
      "unidad": "pz",
      "cantidad": 24,
      "precio": 472.62,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Polvo chocolate blanco",
      "unidad": "g",
      "cantidad": 1300,
      "precio": 314,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Polvo chocolate mexicano",
      "unidad": "g",
      "cantidad": 1300,
      "precio": 387,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Polvo mocha",
      "unidad": "g",
      "cantidad": 1590,
      "precio": 705,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Polvo caramelo",
      "unidad": "g",
      "cantidad": 1590,
      "precio": 705,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Polvo coco",
      "unidad": "g",
      "cantidad": 1590,
      "precio": 767,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Vaso papel 12 oz",
      "unidad": "pz",
      "cantidad": 50,
      "precio": 68.32,
      "rendimiento": 100,
      "categoria": "Empaques"
    },
    {
      "insumo": "Vaso papel 16 oz",
      "unidad": "pz",
      "cantidad": 50,
      "precio": 81.13,
      "rendimiento": 100,
      "categoria": "Empaques"
    },
    {
      "insumo": "Tapa negra 10-20 oz",
      "unidad": "pz",
      "cantidad": 50,
      "precio": 48.14,
      "rendimiento": 100,
      "categoria": "Empaques"
    },
    {
      "insumo": "Agua purificada (garrafón)",
      "unidad": "ml",
      "cantidad": 20000,
      "precio": 45,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    },
    {
      "insumo": "Saborizante para agua",
      "unidad": "ml",
      "cantidad": 1000,
      "precio": 140,
      "rendimiento": 100,
      "categoria": "Barra & Bebidas"
    }
  ]
};
