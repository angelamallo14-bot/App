const ACT = {};   // acciones de la interfaz (las rellenan los demás archivos)
/* =========================================================
   DATOS: ingredientes, menús, comida libre y rutina de gym
   (valores aproximados, pensados para uso personal)
   ========================================================= */

/* ---------- Ingredientes ----------
   u: 'g' | 'ml' -> kcal y proteína por 100 g/ml
   u: 'ud'       -> kcal y proteína por unidad
   c: categoría para la lista de la compra               */
const CAT = {
  carne: 'Carne y pescado',
  lacteo: 'Huevos y lácteos',
  verdura: 'Fruta y verdura',
  pan: 'Pan, arroz y pasta',
  despensa: 'Despensa y frutos secos'
};

const INGS = {
  // Carne y pescado
  pollo:   { n: 'Pechuga de pollo', u: 'g', k: 110, p: 23, c: 'carne' },
  contram: { n: 'Contramuslo de pollo', u: 'g', k: 170, p: 19, c: 'carne' },
  pavo:    { n: 'Fiambre de pavo', u: 'g', k: 105, p: 17, c: 'carne' },
  ternera: { n: 'Ternera picada magra', u: 'g', k: 175, p: 20, c: 'carne' },
  filete:  { n: 'Filete de ternera magra', u: 'g', k: 130, p: 21, c: 'carne' },
  lomo:    { n: 'Lomo de cerdo', u: 'g', k: 140, p: 21, c: 'carne' },
  serrano: { n: 'Jamón serrano', u: 'g', k: 230, p: 30, c: 'carne' },
  cocido:  { n: 'Jamón cocido', u: 'g', k: 110, p: 18, c: 'carne' },
  salmon:  { n: 'Salmón fresco', u: 'g', k: 200, p: 20, c: 'carne' },
  ahumado: { n: 'Salmón ahumado', u: 'g', k: 180, p: 22, c: 'carne' },
  merluza: { n: 'Merluza', u: 'g', k: 80, p: 17, c: 'carne' },
  atun:    { n: 'Atún al natural (lata)', u: 'g', k: 110, p: 25, c: 'carne' },
  gambas:  { n: 'Gambas peladas', u: 'g', k: 85, p: 18, c: 'carne' },
  // Huevos y lácteos
  huevo:   { n: 'huevo', pl: 'huevos', u: 'ud', k: 90, p: 7.5, c: 'lacteo' },
  leche:   { n: 'Leche semidesnatada', u: 'ml', k: 46, p: 3.4, c: 'lacteo' },
  skyr:    { n: 'Skyr natural', u: 'g', k: 63, p: 11, c: 'lacteo' },
  griego:  { n: 'Yogur griego natural', u: 'g', k: 115, p: 6, c: 'lacteo' },
  yogur:   { n: 'yogur natural', pl: 'yogures naturales', u: 'ud', k: 75, p: 5, c: 'lacteo' },
  requeson:{ n: 'Requesón', u: 'g', k: 100, p: 11, c: 'lacteo' },
  burgos:  { n: 'Queso fresco tipo Burgos', u: 'g', k: 175, p: 12, c: 'lacteo' },
  mozza:   { n: 'Mozzarella light', u: 'g', k: 240, p: 18, c: 'lacteo' },
  whey:    { n: 'cacito de proteína en polvo', pl: 'cacitos de proteína en polvo', u: 'ud', k: 115, p: 24, c: 'lacteo' },
  // Fruta y verdura
  tomate:  { n: 'Tomate', u: 'g', k: 20, p: 0.9, c: 'verdura' },
  tomatri: { n: 'Tomate triturado', u: 'g', k: 30, p: 1.3, c: 'verdura' },
  cebolla: { n: 'Cebolla', u: 'g', k: 40, p: 1.1, c: 'verdura' },
  pimiento:{ n: 'Pimiento', u: 'g', k: 25, p: 1, c: 'verdura' },
  calabacin:{ n: 'Calabacín', u: 'g', k: 17, p: 1.2, c: 'verdura' },
  berenjena:{ n: 'Berenjena', u: 'g', k: 25, p: 1, c: 'verdura' },
  champi:  { n: 'Champiñones', u: 'g', k: 25, p: 3, c: 'verdura' },
  espinacas:{ n: 'Espinacas', u: 'g', k: 25, p: 2.9, c: 'verdura' },
  brocoli: { n: 'Brócoli', u: 'g', k: 35, p: 2.8, c: 'verdura' },
  judias:  { n: 'Judías verdes', u: 'g', k: 30, p: 1.8, c: 'verdura' },
  zanahoria:{ n: 'Zanahoria', u: 'g', k: 40, p: 0.9, c: 'verdura' },
  ensalada:{ n: 'Ensalada (lechuga, canónigos…)', u: 'g', k: 15, p: 1.3, c: 'verdura' },
  pepino:  { n: 'Pepino', u: 'g', k: 15, p: 0.7, c: 'verdura' },
  calabaza:{ n: 'Calabaza', u: 'g', k: 26, p: 1, c: 'verdura' },
  esparragos:{ n: 'Espárragos verdes', u: 'g', k: 20, p: 2.2, c: 'verdura' },
  col:     { n: 'Repollo', u: 'g', k: 25, p: 1.3, c: 'verdura' },
  verduras:{ n: 'Verdura para saltear (mezcla)', u: 'g', k: 35, p: 2, c: 'verdura' },
  patata:  { n: 'Patata', u: 'g', k: 77, p: 2, c: 'verdura' },
  boniato: { n: 'Boniato', u: 'g', k: 86, p: 1.6, c: 'verdura' },
  platano: { n: 'plátano', pl: 'plátanos', u: 'ud', k: 105, p: 1.2, c: 'verdura' },
  manzana: { n: 'manzana', pl: 'manzanas', u: 'ud', k: 80, p: 0.4, c: 'verdura' },
  naranja: { n: 'naranja', pl: 'naranjas', u: 'ud', k: 60, p: 1.2, c: 'verdura' },
  kiwi:    { n: 'kiwi', pl: 'kiwis', u: 'ud', k: 45, p: 0.8, c: 'verdura' },
  mandarina:{ n: 'mandarina', pl: 'mandarinas', u: 'ud', k: 40, p: 0.7, c: 'verdura' },
  pera:    { n: 'pera', pl: 'peras', u: 'ud', k: 90, p: 0.6, c: 'verdura' },
  fresas:  { n: 'Fresas', u: 'g', k: 33, p: 0.7, c: 'verdura' },
  rojos:   { n: 'Frutos rojos', u: 'g', k: 45, p: 1, c: 'verdura' },
  // Pan, arroz y pasta
  pan:     { n: 'Pan de masa madre / barra', u: 'g', k: 270, p: 9, c: 'pan' },
  avena:   { n: 'Copos de avena', u: 'g', k: 370, p: 13, c: 'pan' },
  arroz:   { n: 'Arroz', u: 'g', k: 350, p: 7, c: 'pan' },
  pasta:   { n: 'Pasta', u: 'g', k: 355, p: 12, c: 'pan' },
  cuscus:  { n: 'Cuscús', u: 'g', k: 360, p: 12, c: 'pan' },
  quinoa:  { n: 'Quinoa', u: 'g', k: 370, p: 14, c: 'pan' },
  noodles: { n: 'Noodles de arroz', u: 'g', k: 360, p: 6, c: 'pan' },
  fideos:  { n: 'Fideos finos de sopa', u: 'g', k: 355, p: 12, c: 'pan' },
  wrap:    { n: 'wrap de trigo', pl: 'wraps de trigo', u: 'ud', k: 130, p: 3.5, c: 'pan' },
  tortitas:{ n: 'tortita de arroz', pl: 'tortitas de arroz', u: 'ud', k: 35, p: 0.8, c: 'pan' },
  // Despensa
  garbanzos:{ n: 'Garbanzos cocidos (bote)', u: 'g', k: 130, p: 8, c: 'despensa' },
  lentejas:{ n: 'Lentejas cocidas (bote)', u: 'g', k: 115, p: 8, c: 'despensa' },
  aceite:  { n: 'Aceite de oliva virgen extra', u: 'ml', k: 820, p: 0, c: 'despensa' },
  almendras:{ n: 'Almendras', u: 'g', k: 600, p: 21, c: 'despensa' },
  nueces:  { n: 'Nueces', u: 'g', k: 650, p: 15, c: 'despensa' },
  cacahuete:{ n: 'Crema de cacahuete 100 %', u: 'g', k: 600, p: 25, c: 'despensa' },
  choco:   { n: 'Chocolate negro 70 %', u: 'g', k: 580, p: 8, c: 'despensa' },
  chia:    { n: 'Semillas de chía', u: 'g', k: 485, p: 17, c: 'despensa' },
  miel:    { n: 'cucharada de miel', pl: 'cucharadas de miel', u: 'ud', k: 60, p: 0, c: 'despensa' },
  hummus:  { n: 'Hummus', u: 'g', k: 250, p: 7, c: 'despensa' }
};

/* Calcula kcal y proteína de una comida a partir de sus ingredientes */
function mealTotals(ings, f = 1) {
  let k = 0, p = 0;
  for (const [id, q] of ings) {
    const i = INGS[id];
    const m = i.u === 'ud' ? q : q / 100;
    k += i.k * m; p += i.p * m;
  }
  return { k: Math.round(k * f), p: Math.round(p * f) };
}

/* ---------- Menús ----------
   slot: desayuno | comida | merienda | cena
   ings: [ingrediente, cantidad en g / ml / unidades]         */
const SLOTS = [
  { id: 'desayuno', n: 'Desayuno', e: '🥐', share: 0.20 },
  { id: 'comida',   n: 'Comida',   e: '🍽️', share: 0.35 },
  { id: 'merienda', n: 'Merienda', e: '🍓', share: 0.15 },
  { id: 'cena',     n: 'Cena',     e: '🌙', share: 0.30 }
];

const MEALS_RAW = [
  /* ===== DESAYUNOS ===== */
  ['d1', 'desayuno', 'Tosta rústica de tomate rallado, jamón y huevo',
   'Pan de masa madre tostado con tomate rallado y un chorrito de AOVE, jamón serrano y un huevo a la plancha con pimienta.',
   [['pan', 70], ['tomate', 60], ['aceite', 8], ['serrano', 30], ['huevo', 1]]],
  ['d2', 'desayuno', 'Porridge cremoso de plátano y cacahuete',
   'Avena cocida con leche y canela, plátano en rodajas, crema de cacahuete y un cucharón de skyr por encima.',
   [['avena', 40], ['leche', 150], ['platano', 1], ['cacahuete', 10], ['skyr', 100]]],
  ['d3', 'desayuno', 'Tortitas fit de avena con frutos rojos',
   'Tortitas de avena, huevo, claras y plátano machacado. Se sirven con frutos rojos y canela.',
   [['avena', 55], ['huevo', 1], ['clara', 50], ['platano', 1], ['rojos', 50]]],
  ['d4', 'desayuno', 'Tosta de requesón, nueces y miel',
   'Pan tostado con requesón cremoso, nueces troceadas y un hilo de miel. Dulce y saciante.',
   [['pan', 60], ['requeson', 125], ['miel', 1], ['nueces', 15]]],
  ['d5', 'desayuno', 'Bol de skyr con granola casera y fresas',
   'Skyr con avena y almendras tostadas en la sartén, fresas frescas y un toque de miel.',
   [['skyr', 150], ['avena', 40], ['almendras', 20], ['fresas', 100], ['miel', 1]]],
  ['d6', 'desayuno', 'Tortilla francesa con pan con tomate y naranja',
   'Tortilla francesa de dos huevos jugosa, pan con tomate y aceite y una naranja de postre.',
   [['huevo', 2], ['pan', 60], ['tomate', 50], ['aceite', 5], ['naranja', 1]]],
  ['d7', 'desayuno', 'Bocata de pavo y queso fresco con café con leche',
   'Mini bocadillo de pavo, queso fresco y tomate. Con un café con leche calentito.',
   [['pan', 80], ['pavo', 60], ['burgos', 50], ['tomate', 40], ['leche', 100]]],
  ['d8', 'desayuno', 'Revuelto de champiñones con tostada y naranja',
   'Huevos revueltos con champiñones salteados al ajo, tostada de pan y una naranja.',
   [['huevo', 2], ['champi', 100], ['pan', 60], ['aceite', 5], ['naranja', 1]]],
  ['d9', 'desayuno', 'Smoothie bowl de plátano, frutos rojos y proteína',
   'Plátano, frutos rojos, leche y proteína en polvo batidos y cubiertos con avena tostada.',
   [['platano', 1], ['rojos', 100], ['whey', 1], ['leche', 150], ['avena', 30]]],
  ['d10', 'desayuno', 'Torrija al horno con skyr',
   'Pan empapado en leche y huevo con canela, horneado sin freír. Se sirve con skyr y miel.',
   [['pan', 80], ['huevo', 1], ['leche', 100], ['miel', 1], ['skyr', 60]]],
  ['d11', 'desayuno', 'Tostada de jamón cocido y mozzarella con yogur',
   'Tostada gratinada con jamón cocido y mozzarella, un yogur natural y unas almendras.',
   [['pan', 70], ['cocido', 40], ['mozza', 40], ['yogur', 1], ['almendras', 10]]],
  ['d12', 'desayuno', 'Tosta de huevos revueltos y salmón ahumado',
   'Pan tostado con huevo revuelto cremoso, láminas de salmón ahumado y una mandarina.',
   [['pan', 80], ['huevo', 1], ['ahumado', 40], ['aceite', 5], ['mandarina', 1]]],

  /* ===== COMIDAS ===== */
  ['c1', 'comida', 'Lentejas estofadas con verduras y arroz',
   'Lentejas con zanahoria, cebolla y pimentón, con un puñado de arroz y unos tacos de jamón. Pan y una manzana.',
   [['lentejas', 250], ['arroz', 40], ['serrano', 20], ['zanahoria', 50], ['aceite', 12], ['pan', 40], ['manzana', 1]]],
  ['c2', 'comida', 'Merluza al horno con patatas panadera',
   'Lomos de merluza sobre cama de patata y cebolla con limón y perejil. Ensalada y pan.',
   [['merluza', 150], ['patata', 250], ['cebolla', 60], ['aceite', 25], ['ensalada', 100], ['pan', 70]]],
  ['c3', 'comida', 'Arroz con pollo y verduras al estilo madrileño',
   'Arroz meloso con taquitos de pechuga, pimiento, judías y tomate. Yogur y naranja de postre.',
   [['arroz', 95], ['pollo', 100], ['pimiento', 80], ['judias', 60], ['tomate', 50], ['aceite', 15], ['naranja', 1], ['yogur', 1]]],
  ['c4', 'comida', 'Pasta con atún, tomate y mozzarella gratinada',
   'Macarrones con salsa de tomate casera, atún y mozzarella gratinada. Ensalada y una manzana.',
   [['pasta', 100], ['atun', 60], ['tomatri', 120], ['mozza', 40], ['aceite', 10], ['ensalada', 100], ['manzana', 1]]],
  ['c5', 'comida', 'Albóndigas de ternera en salsa con arroz basmati',
   'Albóndigas tiernas con cebolla en salsa de tomate suave, arroz y ensalada fresquita.',
   [['ternera', 140], ['cebolla', 50], ['tomatri', 150], ['arroz', 85], ['aceite', 12], ['ensalada', 100]]],
  ['c6', 'comida', 'Garbanzos con espinacas y huevo (potaje de vigilia)',
   'Potaje cremoso de garbanzos con espinacas, comino y pimentón, con huevo cocido. Pan y naranja.',
   [['garbanzos', 250], ['espinacas', 150], ['huevo', 1], ['aceite', 18], ['pan', 40], ['naranja', 1]]],
  ['c7', 'comida', 'Salmón al horno con boniato asado y brócoli',
   'Salmón con costra de mostaza y eneldo, boniato asado en gajos y brócoli al vapor. Yogur de postre.',
   [['salmon', 120], ['boniato', 300], ['brocoli', 150], ['aceite', 10], ['yogur', 1]]],
  ['c8', 'comida', 'Pollo al limón con cuscús y calabacín',
   'Pechuga marinada en limón y ajo, cuscús con calabacín salteado y una pera.',
   [['pollo', 110], ['cuscus', 95], ['calabacin', 150], ['aceite', 15], ['pera', 1]]],
  ['c9', 'comida', 'Wok de ternera con verduras y noodles',
   'Tiras de ternera salteadas con verduras crujientes, soja y jengibre sobre noodles de arroz. Con almendras.',
   [['filete', 120], ['noodles', 100], ['verduras', 200], ['aceite', 10], ['almendras', 15]]],
  ['c10', 'comida', 'Hamburguesas caseras con patatas al horno',
   'Hamburguesa de ternera con mozzarella, tomate y lechuga en pan, con patatas al horno con pimentón.',
   [['ternera', 120], ['pan', 60], ['mozza', 20], ['patata', 250], ['aceite', 10], ['ensalada', 80]]],
  ['c11', 'comida', 'Lomo de cerdo con puré de patata y judías verdes',
   'Lomo a la plancha con ajo y perejil, puré cremoso de patata y judías verdes salteadas. Una manzana.',
   [['lomo', 130], ['patata', 300], ['judias', 150], ['aceite', 15], ['leche', 50], ['manzana', 1]]],
  ['c12', 'comida', 'Cocido madrileño ligero',
   'Garbanzos con pollo, repollo, zanahoria y patata, y sopa con fideos finos y un poco de jamón. Un clásico de Madrid en versión ligera.',
   [['garbanzos', 200], ['contram', 70], ['patata', 120], ['zanahoria', 80], ['col', 120], ['fideos', 30], ['aceite', 12]]],

  /* ===== MERIENDAS ===== */
  ['m1', 'merienda', 'Skyr con nueces, miel y fresas',
   'Skyr bien frío con nueces troceadas, fresas y un hilo de miel.',
   [['skyr', 120], ['nueces', 25], ['miel', 1], ['fresas', 100]]],
  ['m2', 'merienda', 'Tostada de crema de cacahuete y plátano',
   'Pan tostado con crema de cacahuete y rodajas de plátano. Un clásico que nunca falla.',
   [['pan', 50], ['cacahuete', 20], ['platano', 1]]],
  ['m3', 'merienda', 'Hummus con palitos de verdura y tortitas',
   'Hummus para mojar con zanahoria, pepino y tortitas de arroz.',
   [['hummus', 80], ['zanahoria', 100], ['pepino', 80], ['tortitas', 3]]],
  ['m4', 'merienda', 'Batido de plátano, avena y skyr',
   'Plátano, leche, avena y skyr batidos hasta que quede cremoso.',
   [['leche', 200], ['platano', 1], ['skyr', 60], ['avena', 30]]],
  ['m5', 'merienda', 'Mini bocata de jamón serrano y tomate',
   'Pan crujiente con tomate, AOVE y jamón serrano, más una mandarina.',
   [['pan', 60], ['serrano', 30], ['tomate', 40], ['aceite', 5], ['mandarina', 1]]],
  ['m6', 'merienda', 'Tosta de queso fresco, frutos rojos y chocolate',
   'Queso fresco sobre pan tostado con frutos rojos y un poco de chocolate negro rallado.',
   [['pan', 40], ['burgos', 80], ['rojos', 80], ['choco', 15]]],
  ['m7', 'merienda', 'Requesón con manzana y almendras',
   'Requesón con manzana en dados, canela y almendras laminadas.',
   [['manzana', 1], ['requeson', 125], ['almendras', 20]]],
  ['m8', 'merienda', 'Tortitas de arroz con pavo y queso fresco',
   'Tortitas con queso fresco y fiambre de pavo, y una manzana.',
   [['tortitas', 3], ['pavo', 60], ['burgos', 50], ['manzana', 1]]],
  ['m9', 'merienda', 'Yogur natural con pera y frutos secos',
   'Yogur con pera troceada, almendras y nueces.',
   [['yogur', 1], ['pera', 1], ['almendras', 20], ['nueces', 10]]],
  ['m10', 'merienda', 'Pudin de chía con frutos rojos',
   'Chía hidratada en leche con skyr toda la noche, con frutos rojos por encima.',
   [['chia', 35], ['leche', 200], ['skyr', 60], ['rojos', 80]]],

  /* ===== CENAS ===== */
  ['n1', 'cena', 'Tortilla de calabacín y mozzarella con ensalada',
   'Tortilla jugosa de tres huevos con calabacín y mozzarella, ensalada y pan.',
   [['huevo', 2], ['calabacin', 150], ['mozza', 30], ['aceite', 15], ['pan', 80], ['ensalada', 100]]],
  ['n2', 'cena', 'Crema de calabaza con pollo a la plancha y picatostes',
   'Crema sedosa de calabaza y patata con picatostes de pan, y pechuga a la plancha con hierbas.',
   [['calabaza', 250], ['cebolla', 50], ['patata', 100], ['aceite', 20], ['pollo', 100], ['pan', 80]]],
  ['n3', 'cena', 'Wraps de pollo, hummus y verduras crujientes',
   'Dos wraps con tiras de pollo, hummus, lechuga, tomate y queso. Una manzana.',
   [['wrap', 2], ['pollo', 70], ['hummus', 80], ['ensalada', 60], ['tomate', 50], ['mozza', 20], ['manzana', 1]]],
  ['n4', 'cena', 'Revuelto de gambas y espárragos con pan',
   'Revuelto cremoso de huevo, gambas al ajillo suave y espárragos verdes. Pan y una naranja.',
   [['huevo', 2], ['gambas', 40], ['esparragos', 150], ['aceite', 10], ['pan', 100], ['naranja', 1]]],
  ['n5', 'cena', 'Salmón con puré de patata y espinacas',
   'Salmón a la plancha con puré de patata y espinacas salteadas. Una naranja de postre.',
   [['salmon', 110], ['patata', 300], ['leche', 50], ['espinacas', 150], ['aceite', 10], ['naranja', 1]]],
  ['n6', 'cena', 'Pizza fina de wrap con pavo y mozzarella',
   'Base de wrap crujiente al horno con tomate, mozzarella, pavo y champiñones. Ensalada al lado.',
   [['wrap', 2], ['tomatri', 80], ['mozza', 60], ['pavo', 40], ['champi', 80], ['ensalada', 100], ['aceite', 15]]],
  ['n7', 'cena', 'Berenjenas rellenas de ternera gratinadas',
   'Berenjena al horno rellena de ternera con tomate y cebolla, gratinada con mozzarella. Pan para mojar.',
   [['berenjena', 300], ['ternera', 90], ['tomatri', 100], ['mozza', 40], ['cebolla', 50], ['aceite', 10], ['pan', 80]]],
  ['n8', 'cena', 'Merluza en salsa verde con patatas',
   'Merluza en salsa verde con perejil y ajo, patatas cocidas y guisantes y zanahoria. Pan y naranja.',
   [['merluza', 120], ['patata', 250], ['verduras', 150], ['aceite', 20], ['pan', 40], ['naranja', 1]]],
  ['n9', 'cena', 'Ensalada templada de quinoa, atún y huevo',
   'Quinoa con atún, huevo cocido, tomate y pepino, aliñada con AOVE y limón. Una manzana.',
   [['quinoa', 80], ['atun', 60], ['huevo', 1], ['tomate', 100], ['pepino', 60], ['aceite', 15], ['manzana', 1]]],
  ['n10', 'cena', 'Tacos de pollo con pimientos y salsa de yogur',
   'Tortillas de maíz con pollo especiado, pimiento y cebolla salteados, mozzarella y salsa de yogur griego.',
   [['tortillamaiz', 5], ['pollo', 80], ['pimiento', 60], ['cebolla', 40], ['mozza', 30], ['griego', 50], ['aceite', 10], ['manzana', 1]]],
  ['n11', 'cena', 'Tortilla de patatas al horno con ensalada',
   'La tortilla de toda la vida, pero horneada con poco aceite. Ensalada y un yogur.',
   [['huevo', 3], ['patata', 250], ['cebolla', 50], ['aceite', 15], ['ensalada', 100]]],
  ['n12', 'cena', 'Crema de verduras con tostadas de pavo y queso',
   'Crema de verduras con patata y dos tostadas con pavo y queso fresco.',
   [['verduras', 300], ['patata', 100], ['aceite', 10], ['pan', 100], ['pavo', 60], ['burgos', 40]]]
];

/* Ingredientes que faltaban arriba (se añaden aquí para mantener la tabla ordenada) */
INGS.clara = { n: 'Claras de huevo pasteurizadas', u: 'g', k: 50, p: 11, c: 'lacteo' };
INGS.tortillamaiz = { n: 'tortilla de maíz', pl: 'tortillas de maíz', u: 'ud', k: 55, p: 1.3, c: 'pan' };

const MEALS = {};
for (const [id, slot, name, desc, ings] of MEALS_RAW) {
  const t = mealTotals(ings);
  MEALS[id] = { id, slot, name, desc, ings, k: t.k, p: t.p };
}

/* ---------- Comida libre ----------
   [nombre, kcal, proteína, unidad por defecto, palabras clave separadas por |]
   Valores por 1 unidad/ración. Las claves se comparan sin tildes ni plurales. */
const FOODS_RAW = [
  // Platos típicos
  ['Cocido madrileño (plato completo)', 720, 40, 'plato', 'cocido|cocido madrileño'],
  ['Sopa de cocido', 160, 7, 'plato', 'sopa de cocido|sopa del cocido|caldo de cocido'],
  ['Paella', 560, 24, 'ración', 'paella|arroz de marisco|arroz del senyoret'],
  ['Tortilla de patatas (ración)', 260, 10, 'ración', 'tortilla de patata|tortilla española|pincho de tortilla|tortilla'],
  ['Tortilla francesa (2 huevos)', 190, 13, 'ud', 'tortilla francesa|tortilla de queso|tortilla de jamon'],
  ['Croqueta', 65, 2.5, 'ud', 'croqueta|croquetas de jamon|croquetas de pollo|croquetas de cocido'],
  ['Calamares a la romana (ración)', 460, 20, 'ración', 'calamares|calamar|rabas'],
  ['Patatas bravas (ración)', 450, 6, 'ración', 'patatas bravas|bravas'],
  ['Gambas al ajillo (ración)', 260, 22, 'ración', 'gambas|gambas al ajillo'],
  ['Pimientos de Padrón (ración)', 120, 3, 'ración', 'pimientos de padron|padron|pimientos fritos'],
  ['Ensaladilla rusa (ración)', 360, 7, 'ración', 'ensaladilla|ensaladilla rusa'],
  ['Ensalada mixta', 190, 4, 'plato', 'ensalada mixta|ensalada'],
  ['Ensalada César', 450, 24, 'plato', 'ensalada cesar|cesar'],
  ['Gazpacho (bol)', 130, 3, 'bol', 'gazpacho'],
  ['Salmorejo (bol)', 300, 10, 'bol', 'salmorejo'],
  ['Lentejas (plato)', 480, 24, 'plato', 'lentejas|lentejas estofadas'],
  ['Fabada (plato)', 720, 33, 'plato', 'fabada|fabes|alubias con chorizo'],
  ['Garbanzos con espinacas', 450, 20, 'plato', 'garbanzos con espinacas|espinacas con garbanzos|potaje|garbanzos'],
  ['Macarrones con tomate', 520, 16, 'plato', 'macarrones|pasta con tomate|espaguetis con tomate|spaghetti con tomate'],
  ['Pasta boloñesa', 650, 28, 'plato', 'boloñesa|bolognesa|espaguetis|spaghetti|pasta|macarrones con carne'],
  ['Pasta carbonara', 750, 25, 'plato', 'carbonara'],
  ['Lasaña (ración)', 560, 26, 'ración', 'lasaña|lasagna'],
  ['Pizza (porción)', 290, 12, 'porción', 'pizza|porcion de pizza'],
  ['Hamburguesa completa', 560, 28, 'ud', 'hamburguesa|burger'],
  ['Patatas fritas (ración)', 350, 4, 'ración', 'patatas fritas|patatas|papas'],
  ['Kebab', 780, 35, 'ud', 'kebab|durum|shawarma'],
  ['Pieza de sushi', 50, 2.5, 'ud', 'sushi|nigiri|maki|pieza de sushi'],
  ['Huevos rotos con jamón (plato)', 720, 28, 'plato', 'huevos rotos|huevos con patatas|huevos fritos con patatas'],
  ['Huevo frito', 100, 6, 'ud', 'huevo frito'],
  ['Huevo cocido / duro', 80, 7, 'ud', 'huevo cocido|huevo duro|huevo'],
  ['San Jacobo', 290, 15, 'ud', 'san jacobo|sanjacobo'],
  ['Cachopo (ración)', 900, 55, 'ración', 'cachopo'],
  ['Escalope / milanesa', 460, 30, 'ud', 'escalope|milanesa|filete empanado|pollo empanado'],
  ['Pollo asado (cuarto)', 380, 34, 'ud', 'pollo asado|muslo de pollo|pollo al horno'],
  ['Pollo a la plancha', 220, 38, 'ración', 'pollo a la plancha|pechuga|pechuga de pollo|pollo'],
  ['Merluza a la plancha', 210, 33, 'plato', 'merluza|pescado a la plancha|dorada|lubina'],
  ['Salmón a la plancha', 380, 34, 'ración', 'salmon|salmon a la plancha'],
  ['Filete de ternera', 300, 42, 'ración', 'filete de ternera|ternera|filete|entrecot|chuleton|solomillo'],
  ['Albóndigas en salsa (ración)', 450, 28, 'ración', 'albondigas'],
  ['Callos a la madrileña (ración)', 450, 30, 'ración', 'callos|callos a la madrileña'],
  ['Pulpo a la gallega (ración)', 320, 35, 'ración', 'pulpo'],
  ['Boquerones en vinagre (ración)', 160, 16, 'ración', 'boquerones|anchoas'],
  ['Mejillones (ración)', 160, 18, 'ración', 'mejillones'],
  ['Arroz a la cubana', 680, 18, 'plato', 'arroz a la cubana|cubana'],
  ['Arroz con pollo', 620, 32, 'plato', 'arroz con pollo'],
  ['Arroz blanco (plato)', 350, 7, 'plato', 'arroz|arroz blanco'],
  ['Empanada gallega (ración)', 320, 11, 'ración', 'empanada'],
  ['Empanadilla', 210, 6, 'ud', 'empanadilla'],
  ['Pincho moruno', 190, 20, 'ud', 'pincho moruno|brocheta'],
  ['Gilda', 40, 3, 'ud', 'gilda'],
  ['Montadito', 160, 7, 'ud', 'montadito'],
  ['Tapa / pincho variado', 200, 8, 'ud', 'tapa|pincho'],
  ['Wrap / burrito', 560, 26, 'ud', 'wrap|burrito|taco|tacos|fajita'],
  ['Nachos (ración)', 480, 10, 'ración', 'nachos'],
  ['Hummus (3 cucharadas)', 110, 4, 'ración', 'hummus'],
  // Bocadillos
  ['Bocadillo de jamón', 420, 19, 'ud', 'bocadillo de jamon|bocata de jamon|bocadillo de jamon serrano|bocata de jamon serrano'],
  ['Bocadillo de tortilla', 540, 19, 'ud', 'bocadillo de tortilla|bocata de tortilla'],
  ['Bocadillo de calamares', 620, 23, 'ud', 'bocadillo de calamares|bocata de calamares'],
  ['Bocadillo de lomo con queso', 520, 28, 'ud', 'bocadillo de lomo|bocata de lomo|lomo con queso'],
  ['Bocadillo de pollo', 470, 30, 'ud', 'bocadillo de pollo|bocata de pollo'],
  ['Bocadillo de atún', 440, 23, 'ud', 'bocadillo de atun|bocata de atun'],
  ['Bocadillo de queso', 460, 21, 'ud', 'bocadillo de queso|bocata de queso'],
  ['Bocadillo de chorizo', 500, 19, 'ud', 'bocadillo de chorizo|bocata de chorizo'],
  ['Bocadillo (genérico)', 450, 18, 'ud', 'bocadillo|bocata'],
  ['Sándwich mixto', 360, 17, 'ud', 'sandwich mixto|sandwich|mixto|croque'],
  // Embutidos, pan, lácteos
  ['Jamón ibérico (ración 50 g)', 150, 14, 'ración', 'jamon iberico|jamon serrano|jamon|ibérico'],
  ['Loncha de queso', 70, 5, 'ud', 'loncha de queso'],
  ['Queso (cuña)', 150, 10, 'ud', 'queso|queso manchego|cuña de queso'],
  ['Chorizo (4 rodajas)', 100, 5, 'ración', 'chorizo|salchichon|embutido'],
  ['Pan (rebanada)', 130, 4, 'ud', 'pan|rebanada|rebanada de pan|trozo de pan'],
  ['Tostada con aceite y tomate', 190, 4, 'ud', 'tostada con tomate|tostada de tomate|pan con tomate|tostada'],
  ['Tostada con jamón', 260, 12, 'ud', 'tostada con jamon|tostada de jamon'],
  ['Yogur natural', 75, 5, 'ud', 'yogur|yogur natural'],
  ['Yogur de sabores', 110, 4, 'ud', 'yogur de sabores|yogur de fresa|yogur de limon|yogur de coco'],
  ['Yogur griego', 140, 7, 'ud', 'yogur griego|griego'],
  ['Skyr', 95, 16, 'ud', 'skyr'],
  ['Batido de proteínas', 140, 25, 'ud', 'batido de proteina|batido de proteinas|proteina|whey'],
  ['Barrita de proteínas', 200, 20, 'ud', 'barrita de proteina|barrita proteica|barrita'],
  ['Cereales (bol)', 220, 5, 'bol', 'cereales|muesli|granola'],
  // Dulces y desayunos
  ['Churros (ración de 6)', 420, 5, 'ración', 'churros|ración de churros'],
  ['Churro', 70, 1, 'ud', 'churro'],
  ['Chocolate a la taza', 260, 6, 'ud', 'chocolate a la taza|chocolate caliente'],
  ['Chocolate con churros', 700, 10, 'ración', 'chocolate con churros'],
  ['Porra', 250, 3, 'ud', 'porra'],
  ['Croissant', 310, 6, 'ud', 'croissant|cruasan'],
  ['Croissant de jamón y queso', 450, 18, 'ud', 'croissant de jamon|croissant mixto|cruasan mixto|croissant relleno'],
  ['Napolitana de chocolate', 360, 6, 'ud', 'napolitana'],
  ['Palmera', 280, 4, 'ud', 'palmera'],
  ['Magdalena', 200, 3, 'ud', 'magdalena|bizcocho'],
  ['Galleta', 50, 0.8, 'ud', 'galleta|galletas'],
  ['Onza de chocolate', 30, 0.4, 'ud', 'onza|onzas|chocolate'],
  ['Helado (bola)', 130, 2, 'ud', 'helado|bola de helado'],
  ['Helado cono / tarrina', 260, 4, 'ud', 'cono|tarrina|polo'],
  ['Tarta (ración)', 400, 5, 'ración', 'tarta|pastel'],
  ['Tarta de queso (ración)', 430, 8, 'ración', 'tarta de queso|cheesecake'],
  ['Tiramisú', 420, 6, 'ración', 'tiramisu'],
  ['Flan', 150, 4, 'ud', 'flan'],
  ['Natillas', 150, 4, 'ud', 'natillas'],
  ['Arroz con leche', 210, 5, 'ud', 'arroz con leche'],
  ['Torrija', 280, 6, 'ud', 'torrija|torrijas'],
  ['Brownie', 400, 5, 'ud', 'brownie'],
  // Fruta y snacks
  ['Manzana', 80, 0.4, 'ud', 'manzana'],
  ['Plátano', 105, 1.2, 'ud', 'platano'],
  ['Naranja', 60, 1.2, 'ud', 'naranja'],
  ['Mandarina', 40, 0.7, 'ud', 'mandarina'],
  ['Pera', 90, 0.6, 'ud', 'pera'],
  ['Uvas (racimo)', 100, 1, 'ración', 'uvas'],
  ['Fresas (bol)', 50, 1, 'bol', 'fresas|fresa'],
  ['Sandía / melón (tajada)', 90, 1.5, 'ud', 'sandia|melon'],
  ['Puñado de frutos secos', 170, 6, 'ración', 'frutos secos|almendras|nueces|cacahuetes|pistachos|puñado'],
  ['Aceitunas (puñado)', 50, 0.4, 'ración', 'aceitunas|olivas'],
  ['Patatas de bolsa (pequeña)', 150, 2, 'ud', 'patatas de bolsa|patatas chips|chips|ganchitos'],
  ['Palomitas (bol)', 200, 4, 'bol', 'palomitas'],
  ['Pipas (puñado)', 160, 6, 'ración', 'pipas'],
  ['Gominolas (puñado)', 150, 2, 'ración', 'gominolas|chuches|golosinas'],
  // Bebidas
  ['Caña de cerveza', 95, 1, 'ud', 'cana|cerveza|caña|botellin|cerveza sin'],
  ['Tercio de cerveza', 140, 1.5, 'ud', 'tercio|jarra'],
  ['Copa de vino', 125, 0.1, 'ud', 'vino|copa de vino|vino tinto|vino blanco|tinto'],
  ['Tinto de verano', 110, 0, 'ud', 'tinto de verano|rebujito'],
  ['Vermut', 110, 0, 'ud', 'vermut|vermú'],
  ['Gin-tonic / ron cola', 190, 0, 'ud', 'gin tonic|ginebra|ron cola|cubata|copa|combinado|mojito'],
  ['Sangría (vaso)', 150, 0.2, 'ud', 'sangria'],
  ['Refresco', 140, 0, 'ud', 'refresco|coca cola|fanta|aquarius|nestea|lata|coca-cola'],
  ['Refresco zero', 2, 0, 'ud', 'zero|light|sin azucar'],
  ['Zumo de naranja', 100, 1.5, 'ud', 'zumo|zumo de naranja'],
  ['Café con leche', 70, 4, 'ud', 'cafe con leche|con leche'],
  ['Café solo / cortado', 25, 1, 'ud', 'cafe|cafe solo|cortado|americano'],
  ['Batido / cacaolat', 180, 6, 'ud', 'cacaolat|batido de chocolate|colacao|batido']
];

const FOODS = FOODS_RAW.map(([n, k, p, u, kw]) => ({ n, k, p, u, kw }));

/* ---------- Rutina de gimnasio (5 días, foco glúteo y pierna) ----------
   step: salto del botón +/- en kg.   main: sale en la gráfica de progreso.
   bw:   ejercicio sin peso (solo marcar como hecho)                       */
const ROUTINE = [
  { id: 'r1', short: 'Glúteo', title: 'Glúteo y femoral (pesado)', dow: 1, ex: [
    { id: 'hipthrust', n: 'Hip thrust con barra', sets: '4 × 8-10', step: 5, main: true, tip: 'Pausa de 1 s arriba, aprieta fuerte el glúteo.' },
    { id: 'pdr', n: 'Peso muerto rumano', sets: '4 × 8-10', step: 2.5, main: true, tip: 'Baja la barra pegada a las piernas, espalda neutra.' },
    { id: 'bulgara', n: 'Sentadilla búlgara (mancuernas)', sets: '3 × 10 por pierna', step: 2, main: true, tip: 'Torso ligeramente inclinado para cargar más glúteo.' },
    { id: 'curlfem', n: 'Curl femoral tumbada', sets: '3 × 12', step: 2.5, tip: 'Bajada lenta, 3 segundos.' },
    { id: 'abduccion', n: 'Abducción en máquina', sets: '3 × 15-20', step: 5, tip: 'Inclínate hacia delante para activar más el glúteo medio.' },
    { id: 'patada', n: 'Patada de glúteo en polea', sets: '3 × 12 por pierna', step: 2.5, tip: 'No arquees la lumbar, el movimiento sale de la cadera.' }
  ]},
  { id: 'r2', short: 'Superior', title: 'Tren superior', dow: 2, ex: [
    { id: 'pressinc', n: 'Press inclinado con mancuernas', sets: '3 × 10', step: 2, main: true },
    { id: 'jalon', n: 'Jalón al pecho', sets: '3 × 10-12', step: 2.5, main: true },
    { id: 'remo', n: 'Remo en polea baja', sets: '3 × 10-12', step: 2.5 },
    { id: 'pressmil', n: 'Press militar con mancuernas', sets: '3 × 10', step: 1 },
    { id: 'laterales', n: 'Elevaciones laterales', sets: '3 × 15', step: 1 },
    { id: 'triceps', n: 'Extensión de tríceps en polea', sets: '2 × 12', step: 2.5 },
    { id: 'biceps', n: 'Curl de bíceps con mancuernas', sets: '2 × 12', step: 1 }
  ]},
  { id: 'r3', short: 'Pierna', title: 'Cuádriceps y glúteo', dow: 3, ex: [
    { id: 'sentadilla', n: 'Sentadilla con barra', sets: '4 × 8-10', step: 2.5, main: true, tip: 'Baja hasta romper el paralelo, rodillas siguiendo los pies.' },
    { id: 'prensa', n: 'Prensa de piernas', sets: '4 × 10-12', step: 5, main: true, tip: 'Pies altos y abiertos para más glúteo.' },
    { id: 'zancadas', n: 'Zancadas caminando', sets: '3 × 12 por pierna', step: 2 },
    { id: 'extension', n: 'Extensión de cuádriceps', sets: '3 × 12-15', step: 2.5 },
    { id: 'puente1', n: 'Puente de glúteo a una pierna', sets: '3 × 12 por pierna', bw: true },
    { id: 'gemelo', n: 'Elevación de gemelos', sets: '3 × 15-20', step: 5 }
  ]},
  { id: 'r4', short: 'Glúteo 2', title: 'Glúteo (volumen y bombeo)', dow: 4, ex: [
    { id: 'hipthrust2', n: 'Hip thrust en máquina o con banda', sets: '4 × 12', step: 5, tip: 'Series más ligeras y con mucho control.' },
    { id: 'goblet', n: 'Sentadilla sumo con mancuerna', sets: '3 × 12', step: 2 },
    { id: 'pdrmanc', n: 'Peso muerto rumano con mancuernas', sets: '3 × 12', step: 2 },
    { id: 'stepup', n: 'Step-up al cajón', sets: '3 × 10 por pierna', step: 2 },
    { id: 'frog', n: 'Frog pumps con banda', sets: '3 × 20', bw: true },
    { id: 'abduccion2', n: 'Abducción en polea de pie', sets: '3 × 15 por pierna', step: 2.5 }
  ]},
  { id: 'r5', short: 'Mixto', title: 'Glúteo, espalda y core', dow: 5, ex: [
    { id: 'pesomuerto', n: 'Peso muerto sumo', sets: '4 × 6-8', step: 5, main: true, tip: 'Empuja el suelo con los pies, caderas y hombros suben a la vez.' },
    { id: 'hipthrust1', n: 'Hip thrust a una pierna', sets: '3 × 10 por pierna', step: 2.5 },
    { id: 'remomanc', n: 'Remo con mancuerna', sets: '3 × 10', step: 2 },
    { id: 'hiperext', n: 'Hiperextensiones con glúteo', sets: '3 × 12', step: 2.5 },
    { id: 'pressomb', n: 'Press de hombro en máquina', sets: '3 × 10', step: 2.5 },
    { id: 'plancha', n: 'Plancha', sets: '3 × 40 s', bw: true }
  ]}
];
