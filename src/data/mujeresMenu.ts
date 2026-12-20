// Las mujeres que dan nombre a los platillos y bebidas de Dominica Brunch.
// `clave` es el inicio del nombre del producto en el menú: sirve para mostrar
// qué platillos llevan su nombre.

export type Epoca =
  | 'Independencia'
  | 'Revolución'
  | 'Letras'
  | 'Artes'
  | 'Cine y música'
  | 'Derechos y ciencia';

export interface MujerMenu {
  clave: string;
  nombre: string;
  años: string;
  origen: string;
  epoca: Epoca;
  titulo: string;
  // ¿Quién fue? (una línea)
  quienEs: string;
  // ¿Qué hizo?
  historia: string;
}

export const MUJERES_MENU: MujerMenu[] = [
  // Independencia y siglo XIX
  {
    clave: 'Josefa Ortiz de Domínguez',
    nombre: 'Josefa Ortiz de Domínguez',
    años: '1768 – 1829',
    origen: 'Valladolid (hoy Morelia), Michoacán',
    epoca: 'Independencia',
    titulo: 'La Corregidora de Querétaro',
    quienEs: 'Insurgente y esposa del corregidor de Querétaro, conocida como «La Corregidora».',
    historia:
      'Formó parte de la conspiración de Querétaro. En septiembre de 1810, al saber que el plan había sido descubierto, logró avisar a Hidalgo y Allende, lo que adelantó el inicio de la guerra de Independencia. Fue encarcelada varias veces por su apoyo a la causa.'
  },
  {
    clave: 'Leona Vicario',
    nombre: 'Leona Vicario',
    años: '1789 – 1842',
    origen: 'Ciudad de México',
    epoca: 'Independencia',
    titulo: 'Benemérita Madre de la Patria',
    quienEs: 'Insurgente, periodista y benefactora de la Independencia de México.',
    historia:
      'Usó su fortuna e influencia para financiar a los insurgentes y les enviaba información y mensajes cifrados. Fue apresada y escapó para unirse a la lucha junto a Andrés Quintana Roo. Se le considera una de las primeras periodistas de México.'
  },
  {
    clave: 'Antonia Nava',
    nombre: 'Antonia Nava de Catalán, «La Generala»',
    años: '1779 – 1843',
    origen: 'Tixtla, Guerrero',
    epoca: 'Independencia',
    titulo: 'Insurgente del sur',
    quienEs: 'Insurgente guerrerense que peleó en la guerra de Independencia.',
    historia:
      'Combatió en la Independencia junto a su esposo en las tropas de Nicolás Bravo. Durante un sitio en el que la tropa pasaba hambre, ofreció su propia vida para alimentar a los soldados; por su valor la llamaron «La Generala».'
  },
  {
    clave: 'Mariana Rodríguez del Toro',
    nombre: 'Mariana Rodríguez del Toro de Lazarín',
    años: '1775 – 1821',
    origen: 'Ciudad de México',
    epoca: 'Independencia',
    titulo: 'Conspiradora insurgente',
    quienEs: 'Insurgente de la Ciudad de México que conspiró a favor de la Independencia.',
    historia:
      'Tras la captura de Hidalgo en 1811, organizó en su casa un plan para secuestrar al virrey y cambiarlo por los líderes insurgentes. La conspiración fue descubierta y ella pasó años en prisión sin delatar a sus compañeros.'
  },
  {
    clave: 'Gertrudis Bocanegra',
    nombre: 'Gertrudis Bocanegra',
    años: '1765 – 1817',
    origen: 'Pátzcuaro, Michoacán',
    epoca: 'Independencia',
    titulo: 'Heroína de Pátzcuaro',
    quienEs: 'Insurgente michoacana, mártir de la Independencia.',
    historia:
      'Apoyó la Independencia como mensajera y organizadora entre los insurgentes de Michoacán. Fue capturada y, al negarse a delatar a sus compañeros, fue fusilada en la plaza de Pátzcuaro en 1817.'
  },
  {
    clave: 'Rita Pérez de Moreno',
    nombre: 'Rita Pérez de Moreno',
    años: '1779 – 1861',
    origen: 'Los Altos de Jalisco',
    epoca: 'Independencia',
    titulo: 'Insurgente de Los Altos',
    quienEs: 'Insurgente jalisciense que defendió el Fuerte del Sombrero.',
    historia:
      'Luchó junto a su esposo Pedro Moreno en el Fuerte del Sombrero, en Los Altos de Jalisco, donde atendía a heridos y organizaba los víveres de la tropa. Perdió a varios de sus hijos en la guerra y fue hecha prisionera.'
  },
  {
    clave: 'La Güera Rodríguez',
    nombre: 'María Ignacia Rodríguez, «La Güera Rodríguez»',
    años: '1778 – 1850',
    origen: 'Ciudad de México',
    epoca: 'Independencia',
    titulo: 'Figura de la sociedad novohispana',
    quienEs: 'Mujer de la alta sociedad de la Nueva España, famosa por su ingenio e influencia.',
    historia:
      'Famosa por su ingenio y su belleza, fue una de las mujeres más influyentes de su época. Se le atribuye haber simpatizado con la causa insurgente y una estrecha amistad con Agustín de Iturbide.'
  },
  {
    clave: 'Margarita Maza',
    nombre: 'Margarita Maza',
    años: '1826 – 1871',
    origen: 'Oaxaca',
    epoca: 'Independencia',
    titulo: 'Compañera de Benito Juárez',
    quienEs: 'Esposa de Benito Juárez y defensora de la República.',
    historia:
      'Esposa de Benito Juárez. Durante la Intervención francesa sostuvo a su familia en el exilio en Estados Unidos y reunió apoyos y fondos para la causa de la República.'
  },
  {
    clave: 'Carlota de Bélgica',
    nombre: 'Carlota de Bélgica',
    años: '1840 – 1927',
    origen: 'Bruselas, Bélgica',
    epoca: 'Independencia',
    titulo: 'Emperatriz de México',
    quienEs: 'Princesa belga que fue emperatriz de México junto a Maximiliano.',
    historia:
      'Esposa de Maximiliano de Habsburgo y emperatriz durante el Segundo Imperio (1864 – 1867). Impulsó obras de beneficencia y gobernó como regente durante las ausencias del emperador; viajó a Europa a pedir apoyo para el imperio.'
  },

  // Revolución
  {
    clave: 'Carmen Serdán',
    nombre: 'Carmen Serdán',
    años: '1875 – 1948',
    origen: 'Puebla',
    epoca: 'Revolución',
    titulo: 'Precursora de la Revolución',
    quienEs: 'Revolucionaria poblana, de las primeras en tomar las armas contra Porfirio Díaz.',
    historia:
      'Maderista y antirreeleccionista. El 18 de noviembre de 1910 defendió con sus hermanos su casa en Puebla del ataque de la policía porfirista, uno de los primeros enfrentamientos de la Revolución Mexicana.'
  },
  {
    clave: 'Las Adelitas',
    nombre: 'Las Adelitas',
    años: '1910 – 1920',
    origen: 'Todo México',
    epoca: 'Revolución',
    titulo: 'Las soldaderas',
    quienEs: 'Las mujeres soldado (soldaderas) de la Revolución Mexicana.',
    historia:
      'Así se conoce a las miles de mujeres que participaron en la Revolución: cocinaban, curaban, cargaban armas y muchas combatieron. El nombre viene del famoso corrido «La Adelita».'
  },
  {
    clave: 'Juana Gallo',
    nombre: 'Juana Gallo',
    años: 'Revolución Mexicana',
    origen: 'Zacatecas',
    epoca: 'Revolución',
    titulo: 'Soldadera legendaria',
    quienEs: 'Soldadera zacatecana de la Revolución, convertida en leyenda.',
    historia:
      'Nombre con el que se recuerda a Ángela Ramos, soldadera zacatecana que según la tradición encabezó a otras mujeres en la lucha revolucionaria. Su historia inspiró canciones y una película protagonizada por María Félix.'
  },
  {
    clave: 'Juana Belén',
    nombre: 'Juana Belén Gutiérrez de Mendoza',
    años: '1875 – 1942',
    origen: 'San Juan del Río, Durango',
    epoca: 'Revolución',
    titulo: 'Periodista antiporfirista',
    quienEs: 'Periodista, maestra y luchadora social contra el porfiriato.',
    historia:
      'Fundó el periódico «Vésper» en 1901 para criticar al régimen de Porfirio Díaz, por lo que fue encarcelada varias veces. Defendió los derechos de los trabajadores, de los pueblos indígenas y de las mujeres.'
  },
  {
    clave: 'Nellie',
    nombre: 'Nellie Campobello',
    años: '1900 – 1986',
    origen: 'Villa Ocampo, Durango',
    epoca: 'Revolución',
    titulo: 'Escritora y bailarina',
    quienEs: 'Escritora y bailarina duranguense que contó la Revolución.',
    historia:
      'Escribió «Cartucho» (1931), relatos de la Revolución vista con ojos de niña en el norte del país. También fue bailarina y dirigió por décadas la Escuela Nacional de Danza.'
  },

  // Derechos y ciencia
  {
    clave: 'Hermila Galindo',
    nombre: 'Hermila Galindo',
    años: '1886 – 1954',
    origen: 'Lerdo, Durango',
    epoca: 'Derechos y ciencia',
    titulo: 'Pionera del voto femenino',
    quienEs: 'Feminista y política, pionera de la lucha por el voto de las mujeres.',
    historia:
      'Feminista y colaboradora de Venustiano Carranza. Fundó la revista «La Mujer Moderna» y pidió el voto para las mujeres ante el Congreso Constituyente de 1916 – 1917. Fue de las primeras mujeres en buscar una diputación federal.'
  },
  {
    clave: 'Elvia Carrillo Puerto',
    nombre: 'Elvia Carrillo Puerto',
    años: '1878 – 1967',
    origen: 'Motul, Yucatán',
    epoca: 'Derechos y ciencia',
    titulo: 'La Monja Roja del Mayab',
    quienEs: 'Feminista yucateca y una de las primeras diputadas de México.',
    historia:
      'Feminista y sufragista yucateca. En 1923 fue una de las primeras mujeres electas diputadas en México, al Congreso de Yucatán, y luchó toda su vida por los derechos políticos de las mujeres.'
  },
  {
    clave: 'Matilde Montoya',
    nombre: 'Matilde Montoya',
    años: '1859 – 1938',
    origen: 'Ciudad de México',
    epoca: 'Derechos y ciencia',
    titulo: 'Primera médica de México',
    quienEs: 'La primera mujer médica titulada en México.',
    historia:
      'En 1887 se convirtió en la primera mujer en titularse como médica en México, después de enfrentar el rechazo de la Escuela de Medicina; el presidente Porfirio Díaz intervino para que pudiera presentar su examen.'
  },

  // Letras
  {
    clave: 'Sor Juana',
    nombre: 'Sor Juana Inés de la Cruz',
    años: '1648 – 1695',
    origen: 'San Miguel Nepantla, Estado de México',
    epoca: 'Letras',
    titulo: 'La Décima Musa',
    quienEs: 'Monja, poeta y pensadora de la Nueva España; la gran escritora del virreinato.',
    historia:
      'Monja, poeta, dramaturga y pensadora de la Nueva España. Escribió «Primero sueño» y la «Respuesta a Sor Filotea», donde defendió el derecho de las mujeres a estudiar. Es una de las grandes voces de la literatura en español.'
  },
  {
    clave: 'Rosario Castellanos',
    nombre: 'Rosario Castellanos',
    años: '1925 – 1974',
    origen: 'Ciudad de México (creció en Comitán, Chiapas)',
    epoca: 'Letras',
    titulo: 'Escritora y diplomática',
    quienEs: 'Poeta, novelista, ensayista feminista y diplomática.',
    historia:
      'Poeta, novelista y ensayista. En «Balún Canán» y «Oficio de tinieblas» retrató la vida de los pueblos indígenas de Chiapas, y fue una voz central del feminismo mexicano. Fue embajadora de México en Israel.'
  },
  {
    clave: 'Elena Garro',
    nombre: 'Elena Garro',
    años: '1916 – 1998',
    origen: 'Puebla',
    epoca: 'Letras',
    titulo: 'Novelista y dramaturga',
    quienEs: 'Novelista, cuentista y dramaturga poblana.',
    historia:
      'Autora de «Los recuerdos del porvenir» (1963), novela que ganó el Premio Xavier Villaurrutia y es considerada precursora del realismo mágico. También escribió teatro y cuento.'
  },
  {
    clave: 'Laura Esquivel',
    nombre: 'Laura Esquivel',
    años: '1950',
    origen: 'Ciudad de México',
    epoca: 'Letras',
    titulo: 'Escritora',
    quienEs: 'Escritora, autora de «Como agua para chocolate».',
    historia:
      'Autora de «Como agua para chocolate» (1989), novela que une cocina y emociones y que se tradujo a decenas de idiomas y se llevó al cine. También ha sido legisladora federal.'
  },
  {
    clave: 'Antonieta Rivas Mercado',
    nombre: 'Antonieta Rivas Mercado',
    años: '1900 – 1931',
    origen: 'Ciudad de México',
    epoca: 'Letras',
    titulo: 'Escritora y mecenas',
    quienEs: 'Escritora, promotora cultural y mecenas de las artes.',
    historia:
      'Impulsó la cultura del México posrevolucionario: apoyó el Teatro de Ulises y a los escritores de Los Contemporáneos y ayudó a financiar la Orquesta Sinfónica de México. Participó en la campaña presidencial de José Vasconcelos en 1929.'
  },

  // Artes
  {
    clave: 'Frida Kahlo',
    nombre: 'Frida Kahlo',
    años: '1907 – 1954',
    origen: 'Coyoacán, Ciudad de México',
    epoca: 'Artes',
    titulo: 'Pintora',
    quienEs: 'Pintora mexicana, ícono mundial del arte.',
    historia:
      'Sus autorretratos, llenos de dolor, color e identidad mexicana, la volvieron un ícono mundial del arte. Su casa, la Casa Azul de Coyoacán, hoy es museo.'
  },
  {
    clave: 'María Izquierdo',
    nombre: 'María Izquierdo',
    años: '1902 – 1955',
    origen: 'San Juan de los Lagos, Jalisco',
    epoca: 'Artes',
    titulo: 'Pintora',
    quienEs: 'Pintora jalisciense del México popular.',
    historia:
      'Pintó la vida, los colores y las tradiciones del México popular. En 1930 fue la primera mujer mexicana en presentar una exposición individual en Estados Unidos.'
  },
  {
    clave: 'Remedios Varo',
    nombre: 'Remedios Varo',
    años: '1908 – 1963',
    origen: 'Anglès, España',
    epoca: 'Artes',
    titulo: 'Pintora surrealista',
    quienEs: 'Pintora surrealista española que hizo su obra en México.',
    historia:
      'Llegó exiliada a México en 1941 y aquí creó casi toda su obra: cuadros llenos de misterio, ciencia y fantasía que la convirtieron en una de las grandes del surrealismo.'
  },
  {
    clave: 'Leonora Carrington',
    nombre: 'Leonora Carrington',
    años: '1917 – 2011',
    origen: 'Lancashire, Inglaterra',
    epoca: 'Artes',
    titulo: 'Pintora y escritora surrealista',
    quienEs: 'Pintora y escritora surrealista inglesa, nacionalizada mexicana.',
    historia:
      'Vivió en México desde 1942 y se nacionalizó mexicana. Pintora, escultora y escritora surrealista, amiga cercana de Remedios Varo; su obra está llena de seres fantásticos y mitología.'
  },
  {
    clave: 'Nahui Olin',
    nombre: 'Nahui Olin (Carmen Mondragón)',
    años: '1893 – 1978',
    origen: 'Ciudad de México',
    epoca: 'Artes',
    titulo: 'Pintora, poeta y modelo',
    quienEs: 'Pintora, poeta y modelo de la vanguardia de los años veinte.',
    historia:
      'Artista libre y adelantada a su tiempo. Adoptó el nombre náhuatl Nahui Olin, que alude al movimiento del sol, y fue pintora, poeta y modelo de los grandes artistas de los años veinte.'
  },
  {
    clave: 'Amalia Hernández',
    nombre: 'Amalia Hernández',
    años: '1917 – 2000',
    origen: 'Ciudad de México',
    epoca: 'Artes',
    titulo: 'Bailarina y coreógrafa',
    quienEs: 'Bailarina y coreógrafa, fundadora del Ballet Folklórico de México.',
    historia:
      'Fundó en 1952 el Ballet Folklórico de México, que llevó las danzas tradicionales de todo el país a los escenarios del mundo.'
  },
  {
    clave: 'María Sabina',
    nombre: 'María Sabina',
    años: 'c. 1894 – 1985',
    origen: 'Huautla de Jiménez, Oaxaca',
    epoca: 'Artes',
    titulo: 'Sabia mazateca',
    quienEs: 'Curandera y sabia mazateca de Oaxaca.',
    historia:
      'Curandera y poeta oral mazateca. Sus cantos de sanación, en lengua mazateca, son considerados poesía y patrimonio cultural, y la volvieron conocida en todo el mundo.'
  },

  // Cine y música
  {
    clave: 'Dolores del Río',
    nombre: 'Dolores del Río',
    años: '1904 – 1983',
    origen: 'Durango',
    epoca: 'Cine y música',
    titulo: 'Estrella de Hollywood y del cine mexicano',
    quienEs: 'Actriz duranguense, estrella de Hollywood y del cine mexicano.',
    historia:
      'Fue la primera gran estrella latinoamericana de Hollywood y después figura de la Época de Oro del cine mexicano, con películas como «María Candelaria» (1943), premiada en Cannes.'
  },
  {
    clave: 'María Félix',
    nombre: 'María Félix, «La Doña»',
    años: '1914 – 2002',
    origen: 'Álamos, Sonora',
    epoca: 'Cine y música',
    titulo: 'Diva de la Época de Oro',
    quienEs: 'Actriz sonorense, diva de la Época de Oro del cine mexicano.',
    historia:
      'Una de las actrices más famosas del cine mexicano. Su papel en «Doña Bárbara» (1943) le dio el apodo de «La Doña». Fue símbolo de carácter, elegancia e independencia.'
  },
  {
    clave: 'Lupe Vélez',
    nombre: 'Lupe Vélez',
    años: '1908 – 1944',
    origen: 'San Luis Potosí',
    epoca: 'Cine y música',
    titulo: 'Actriz de Hollywood',
    quienEs: 'Actriz potosina que triunfó en Hollywood.',
    historia:
      'Triunfó en Hollywood en los años veinte a cuarenta, en el cine mudo y luego en comedias como la serie «Mexican Spitfire». Fue una de las primeras mexicanas en ser estrella en Estados Unidos.'
  },
  {
    clave: 'Silvia Pinal',
    nombre: 'Silvia Pinal',
    años: '1931 – 2024',
    origen: 'Guaymas, Sonora',
    epoca: 'Cine y música',
    titulo: 'Actriz',
    quienEs: 'Actriz sonorense de cine, teatro y televisión.',
    historia:
      'Diva del cine, el teatro y la televisión. Protagonizó «Viridiana» (1961), de Luis Buñuel, ganadora de la Palma de Oro en Cannes, y condujo «Mujer, casos de la vida real» durante muchos años.'
  },
  {
    clave: 'Lola Beltrán',
    nombre: 'Lola Beltrán, «Lola la Grande»',
    años: '1932 – 1996',
    origen: 'El Rosario, Sinaloa',
    epoca: 'Cine y música',
    titulo: 'Cantante de música ranchera',
    quienEs: 'Cantante sinaloense de música ranchera.',
    historia:
      'Una de las grandes voces de la canción ranchera, famosa por «Cucurrucucú paloma». Llevó la música mexicana a escenarios de todo el mundo.'
  },
  {
    clave: 'Consuelo',
    nombre: 'Consuelo Velázquez',
    años: '1916 – 2005',
    origen: 'Ciudad Guzmán, Jalisco',
    epoca: 'Cine y música',
    titulo: 'Pianista y compositora',
    quienEs: 'Pianista y compositora jalisciense, autora de «Bésame mucho».',
    historia:
      'Compuso «Bésame mucho» (1940), una de las canciones mexicanas más grabadas e interpretadas en el mundo.'
  }
];
