'use strict';

/* =========================================================
   DinoPet (antes PixiPet)
   Lo más fácil de modificar son las tablas de abajo:
   CONFIG, GENDERS, SPECIES, COLORS, TEMPERS, FOODS, MEDS y ACTIVITIES.
   ========================================================= */

// Para probar más rápido abre:  index.html?velocidad=3600  (1 hora por segundo)
const params = new URLSearchParams(location.search);
const SPEED = Math.max(1, Number(params.get('velocidad')) || 1);

const HOUR = 3600;
const DAY = 24 * HOUR;

const CONFIG = {
  VERSION: '2.3',                // versión del juego (se ve en 💾)
  BACKUPS_KEY: 'dinopet-copias',   // copias automáticas en este celular
  BACKUPS_MAX: 3,                  // guarda las de los últimos 3 días
  // 🎄 Calendario de Adviento: día 1 = 6/12/2026 … día 20 = 25/12/2026
  INV_MAX: 10,                     // 🎒 la mochila guarda hasta 10 objetos
  ADVENT_FIRST: [2026, 11, 6],     // año, mes (0 = enero, 11 = diciembre), día
  ADVENT_CLOSE: [2027, 0, 1],      // hasta cuándo se pueden abrir los días que faltan
  ADVENT_DECOR_END: [2026, 11, 27],// nieve, luces y bufanda duran hasta el 26 inclusive
  NAVI_SPIRIT: 0.8,                // con Navidasaurio, los demás pierden felicidad 20% más lento
  // 🎆 Año Nuevo (V2.3): fiesta del 31/12 al 1/1 (hora del celular)
  NY_START: [2026, 11, 31],
  NY_MIDNIGHT: [2027, 0, 1],
  NY_END: [2027, 0, 2],
  NY_COINS: 27,                    // regalo de Año Nuevo: 27 🪙 por el 2027
  GAME_KEY: 'dinopet-game-v2',     // tu partida: todos los dinos, monedas y nido
  OLD_SAVE_KEY: 'pixipet-save-v1', // partida de antes (un solo dino); se deja como respaldo
  START_COINS: 15,
  MAX_DINOS: 10,                   // tamaño máximo del equipo
  TAMAL_PER_DAY: 2,                // tamales 🫔 que puede comer cada dino por día
  REDPATO_PRICE: 10,               // RedPato 🦆: cuesta 10 ⭐ y llena la energía al 100%
  REDPATO_PER_DAY: 5,              // máximo 5 RedPatos por dino al día
  MINI_PRIZES_PER_DAY: 6,          // 🎮 partidas de minijuego con premio por dino al día

  // Huevo: eclosiona con X toques o tras X segundos
  HATCH_TAPS: 6,
  HATCH_SECONDS: 15,

  // Crecimiento en tiempo real. Bien cuidado: Joven el día 2 y Adulto el día 7.
  CHILD_AT: 2 * DAY,
  ADULT_AT: 7 * DAY,
  NEGLECT_GROWTH: 0.5,      // descuidado crece a la mitad de velocidad

  // Cuánto baja cada barra por segundo (de 0 a 100) con la app abierta
  DECAY: {
    hunger: 100 / (6 * HOUR),     // de lleno a vacío en ~6 h
    energy: 100 / (8 * HOUR),     // ~8 h
    happiness: 100 / (5 * HOUR),  // ~5 h
  },
  SLEEP_ENERGY_GAIN: 100 / (1.5 * HOUR), // se recarga entero en 1 h 30 min (app cerrada o mirando otro dino)
  SLEEP_WATCH_MULT: 6,                   // si lo estás mirando con la pantalla abierta: 6× más rápido (15 min)

  // Enfermedad
  SICK_THRESHOLD: 20,                // si hambre o energía bajan de esto, se enferma
  SICK_HEALTH_LOSS: 100 / (3 * HOUR),// enfermo, aguanta ~3 h sin medicina
  HEALTH_REGEN: 100 / (6 * HOUR),    // salud que recupera si está bien cuidado
  SICK_GRACE: 30 * 60,               // protección tras curarlo (30 min)

  // Con la app cerrada (no tienes que ser su esclavo 😉)
  OFFLINE_MAX_SECONDS: 7 * DAY,  // cuenta hasta 7 días fuera
  OFFLINE_RATE: 0.25,            // hambre, sueño y felicidad bajan 4 veces más lento
  OFFLINE_MIN_HEALTH: 30,        // y nunca muere mientras no estás
  OFFLINE_SAFE_HOURS: 12,        // las primeras 12 h fuera, hambre, energía y felicidad no bajan de…
  OFFLINE_SAFE_FLOOR: 30,        // …30 (vuelve con hambre o aburrido, pero ni descuidado ni enfermo)
  AUTO_SLEEP_AT: 35,             // si no lo miras y su energía baja de esto, se duerme solo

  // Después de evolucionar
  ADULT_EASE: 0.5,               // los adultos gastan sus barras a la mitad
  END_GAME_AT: 4 * DAY,          // sobrevivir 4 días de adulto = end game completo

  // Huevo encontrado (después del end game: día 11 del dino)
  EGG_FIND_CHANCE: 0.35,         // probabilidad cada día de adulto desde el end game
  EGG_SURE_AT: 7 * DAY,          // de adulto 7 días (día 14) = huevo seguro
  EGG_STEGO_CHANCE: 0.25,        // probabilidad de que sea 🦎 Estegosaurio (si está desbloqueado)
  EGG_SPINO_CHANCE: 0.10,        // probabilidad de que sea 🐊 Espinosaurio (si está desbloqueado)

  // Crianza 💞 (Fase 3)
  BREED_COOLDOWN: 3 * DAY,       // cada pareja descansa 3 días entre huevos
  BREED_NEEDS: { hunger: 40, energy: 40, happiness: 50 }, // cómo deben estar los dos padres
  BREED_COST: { energy: -20 },   // lo que les cuesta
  GEN_BONUS: 0.10,               // cada generación: barras 10% más resistentes…
  GEN_MAX_BONUS: 0.30,           // …hasta un máximo de +30%
  MIX_SOLID: 0.50,               // color de la cría: 50% mezcla lisa,
  MIX_DALMATIAN: 0.25,           // 25% dálmata (manchas del otro padre)
                                 // y el resto (25%) tigre (rayas del otro padre)

  // Mercado 🏪 (Fase 4)
  SELL_PRICE: { 1: 50, 5: 150, 6: 400 }, // adulto de especie inicial, Estegosaurio (#5) y Espinosaurio (#6)
  SELL_PATTERN_MULT: 1.5,        // con manchas o rayas vale ×1.5
  SELL_GEN_BONUS: 0.25,          // +25% por cada generación
  SELL_GRUMPY_MULT: 0.5,         // un gruñón vale la mitad
  EGG_PRICE: { 1: 150, 5: 400, 6: 1000 }, // comprar un huevo de cada especie (si está desbloqueada)
  // ☁️ Guardado en la nube (V2.0): base de datos Firestore de Firebase.
  // Proyecto de Firebase de DinoPet. projectId vacío = nube apagada (el juego funciona igual).
  // apiKey es opcional (Firestore responde sin ella); las reglas de seguridad protegen las partidas.
  CLOUD: { projectId: 'dinopet-fdbc2', apiKey: '' },
  CLOUD_EVERY: 120,              // sube la partida a la nube cada 2 minutos mientras juegas (y al salir)

  // 🎄 Navidad (V1.1): árbol de fondo y Papá Noel cruzando el cielo. Hora del celular.
  XMAS_START: '2026-12-24T00:00:00',
  XMAS_END: '2026-12-26T00:00:00',
  SANTA_EVERY: [20, 70],         // Papá Noel pasa cada 20–70 segundos (al azar) mientras miras
  PROGRESS_KEY: 'dinopet-progress-v1', // desbloqueos (se pierden con el game over)
};

// Ventaja y desventaja de cada sexo (multiplican el gasto de hambre/energía)
const GENDERS = {
  male:   { symbol: '♂', label: 'Macho',  hunger: 1.15, energy: 0.85 },
  female: { symbol: '♀', label: 'Hembra', hunger: 0.85, energy: 1.15 },
};

// Tienda de comida (price = monedas). Más cara = más llena.
// type 'meal' = comidas; type 'treat' = antojos (llenan poco, alegran mucho)
// diet 'meat' = carne 🥩, 'plant' = plantas 🌿 (decide en qué dino se convierte)
const FOODS = [
  { type: 'meal',  icon: '🍂', name: 'Hojas secas', diet: 'plant', price: 0,  hunger: 8,  happiness: -3 },
  { type: 'meal',  icon: '🫐', name: 'Moras silvestres', diet: 'plant', price: 1,  hunger: 10, happiness: 2 },
  { type: 'meal',  icon: '🍌', name: 'Plátano salvaje', diet: 'plant', price: 2,  hunger: 14, health: 3 },
  { type: 'meal',  icon: '🪲', name: 'Escarabajos crujientes', diet: 'meat', price: 3,  hunger: 20 },
  { type: 'meal',  icon: '🌿', name: 'Helechos tiernos', diet: 'plant', price: 4, hunger: 24, health: 8 },
  { type: 'meal',  icon: '🥚', name: 'Huevo de pterodáctilo', diet: 'meat', price: 5,  hunger: 30 },
  { type: 'meal',  icon: '🐟', name: 'Pescado del río', diet: 'meat', price: 7,  hunger: 38, happiness: 5 },
  { type: 'meal',  icon: '🦀', name: 'Cangrejos de la laguna', diet: 'meat', price: 9,  hunger: 45, happiness: 10 },
  { type: 'meal',  icon: '🍗', name: 'Muslo asado', diet: 'meat', price: 11, hunger: 55, happiness: 8, health: -3 },
  { type: 'meal',  icon: '🦑', name: 'Calamar gigante', diet: 'meat', price: 14, hunger: 65, happiness: 10, health: 8 },
  { type: 'meal',  icon: '🍖', name: 'Costillar gigante', diet: 'meat', price: 20, hunger: 100, happiness: 20, health: 10 },
  { type: 'treat', icon: '🍯', name: 'Panal de miel', price: 1,  hunger: 3,  happiness: 8, health: -2 },
  { type: 'treat', icon: '🍧', name: 'Nieve de glaciar', price: 4,  hunger: 8,  happiness: 16, health: -2 },
  { type: 'treat', icon: '🥧', name: 'Pastel de huevo y miel', price: 10, hunger: 15, happiness: 30, health: -5 },
  // Especial: adelanta su crecimiento (growth = parte del camino a adulto). Ver TAMAL_PER_DAY.
  { type: 'special', icon: '🫔', name: 'Tamal', price: 40, hunger: 20, happiness: 5, growth: 0.05 },
];

// Botiquín (cure = probabilidad de curarlo)
const MEDS = [
  { icon: '🍄', name: 'Hongo sanador', price: 12, cure: 1,    health: 15 },
  { icon: '🍵', name: 'Infusión de hierbas', price: 0,  cure: 0.35, health: 5, happiness: -5 },
];

// Actividades por edad (18 por etapa = 54).
//  minutes: 0 = al instante; >0 = sale de casa ese tiempo (tiempo real)
//  from / until: desde qué etapa y hasta cuál está disponible
//  pts:    puntos de actividad ⭐ que gana al completarla
//  unlock: puntos ⭐ totales que necesitas para desbloquearla (0 = libre)
const ACTIVITIES = [
  // ---- Bebé (sirven hasta que es niño) ----
  { id: 'rattle',   from: 'baby', until: 'child', icon: '🦴', name: 'Morder un huesito',                 minutes: 0,  energy: -6,  hunger: -3,  happiness: 15, coins: 0,  pts: 1,  unlock: 0 },
  { id: 'bubbles',  from: 'baby', until: 'child', icon: '🫧', name: 'Burbujas en el charco',         minutes: 0,  energy: -4,  hunger: -2,  happiness: 10, coins: 0,  pts: 1,  unlock: 0 },
  { id: 'crawl',    from: 'baby', until: 'child', icon: '🐾', name: 'Gatear por la selva',   minutes: 5,  energy: -12, hunger: -8,  happiness: 10, coins: 3,  pts: 3,  unlock: 0,
    awayIcon: '🌿', place: 'gateando entre los helechos' },
  { id: 'peekaboo', from: 'baby', until: 'child', icon: '🙈', name: 'Cucú entre las hojas',          minutes: 0,  energy: -3,  hunger: -1,  happiness: 8,  coins: 0,  pts: 1,  unlock: 2 },
  { id: 'stroller', from: 'baby', until: 'child', icon: '🌄', name: 'Pasear en el lomo de mamá',       minutes: 8,  energy: -6,  hunger: -6,  happiness: 12, coins: 2,  pts: 3,  unlock: 3,
    awayIcon: '🌄', place: 'paseando en el lomo de mamá' },
  { id: 'granny',   from: 'baby', until: 'child', icon: '👵', name: 'Visitar a la abuela',    minutes: 10, energy: -10, hunger: 10,  happiness: 15, coins: 5,  pts: 4,  unlock: 4,
    awayIcon: '🪨', place: 'en la cueva de la abuela (¡le da de comer!)' },
  { id: 'blocks',   from: 'baby', until: 'child', icon: '🪨', name: 'Apilar piedritas',         minutes: 0,  energy: -5,  hunger: -3,  happiness: 12, coins: 0,  pts: 1,  unlock: 6 },
  { id: 'duck',     from: 'baby', until: 'child', icon: '💧', name: 'Chapotear en el charco',        minutes: 0,  energy: -4,  hunger: -2,  happiness: 14, health: 3, coins: 0, pts: 1, unlock: 8 },
  { id: 'babyswim', from: 'baby', until: 'child', icon: '🐢', name: 'Nadar con tortugas',    minutes: 15, energy: -15, hunger: -10, happiness: 15, health: 5, coins: 4, pts: 5, unlock: 11,
    awayIcon: '🐢', place: 'nadando con tortugas en la laguna' },
  { id: 'songs',    from: 'baby', until: 'child', icon: '🦗', name: 'Escuchar a los grillos',     minutes: 0,  energy: -2,  hunger: -1,  happiness: 10, coins: 0,  pts: 1,  unlock: 14 },
  { id: 'zoo',      from: 'baby', until: 'child', icon: '🦕', name: 'Ver a los braquiosaurios',        minutes: 20, energy: -18, hunger: -12, happiness: 25, coins: 6,  pts: 7,  unlock: 17,
    awayIcon: '🦕', place: 'mirando braquiosaurios gigantes' },
  { id: 'fingers',  from: 'baby', until: 'child', icon: '🖐️', name: 'Pintar con barro',   minutes: 0,  energy: -5,  hunger: -3,  happiness: 16, coins: 0,  pts: 2,  unlock: 21 },
  { id: 'nursery',  from: 'baby', until: 'child', icon: '🥚', name: 'Ir al nido de la manada',      minutes: 25, energy: -15, hunger: -10, happiness: 5,  coins: 8,  pts: 8,  unlock: 25,
    awayIcon: '🪺', place: 'jugando en el nido de la manada' },
  { id: 'drum',     from: 'baby', until: 'child', icon: '🪵', name: 'Tamborear en un tronco',        minutes: 0,  energy: -6,  hunger: -3,  happiness: 18, coins: 0,  pts: 2,  unlock: 30 },
  { id: 'farm',     from: 'baby', until: 'child', icon: '🦋', name: 'Perseguir libélulas',      minutes: 20, energy: -16, hunger: -12, happiness: 22, coins: 7,  pts: 7,  unlock: 36,
    awayIcon: '🦋', place: 'persiguiendo libélulas gigantes' },
  { id: 'aquarium', from: 'baby', until: 'child', icon: '🐠', name: 'Ver peces en la poza',          minutes: 15, energy: -10, hunger: -8,  happiness: 20, coins: 5,  pts: 6,  unlock: 43,
    awayIcon: '🐠', place: 'mirando peces en la poza' },
  { id: 'beach',    from: 'baby', until: 'child', icon: '🏝️', name: 'Día en la playa',           minutes: 30, energy: -22, hunger: -14, happiness: 28, health: 4, coins: 10, pts: 10, unlock: 52,
    awayIcon: '🏝️', place: 'jugando en la playa del mar jurásico' },
  { id: 'photos',   from: 'baby', until: 'child', icon: '🎨', name: 'Posar para pinturas rupestres', minutes: 20, energy: -8, hunger: -6,  happiness: 5,  coins: 14, pts: 8,  unlock: 65,
    awayIcon: '🎨', place: 'posando para una pintura rupestre' },

  // ---- Niño (desde niño en adelante) ----
  { id: 'ball',     from: 'child', icon: '🥥', name: 'Patear un coco',      minutes: 0,  energy: -8,  hunger: -5,  happiness: 18, coins: 0,  pts: 2,  unlock: 0 },
  { id: 'draw',     from: 'child', icon: '🖍️', name: 'Dibujar en la cueva',                minutes: 0,  energy: -3,  hunger: -2,  happiness: 12, coins: 0,  pts: 2,  unlock: 0 },
  { id: 'pool',     from: 'child', icon: '🌊', name: 'Nadar en la laguna',        minutes: 20, energy: -25, hunger: -12, happiness: 25, health: 5, coins: 6, pts: 6, unlock: 0,
    awayIcon: '🌊', place: 'nadando en la laguna' },
  { id: 'park',     from: 'child', icon: '🏃', name: 'Correr por la pradera',    minutes: 30, energy: -30, hunger: -15, happiness: 20, coins: 10, pts: 8,  unlock: 0,
    awayIcon: '🌾', place: 'corriendo por la pradera' },
  { id: 'scooter',  from: 'child', icon: '🛶', name: 'Bajar el río en un tronco',     minutes: 15, energy: -14, hunger: -8,  happiness: 18, coins: 3,  pts: 5,  unlock: 10,
    awayIcon: '🛶', place: 'bajando el río en un tronco' },
  { id: 'lemon',    from: 'child', until: 'child', icon: '🍇', name: 'Recolectar bayas para vender', minutes: 25, energy: -15, hunger: -10, happiness: 5, coins: 12, pts: 7, unlock: 15,
    awayIcon: '🍇', place: 'recolectando bayas' },
  { id: 'hide',     from: 'child', icon: '🫣', name: 'Escondidas en los helechos', minutes: 0,  energy: -7,  hunger: -4,  happiness: 16, coins: 0,  pts: 2,  unlock: 20 },
  { id: 'school',   from: 'child', until: 'child', icon: '🎒', name: 'Escuela de la manada', minutes: 45, energy: -20, hunger: -15, happiness: -5, coins: 15, pts: 12, unlock: 30,
    awayIcon: '📜', place: 'aprendiendo en la escuela de la manada' },
  { id: 'puzzle',   from: 'child', icon: '🧩', name: 'Armar un esqueleto',     minutes: 0,  energy: -3,  hunger: -2,  happiness: 12, coins: 0,  pts: 2,  unlock: 35 },
  { id: 'museum',   from: 'child', icon: '🔦', name: 'Explorar una caverna',   minutes: 30, energy: -12, hunger: -10, happiness: 22, coins: 6,  pts: 9,  unlock: 45,
    awayIcon: '🔦', place: 'explorando una caverna' },
  { id: 'rope',     from: 'child', icon: '🪢', name: 'Saltar entre lianas',       minutes: 0,  energy: -9,  hunger: -5,  happiness: 14, health: 3, coins: 0, pts: 2, unlock: 55 },
  { id: 'camp',     from: 'child', icon: '🔥', name: 'Acampar junto a la fogata',             minutes: 60, energy: -35, hunger: -20, happiness: 30, coins: 12, pts: 16, unlock: 65,
    awayIcon: '🔥', place: 'acampando junto a la fogata' },
  { id: 'castle',   from: 'child', icon: '🪺', name: 'Construir un nido',  minutes: 0,  energy: -4,  hunger: -2,  happiness: 15, coins: 0,  pts: 2,  unlock: 75 },
  { id: 'soccer',   from: 'child', icon: '🏁', name: 'Carrera contra raptores',      minutes: 40, energy: -32, hunger: -18, happiness: 25, health: 6, coins: 14, pts: 12, unlock: 85,
    awayIcon: '🏁', place: 'corriendo una carrera contra raptores' },
  { id: 'kite',     from: 'child', icon: '🪶', name: 'Soplar plumas al viento',       minutes: 0,  energy: -8,  hunger: -4,  happiness: 20, coins: 0,  pts: 3,  unlock: 100 },
  { id: 'paper',    from: 'child', icon: '🍉', name: 'Repartir frutas a la manada',    minutes: 35, energy: -20, hunger: -12, happiness: 0,  coins: 16, pts: 10, unlock: 115,
    awayIcon: '🍉', place: 'repartiendo frutas a la manada' },
  { id: 'magic',    from: 'child', icon: '✨', name: 'Hacer chispas con piedras',        minutes: 0,  energy: -5,  hunger: -3,  happiness: 22, coins: 0,  pts: 3,  unlock: 130 },
  { id: 'fair',     from: 'child', icon: '🎆', name: 'Ver la erupción del volcán',          minutes: 45, energy: -25, hunger: -15, happiness: 40, coins: 5,  pts: 14, unlock: 150,
    awayIcon: '🌋', place: 'viendo la erupción del volcán (¡qué espectáculo!)' },

  // ---- Adulto ----
  { id: 'games',    from: 'adult', icon: '🎲', name: 'Dados de hueso',            minutes: 0,  energy: -5,  hunger: -4,  happiness: 20, coins: 0,  pts: 3,  unlock: 0 },
  { id: 'read',     from: 'adult', icon: '📜', name: 'Leer pinturas rupestres',          minutes: 0,  energy: -2,  hunger: -1,  happiness: 10, health: 2, coins: 0, pts: 3, unlock: 0 },
  { id: 'work',     from: 'adult', icon: '⛏️', name: 'Picar ámbar en la mina',    minutes: 60, energy: -40, hunger: -25, happiness: -10, coins: 30, pts: 18, unlock: 0,
    awayIcon: '⛏️', place: 'picando ámbar en la mina' },
  { id: 'guitar',   from: 'adult', icon: '🪈', name: 'Tocar flauta de hueso',         minutes: 0,  energy: -6,  hunger: -3,  happiness: 22, coins: 0,  pts: 3,  unlock: 100 },
  { id: 'bike',     from: 'adult', icon: '🦶', name: 'Llevar mensajes a otra manada',       minutes: 35, energy: -30, hunger: -18, happiness: 5,  coins: 18, pts: 12, unlock: 110,
    awayIcon: '🌄', place: 'llevando mensajes a otra manada' },
  { id: 'yoga',     from: 'adult', icon: '🧘', name: 'Meditar en la cascada',          minutes: 15, energy: -10, hunger: -8,  happiness: 15, health: 10, coins: 0, pts: 6, unlock: 130,
    awayIcon: '💧', place: 'meditando bajo la cascada' },
  { id: 'paint',    from: 'adult', icon: '🎨', name: 'Pintar una cueva',       minutes: 0,  energy: -5,  hunger: -3,  happiness: 20, coins: 0,  pts: 3,  unlock: 150 },
  { id: 'gym',      from: 'adult', icon: '🪨', name: 'Levantar rocas',               minutes: 40, energy: -35, hunger: -20, happiness: 10, health: 15, coins: 0, pts: 12, unlock: 175,
    awayIcon: '🪨', place: 'levantando rocas gigantes' },
  { id: 'chess',    from: 'adult', icon: '♟️', name: 'Ajedrez de piedra',          minutes: 0,  energy: -3,  hunger: -2,  happiness: 14, coins: 0,  pts: 3,  unlock: 200 },
  { id: 'cook',     from: 'adult', icon: '🍖', name: 'Cocinar para la manada', minutes: 50, energy: -30, hunger: 15,  happiness: 0,  coins: 25, pts: 15, unlock: 230,
    awayIcon: '🍖', place: 'cocinando para la manada (¡y probando la comida!)' },
  { id: 'dance',    from: 'adult', icon: '🥁', name: 'Danza de la lluvia',                 minutes: 0,  energy: -10, hunger: -6,  happiness: 25, health: 3, coins: 0, pts: 4, unlock: 265 },
  { id: 'market',   from: 'adult', icon: '🐚', name: 'Trueque de conchas',   minutes: 45, energy: -25, hunger: -15, happiness: 8,  coins: 24, pts: 14, unlock: 300,
    awayIcon: '🐚', place: 'haciendo trueque en el mercado' },
  { id: 'plants',   from: 'adult', icon: '🌱', name: 'Cuidar el huerto de helechos',     minutes: 0,  energy: -4,  hunger: -2,  happiness: 16, health: 3, coins: 0, pts: 3, unlock: 340 },
  { id: 'hike',     from: 'adult', icon: '⛰️', name: 'Escalar la montaña humeante',     minutes: 90, energy: -45, hunger: -30, happiness: 35, health: 10, coins: 0, pts: 25, unlock: 380,
    awayIcon: '⛰️', place: 'escalando la montaña humeante' },
  { id: 'karaoke',  from: 'adult', icon: '🗣️', name: 'Concurso de rugidos',         minutes: 0,  energy: -6,  hunger: -4,  happiness: 28, coins: 0,  pts: 4,  unlock: 430 },
  { id: 'concert',  from: 'adult', icon: '🎶', name: 'Concierto de tambores',       minutes: 75, energy: -35, hunger: -20, happiness: 30, coins: 40, pts: 22, unlock: 480,
    awayIcon: '🎶', place: 'tocando en un concierto de tambores' },
  { id: 'vet',      from: 'adult', icon: '🩹', name: 'Curar dinos heridos', minutes: 90, energy: -40, hunger: -25, happiness: 15, coins: 50, pts: 28, unlock: 580,
    awayIcon: '🩹', place: 'curando dinos heridos' },
  { id: 'space',    from: 'adult', icon: '☄️', name: 'Viaje al cráter del meteorito',       minutes: 120, energy: -50, hunger: -30, happiness: 50, coins: 80, pts: 40, unlock: 720,
    awayIcon: '☄️', place: 'explorando el cráter del meteorito' },
];
const ACT_BY_ID = Object.fromEntries(ACTIVITIES.map((a) => [a.id, a]));

// Actividades "activas" 💪 (las demás son "tranquilas" 😌). Decide en qué dino se convierte.
const ACTIVE_IDS = [
  'crawl', 'duck', 'babyswim', 'drum', 'farm', 'beach',
  'ball', 'pool', 'park', 'scooter', 'hide', 'museum', 'rope', 'camp', 'soccer', 'paper',
  'work', 'bike', 'gym', 'dance', 'hike', 'concert', 'space',
];
for (const a of ACTIVITIES) a.style = ACTIVE_IDS.includes(a.id) ? 'active' : 'calm';

/* ---------- Especie y color (se eligen al nacer) ----------
   Cada especie sobresale en una barra 💪 y es débil en otra 😓.
   Los 4 iniciales forman un círculo: 🍖 → ⚡ → 💖 → ➕ → 🍖
   La #5 y la #6 están bloqueadas hasta cumplir una meta.
   Números: 0.7 = esa barra baja 30% más lento; 1.25 = 25% más rápido.
   Salud fuerte = tarda más en enfermarse y aguanta más enfermo. */
const HEALTH_STRONG = { sickThreshold: 14, sickLoss: 0.7, regen: 1.5 };
const HEALTH_WEAK   = { sickThreshold: 26, sickLoss: 1.3, regen: 0.7 };
const SPECIES = {
  brachio: { icon: '🦕', label: 'Braquiosaurio', tier: 1, strong: ['hunger'], weak: ['energy'],
             hungerDecay: 0.7, energyDecay: 1.25 },
  rex:     { icon: '🦖', label: 'T-rex',         tier: 1, strong: ['energy'], weak: ['happiness'],
             energyDecay: 0.7, happyDecay: 1.25 },
  ptero:   { icon: '🦅', label: 'Pterodáctilo',  tier: 1, strong: ['happiness'], weak: ['health'],
             happyDecay: 0.7, ...HEALTH_WEAK },
  trike:   { icon: '🦏', label: 'Triceratops',   tier: 1, strong: ['health'], weak: ['hunger'],
             ...HEALTH_STRONG, hungerDecay: 1.25 },
  // #5: mejor que los iniciales, con una debilidad más retadora
  stego:   { icon: '🦎', label: 'Estegosaurio',  tier: 5, strong: ['hunger', 'health'], weak: ['happiness'],
             hungerDecay: 0.7, ...HEALTH_STRONG, happyDecay: 1.5,
             lockText: 'Meta 1: completa el end game (sobrevive 4 días de adulto)' },
  // #6: el mejor, con dos debilidades retadoras
  spino:   { icon: '🐊', label: 'Espinosaurio',  tier: 6, strong: ['energy', 'happiness', 'health'], weak: ['hunger', 'diet'],
             energyDecay: 0.7, happyDecay: 0.7, ...HEALTH_STRONG, hungerDecay: 1.5, plantMult: 0.3,
             lockText: 'Meta 2: ten 2 adultos con el juego principal completo y un Estegosaurio vivo en tu equipo' },
  // 🎄 Único: solo nace del Calendario de Adviento (no se compra, no se cría, no se vende)
  navi:    { icon: '🎄', label: 'Navidasaurio',  tier: 7, special: true, strong: ['happiness', 'health'], weak: ['energy'],
             happyDecay: 0.7, ...HEALTH_STRONG, energyDecay: 1.3,
             lockText: 'Solo nace del Calendario de Adviento 🎄' },
};
const BAR_NAME = { hunger: '🍖 Hambre', energy: '⚡ Energía', happiness: '💖 Felicidad', health: '➕ Salud', diet: '🌿 Las plantas casi no lo llenan' };
function speciesTrait(sp) {
  return `💪 ${sp.strong.map((k) => BAR_NAME[k]).join(', ')}  ·  😓 ${sp.weak.map((k) => BAR_NAME[k]).join(', ')}`;
}
// h = tono, sat = saturación, sh = tono de las placas (iguales a los de style.css)
const COLORS = {
  red:    { label: 'Rojo',     swatch: '#e0574f', h: 2,   sat: 68, sh: 45 },
  blue:   { label: 'Azul',     swatch: '#4f86d9', h: 212, sat: 62, sh: 42 },
  yellow: { label: 'Amarillo', swatch: '#f2c230', h: 46,  sat: 88, sh: 12 },
  green:  { label: 'Verde',    swatch: '#5cb85c', h: 118, sat: 45, sh: 28 },
};
const PATTERNS = {
  solid:     { label: 'liso',    icon: '' },
  snow:      { label: 'copos de nieve', icon: '❄️' },
  dalmatian: { label: 'dálmata', icon: '🐾' },
  tiger:     { label: 'tigre',   icon: '🐯' },
};

/* ---------- Evolución: su temperamento al hacerse adulto ----------
   Lo decide cómo lo cuidaste de cría y joven (su especie y color no cambian):
                 Activo 💪        Tranquilo 😌
   Carne 🥩      Cazador          Astuto
   Plantas 🌿    Guardián         Sabio
   Si lo descuidaste mucho (hambre, cansancio, enfermo) -> Gruñón */
const TEMPERS = {
  hunter:   { icon: '🔥', label: 'Cazador',  why: 'comió mucha carne 🥩 y fue muy activo 💪',
              perk: 'Las salidas le pagan 25% más monedas 🪙', coinMult: 1.25 },
  sly:      { icon: '🌙', label: 'Astuto',   why: 'comió mucha carne 🥩 y fue tranquilo 😌',
              perk: 'Conoce atajos: sus salidas duran 25% menos ⏱️', outingMult: 0.75 },
  guardian: { icon: '🛡️', label: 'Guardián', why: 'comió muchas plantas 🌿 y fue muy activo 💪',
              perk: 'Es fuerte: tarda mucho más en enfermarse', sickThreshold: 12 },
  sage:     { icon: '🍃', label: 'Sabio',    why: 'comió muchas plantas 🌿 y fue tranquilo 😌',
              perk: 'Es muy paciente: su felicidad baja más lento 💖', happyDecay: 0.6 },
  grumpy:   { icon: '💢', label: 'Gruñón',   why: 'pasó mucha hambre, cansancio o enfermedades',
              perk: 'Es duro: pierde salud más lento al enfermarse… pero se aburre más rápido', sickLoss: 0.6, happyDecay: 1.4 },
};
const OLD_FORM_TO_TEMPER = { rex: 'hunter', ptero: 'sly', trike: 'guardian', brachio: 'sage', grumpy: 'grumpy' };
const NEGLECT_LIMIT = 0.3;   // fracción del tiempo descuidado para volverse gruñón
const MAX_SICK_TIMES = 4;    // o enfermarse estas veces

const NAMES = ['Rex', 'Rocky', 'Dina', 'Spike', 'Kira', 'Tito', 'Brontis', 'Raptorín', 'Volki', 'Fósil', 'Garra', 'Trici', 'Lava', 'Gruñi'];
const STAGES = ['baby', 'child', 'adult'];
const STAGE_LABEL = { egg: 'Huevo', baby: 'Cría', child: 'Joven', adult: 'Adulto' };
const STATS = ['hunger', 'energy', 'happiness', 'health'];
const STAT_ICON = { hunger: '🍖', energy: '⚡', happiness: '💖', health: '➕' };

/* ---------- Referencias a la página ---------- */
const $ = (sel) => document.querySelector(sel);
const els = {
  screen: $('#screen'), egg: $('#egg'), hint: $('#egg-hint'),
  petWrap: $('#pet-wrap'), pet: $('#pet'),
  bubble: $('#bubble'), status: $('#status'),
  name: $('#pet-name'), coins: $('#coins'), points: $('#points'),
  stage: $('#stage-label'), age: $('#age-label'),
  bars: Object.fromEntries(STATS.map((k) => [k, $('#bar-' + k)])),
  feed: $('#btn-feed'), sleep: $('#btn-sleep'), play: $('#btn-play'), cure: $('#btn-cure'),
  reset: $('#btn-reset'),
  away: $('#away'), awayIcon: $('#away-icon'), awayPlace: $('#away-place'),
  awayTime: $('#away-time'), awayFill: $('#away-fill'), callback: $('#btn-callback'),
  sheet: $('#sheet'), sheetTitle: $('#sheet-title'), sheetCoins: $('#sheet-coins'),
  sheetList: $('#sheet-list'), sheetClose: $('#sheet-close'),
  setup: $('#setup'), setupName: $('#setup-name'), setupDice: $('#setup-dice'), setupOk: $('#setup-ok'),
  genderBtns: document.querySelectorAll('.gender'),
  overlay: $('#overlay'), overlayTitle: $('#overlay-title'), overlayText: $('#overlay-text'),
  restart: $('#btn-restart'),
  saveBtn: $('#btn-save'), market: $('#btn-market'),
  speciesPick: $('#species-pick'), speciesTrait: $('#species-trait'), colorPick: $('#color-pick'),
  setupTitle: $('#setup-title'),
  evolve: $('#evolve'), evolveIcon: $('#evolve-icon'), evolveTitle: $('#evolve-title'),
  evolveWhy: $('#evolve-why'), evolvePerk: $('#evolve-perk'), evolveOk: $('#evolve-ok'),
  tabs: $('#tabs'),
  setupReveal: $('#setup-reveal'), revealArt: $('#reveal-art'), revealText: $('#reveal-text'),
  setupChoices: $('#setup-choices'),
};

/* ---------- Estado y guardado ---------- */
function newState() {
  return {
    stage: 'egg',
    name: 'Rex',
    gender: null,
    setupDone: false,  // ya eligió nombre y sexo
    species: null,     // ver SPECIES
    color: null,       // ver COLORS
    preset: false,     // true = huevo del nido: especie, color y sexo ya vienen dados
    id: Math.random().toString(36).slice(2, 10),
    paint: null,       // color mezclado de sus padres { h, sat, sh, pattern, h2, sat2 } (null = color básico)
    gen: 0,            // generación: cada cría es más resistente (ver GEN_BONUS)
    parents: null,     // nombres de sus padres
    points: 0,         // puntos de actividad ⭐ (nunca se gastan, desbloquean actividades)
    age: 0,            // segundos vividos desde que nació (tiempo real)
    growth: 0,         // avance hacia la siguiente etapa (crece más lento si lo descuidas)
    eggTime: 0,
    eggTaps: 0,
    hunger: 80,        // 100 = lleno, 0 = muerto de hambre
    energy: 80,
    happiness: 80,
    health: 100,
    sick: false,
    asleep: false,
    dead: false,
    sickGrace: 0,
    away: null,        // { id, remaining, total } cuando salió de casa
    temper: null,      // temperamento de adulto (ver TEMPERS)
    adultTime: 0,      // tiempo sobrevivido de adulto (end game)
    endGameDone: false,
    tamalDay: -1,      // día (del reloj del juego) en que comió tamales, y cuántos
    tamalCount: 0,
    redpatoDay: -1,    // día (del reloj del juego) en que tomó RedPatos, y cuántos
    redpatoCount: 0,
    miniDay: -1,       // día (del reloj del juego) en que jugó minijuegos con premio, y cuántas veces
    miniCount: 0,
    eggRolls: 0,       // veces que intentó encontrar un huevo después del end game
    eggFound: false,
    alert: null,       // mensaje que pasó mientras mirabas otra pestaña
    evolvedSeen: true, // false = falta mostrar la pantalla de evolución
    // Cómo lo cuidaste de cría y joven (decide su forma adulta)
    care: { meat: 0, plant: 0, active: 0, calm: 0, time: 0, neglect: 0, sickTimes: 0 },
  };
}

// La partida completa: todos tus dinos, las monedas (compartidas) y el nido de huevos
function newGame() {
  // time = reloj del juego (segundos); pairs = cuándo crió cada pareja por última vez
  // V2.3: amigo = tu código de amigo y su secreto · friends = tus amigos · stats/logros = logros 🏅 · events = Año Nuevo
  return { dinos: [newState()], active: 0, coins: CONFIG.START_COINS, nest: [], time: 0, pairs: {}, best: {}, lastSaved: Date.now(),
    amigo: null, friends: [], giftDay: '', giftCount: 0, stats: {}, logros: {}, events: {} };
}

// Arregla dinos guardados con versiones anteriores
function fixDino(saved) {
  const s = Object.assign(newState(), saved);
  if (!('growth' in saved)) s.growth = s.stage === 'adult' ? CONFIG.ADULT_AT : s.stage === 'child' ? CONFIG.CHILD_AT : 0;
  if (saved.form && !s.temper) {
    s.temper = OLD_FORM_TO_TEMPER[saved.form] || 'hunter';
    if (!s.species) s.species = SPECIES[saved.form] ? saved.form : 'rex';
  }
  delete s.form;
  delete s.coins;      // las monedas ahora son de la partida
  delete s.lastSaved;
  if (s.species === 'ankylo') s.species = 'trike'; // el anquilosaurio salió del juego
  // Versión de prueba del RedPato que guardaba las estrellas gastadas aparte
  if (s.starsSpent) s.points = Math.max(0, s.points - s.starsSpent);
  delete s.starsSpent;
  if (!saved.id) s.id = Math.random().toString(36).slice(2, 10);
  return s;
}

function load() {
  try {
    const raw = localStorage.getItem(CONFIG.GAME_KEY);
    if (raw) {
      const g = Object.assign(newGame(), JSON.parse(raw));
      g.dinos = (g.dinos || []).map(fixDino);
      if (!g.dinos.length && !g.nest.length) return newGame();
      g.active = Math.min(Math.max(0, g.active | 0), Math.max(0, g.dinos.length - 1));
      return g;
    }
    // Partida vieja de un solo dino: la pasamos al equipo (la vieja queda como respaldo)
    const old = localStorage.getItem(CONFIG.OLD_SAVE_KEY);
    if (old) {
      const saved = JSON.parse(old);
      const g = newGame();
      g.dinos = [fixDino(saved)];
      g.coins = typeof saved.coins === 'number' ? saved.coins : CONFIG.START_COINS;
      g.lastSaved = saved.lastSaved || Date.now();
      return g;
    }
  } catch (e) { /* partida dañada: empezamos de nuevo */ }
  return newGame();
}

function save() {
  game.lastSaved = Date.now();
  try { localStorage.setItem(CONFIG.GAME_KEY, JSON.stringify(game)); } catch (e) { /* sin espacio o bloqueado */ }
}

/* ---------- Progreso global: desbloqueos y metas ---------- */
function newProgress() {
  return { unlocked: { stego: false, spino: false } };
}
function loadProgress() {
  try {
    return Object.assign(newProgress(), JSON.parse(localStorage.getItem(CONFIG.PROGRESS_KEY)) || {});
  } catch (e) {
    return newProgress();
  }
}
function saveProgress() {
  try { localStorage.setItem(CONFIG.PROGRESS_KEY, JSON.stringify(progress)); } catch (e) { /* nada */ }
}
let progress = loadProgress();
const isSpeciesUnlocked = (key) => SPECIES[key].tier === 1 || !!progress.unlocked[key];

// Tu equipo: todos los dinos de la partida
const team = () => game.dinos;

// Revisa si se cumplió alguna meta y desbloquea especies
function checkMetas() {
  const alive = team().filter((d) => !d.dead && d.species);
  if (!progress.unlocked.stego && alive.some((d) => d.endGameDone)) {
    progress.unlocked.stego = true;
    saveProgress();
    giftEgg('stego', 'Meta 1');
    announce('🏆 ¡Meta 1 cumplida! Desbloqueaste el 🦎 Estegosaurio y te dejamos un huevo suyo en el nido 🪺');
  }
  const doneAdults = alive.filter((d) => d.stage === 'adult' && d.temper).length;
  if (!progress.unlocked.spino && doneAdults >= 2 && alive.some((d) => d.species === 'stego')) {
    progress.unlocked.spino = true;
    saveProgress();
    giftEgg('spino', 'Meta 2');
    announce('🏆 ¡Meta 2 cumplida! Desbloqueaste el 🐊 Espinosaurio y te dejamos un huevo suyo en el nido 🪺');
  }
}
// Noticias importantes: se muestran aunque pasen en otra pestaña
function announce(text, icon = '🏆') {
  if (silent) return addPending(text);
  const wasBg = bg;
  bg = false;
  fx(icon);
  say(text, 5000);
  bg = wasBg;
}
// Junta mensajes de lo que pasó mientras no estabas (con el nombre si es de otro dino)
function addPending(text) {
  const t = bg && state ? `${state.name}: ${text}` : text;
  pendingMsg = pendingMsg ? pendingMsg + ' · ' + t : t;
}

let game = load();
const localSavedAt = game.lastSaved; // hora del último guardado en este celular (antes de abrir)
let state = game.dinos[game.active];  // el dino que estás mirando
let silent = false;      // true mientras simulamos el tiempo que estuviste fuera
let bg = false;          // true mientras avanza un dino de otra pestaña
/* ---------- 🔊 Sonidos (V3.0): hechos con código en sfx.js, sin archivos ----------
   Nunca suenan mientras se simula el tiempo fuera, en otra pestaña ni con la pantalla oculta.
   De 21:00 a 07:00 suenan más bajito. NO llamar sfx() dentro de render() ni loop(). */
function sfx(name) {
  if (silent || bg || document.hidden || typeof sfxPlay !== 'function') return;
  const h = new Date().getHours();
  try { sfxVolume(h >= 21 || h < 7 ? 0.4 : 1); sfxPlay(name); } catch (e) { /* sin sonido */ }
}
let offlineFor = 0;      // cuánto tiempo (del juego) llevas sin mirar la app en esta ausencia
let pendingMsg = null;   // mensaje para mostrar al volver
// Adultos de versiones viejas que aún no tienen temperamento
for (const d of game.dinos) {
  if (d.stage === 'adult' && !d.temper && !d.dead) { state = d; evolve(); }
}
state = game.dinos[game.active];
let leavingUntil = 0;    // para ver la animación de salida antes de ocultarlo

const clamp = (v) => Math.max(0, Math.min(100, v));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rank = (stage) => STAGES.indexOf(stage);

/* ---------- Efectos según el sexo ---------- */
function genderMods() {
  return GENDERS[state.gender] || { hunger: 1, energy: 1 };
}
// Los gastos de hambre y energía se multiplican según el sexo
// y según la especie (las actividades cansan/dan hambre más o menos)
function scaled(key, value) {
  if (value < 0 && (key === 'hunger' || key === 'energy')) {
    return value * genderMods()[key] * mods()[key === 'hunger' ? 'hungerDecay' : 'energyDecay'];
  }
  return value;
}
function applyStats(effects, mult = 1) {
  for (const k of STATS) {
    if (effects[k]) state[k] = clamp(state[k] + scaled(k, effects[k]) * mult);
  }
}
function fmtEffects(effects) {
  return STATS.filter((k) => effects[k]).map((k) => {
    const v = Math.round(scaled(k, effects[k]));
    return `${STAT_ICON[k]}${v > 0 ? '+' : ''}${v}`;
  }).join('  ');
}
// Para no enfermarse al volver, pide un mínimo de energía y hambre
function requirementsFor(a) {
  const margin = sickThreshold() + 5;
  const need = {};
  if (a.energy < 0) need.energy = Math.ceil(-scaled('energy', a.energy)) + margin;
  if (a.hunger < 0) need.hunger = Math.ceil(-scaled('hunger', a.hunger)) + margin;
  return need;
}

/* ---------- Ventajas combinadas (especie + temperamento) ---------- */
function mods() {
  const m = { coinMult: 1, outingMult: 1, happyDecay: 1, hungerDecay: 1, energyDecay: 1,
              sickLoss: 1, regen: 1, foodMult: 1, plantMult: 1 };
  const sp = SPECIES[state.species];
  const t = state.stage === 'adult' ? TEMPERS[state.temper] : null;
  for (const p of [sp, t]) {
    if (!p) continue;
    for (const k of Object.keys(m)) if (p[k] != null) m[k] *= p[k];
  }
  // Generación: las crías heredan barras más resistentes
  const b = genBonus(state);
  if (b) {
    for (const k of ['hungerDecay', 'energyDecay', 'happyDecay', 'sickLoss']) m[k] *= 1 - b;
    m.regen *= 1 + b;
  }
  // 🎄 Espíritu navideño: con un Navidasaurio en el equipo, los demás pierden felicidad más lento
  if (state.species !== 'navi' && game.dinos.some((d) => d.species === 'navi' && !d.dead && d.setupDone)) m.happyDecay *= CONFIG.NAVI_SPIRIT;
  // Umbral para enfermarse: el de la especie, y el temperamento lo puede mejorar
  m.sickThreshold = (sp && sp.sickThreshold) || CONFIG.SICK_THRESHOLD;
  if (t && t.sickThreshold) m.sickThreshold = Math.min(m.sickThreshold, t.sickThreshold);
  return m;
}
const sickThreshold = () => mods().sickThreshold;
const genBonus = (d) => Math.min(CONFIG.GEN_MAX_BONUS, (d.gen || 0) * CONFIG.GEN_BONUS);
const outingMinutes = (a) => Math.max(1, Math.round(a.minutes * mods().outingMult));
const outingCoins = (a) => Math.round(a.coins * mods().coinMult);
const foodFx = (f) => {
  const m = mods();
  return { ...f, hunger: Math.round(f.hunger * m.foodMult * (f.diet === 'plant' ? m.plantMult : 1)) };
};
const growing = () => state.stage === 'baby' || state.stage === 'child';
const fullName = () => {
  const sp = SPECIES[state.species];
  if (!sp) return '';
  const t = state.stage === 'adult' && TEMPERS[state.temper];
  return `${sp.icon} ${sp.label}` + (t ? ` ${t.label}` : '');
};

function decideTemper() {
  const c = state.care;
  const neglect = c.time > 0 ? c.neglect / c.time : 0;
  if (neglect > NEGLECT_LIMIT || c.sickTimes >= MAX_SICK_TIMES) return 'grumpy';
  const meat = c.meat >= c.plant;
  const active = c.active >= c.calm;
  if (meat) return active ? 'hunter' : 'sly';
  return active ? 'guardian' : 'sage';
}

function evolve() {
  state.temper = decideTemper();
  state.evolvedSeen = false;
}

// Cuánto falta para la siguiente etapa (si lo cuidas bien)
function timeToNextStage() {
  const s = state;
  if (s.stage === 'baby') return CONFIG.CHILD_AT - s.growth;
  if (s.stage === 'child') return CONFIG.ADULT_AT - s.growth;
  return 0;
}

// Pista 🔮 de en qué se está convirtiendo (y su generación, si es cría de una pareja)
function tendencyText() {
  const t = tendencyBase();
  if (!t || !state.gen) return t;
  return t + ` ✨ Generación ${state.gen}: sus barras aguantan ${Math.round(genBonus(state) * 100)}% más.`;
}
function tendencyBase() {
  const s = state;
  const sp = SPECIES[s.species];
  if (!sp || s.stage === 'egg') return '';
  if (s.stage === 'adult') {
    const t = TEMPERS[s.temper];
    if (!t) return '';
    const end = s.endGameDone
      ? ' 🏆 End game completo.'
      : ` 🏁 End game: sobrevive ${fmtAge(Math.max(0, CONFIG.END_GAME_AT - s.adultTime) / SPEED)} más.`;
    return `${fullName()} ${t.icon}. ${t.perk}.${end}`;
  }
  const wait = Math.max(0, timeToNextStage() / SPEED);
  const when = ` ⏳ ${s.stage === 'baby' ? 'Será joven' : 'Evoluciona'} en ~${fmtAge(wait)} si lo cuidas bien.`;
  const c = s.care;
  if (c.meat + c.plant + c.active + c.calm < 5) return `🔮 Aún no se sabe qué ${sp.label} será ${s.name}. Dale de comer y juega con él.` + when;
  const key = decideTemper();
  const t = TEMPERS[key];
  const diet = c.meat >= c.plant ? 'come más carne 🥩' : 'come más plantas 🌿';
  const style = c.active >= c.calm ? 'es activo 💪' : 'es tranquilo 😌';
  let text = key === 'grumpy'
    ? `🔮 Cuidado… va camino a ser ${sp.label} ${t.label} ${t.icon}. ¡Que no pase hambre ni se enferme!`
    : `🔮 Va camino a ser ${sp.label} ${t.label} ${t.icon}: ${diet} y ${style}.`;
  if (key !== 'grumpy' && c.time > 0 && c.neglect / c.time > NEGLECT_LIMIT * 0.6) text += ' ⚠️ Si lo descuidas se volverá gruñón.';
  return text + when;
}

/* ---------- Puntos de actividad ⭐ ---------- */
// ¿La actividad es para su edad? (sin contar si está bloqueada)
function fitsAge(a) {
  return rank(a.from) <= rank(state.stage) && !(a.until && rank(a.until) < rank(state.stage));
}
const isUnlocked = (a) => state.points >= a.unlock;

// La próxima actividad por desbloquear que todavía le sirve
function nextUnlock() {
  return ACTIVITIES
    .filter((a) => !isUnlocked(a) && !(a.until && rank(a.until) < rank(state.stage)))
    .sort((x, y) => x.unlock - y.unlock)[0] || null;
}

// Suma puntos y devuelve el texto de lo que se desbloqueó (o '')
function gainPoints(n) {
  if (!n) return '';
  const before = state.points;
  state.points += n;
  const fresh = ACTIVITIES.filter((a) => a.unlock > before && a.unlock <= state.points &&
    !(a.until && rank(a.until) < rank(state.stage)));
  if (!fresh.length) return '';
  fx('🔓');
  return ` 🔓 ¡Nueva actividad: ${fresh.map((a) => a.icon + ' ' + a.name).join(', ')}!`;
}

/* ---------- Mensajes y efectos ---------- */
let bubbleTimer = null;
function say(text, ms = 2500) {
  if (silent) return;
  if (bg) { state.alert = text; return; } // lo verás al abrir su pestaña
  els.bubble.textContent = text;
  els.bubble.classList.remove('hidden');
  els.bubble.style.animation = 'none';
  void els.bubble.offsetWidth;
  els.bubble.style.animation = '';
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => els.bubble.classList.add('hidden'), ms);
}

function fx(emoji) {
  if (silent || bg) return;
  const span = document.createElement('span');
  span.className = 'fx';
  span.textContent = emoji;
  span.style.left = 38 + Math.random() * 20 + '%';
  els.screen.appendChild(span);
  setTimeout(() => span.remove(), 1400);
}

let busy = false;
function animate(cls, ms = 800) {
  if (bg) return;
  if (cls === 'anim-no') sfx('error');
  busy = true;
  els.petWrap.classList.add(cls);
  setTimeout(() => {
    els.petWrap.classList.remove(cls);
    busy = false;
  }, ms);
}

/* ---------- Ciclo de vida ---------- */
function hatch() {
  state.stage = 'baby';
  state.age = 0;
  if (!silent && !bg) {
    els.screen.classList.add('flash');
    setTimeout(() => els.screen.classList.remove('flash'), 600);
  }
  sfx('nace');
  fx('🎉');
}

function die() {
  state.dead = true;
  state.asleep = false;
  state.away = null;
  if (!bg) closeSheet();
  else state.alert = `🦴 ${state.name} se convirtió en fósil…`;
  save();
}
// Game over: si no queda ningún dino vivo ni huevos en el nido, se pierde todo (monedas y desbloqueos)
const isGameOver = () => team().every((d) => d.dead) && game.nest.length === 0;

function checkGrowth() {
  const s = state;
  const target = s.growth >= CONFIG.ADULT_AT ? 'adult' : s.growth >= CONFIG.CHILD_AT ? 'child' : 'baby';
  if (rank(target) > rank(s.stage)) {
    s.stage = target;
    fx('✨');
    if (target === 'adult') {
      evolve();
      say(`¡${s.name} evolucionó en ${fullName()}! ${TEMPERS[s.temper].icon}`, 4000);
    } else {
      say(`¡${s.name} creció! Ahora es ${STAGE_LABEL[target]} 🎉 Hay actividades nuevas`, 4000);
    }
  }
}

// Avanza el mundo "dt" segundos
function tick(dt) {
  const s = state;
  if (s.dead) return;

  if (s.stage === 'egg') {
    s.eggTime += dt;
    if (s.eggTime >= CONFIG.HATCH_SECONDS) hatch();
    return;
  }
  if (!s.setupDone || !s.species) return; // esperando que elijas cómo es

  const m = mods();
  // Con la app cerrada todo baja más lento; de adulto, también
  const w = (silent ? CONFIG.OFFLINE_RATE : 1) * (s.stage === 'adult' ? CONFIG.ADULT_EASE : 1);
  const cared = !s.sick && s.hunger >= 25 && s.energy >= 25 && s.happiness >= 25;

  // Edad y crecimiento (tiempo real; si está descuidado crece más lento)
  s.age += dt;
  s.growth += dt * (cared || s.away ? 1 : CONFIG.NEGLECT_GROWTH);

  // Registro de cuidados (solo de cría y joven). Lo que pasa con la app cerrada cuenta menos.
  if (growing()) {
    s.care.time += dt * w;
    if (!s.away && !cared) s.care.neglect += dt * w;
  }

  // End game: sobrevivir de adulto
  if (s.stage === 'adult' && s.temper) {
    s.adultTime += dt;
    if (!s.endGameDone && s.adultTime >= CONFIG.END_GAME_AT) {
      s.endGameDone = true;
      announce(`🏁 ¡${s.name} completó el end game! Sobrevivió 4 días de adulto.`);
    }
    if (s.endGameDone && !s.eggFound) lookForEgg(s);
  }
  if (!progress.unlocked.stego || !progress.unlocked.spino) checkMetas();

  // Fuera de casa: sus barras no bajan, el costo se cobra al volver
  if (s.away) {
    s.away.remaining -= dt;
    if (s.away.remaining <= 0) finishAway(true);
    checkGrowth();
    return;
  }

  // Si nadie lo mira (app cerrada u otra pestaña) y tiene sueño, se duerme solo
  if ((silent || bg) && !s.asleep && s.energy < CONFIG.AUTO_SLEEP_AT) s.asleep = true;

  const D = CONFIG.DECAY;
  const g = genderMods();
  const hungerRate = D.hunger * g.hunger * m.hungerDecay * w;
  const happyRate = D.happiness * m.happyDecay * w;
  const hunger0 = s.hunger, energy0 = s.energy, happy0 = s.happiness;

  if (s.asleep) {
    // Mirándolo con la pantalla abierta descansa más rápido; si no, al ritmo normal
    const watching = !silent && !bg;
    s.energy = clamp(s.energy + CONFIG.SLEEP_ENERGY_GAIN * (watching ? CONFIG.SLEEP_WATCH_MULT : 1) * dt);
    s.hunger = clamp(s.hunger - hungerRate * 0.5 * dt);
    s.happiness = clamp(s.happiness - happyRate * 0.3 * dt);
    // Se despierta solo con la energía llena, pero solo si lo estás mirando:
    // mientras no estás (o miras otra pestaña) sigue durmiendo hasta que vuelvas
    if (s.energy >= 100 && !silent && !bg) {
      s.asleep = false;
      say('¡Buenos días! ☀️ Dormí genial');
    }
  } else {
    s.hunger = clamp(s.hunger - hungerRate * dt);
    s.energy = clamp(s.energy - D.energy * g.energy * m.energyDecay * w * dt);
    s.happiness = clamp(s.happiness - happyRate * dt);
  }

  // Las primeras 12 h que no estás, sus barras no bajan de 30: vuelve con hambre o aburrido, pero sano
  // (si ya estaban más bajas cuando te fuiste, no suben solas)
  if (silent && offlineFor < CONFIG.OFFLINE_SAFE_HOURS * HOUR) {
    const safe = Math.max(CONFIG.OFFLINE_SAFE_FLOOR, sickThreshold() + 1);
    s.hunger = Math.max(s.hunger, Math.min(hunger0, safe));
    s.energy = Math.max(s.energy, Math.min(energy0, safe));
    s.happiness = Math.max(s.happiness, Math.min(happy0, safe));
  }

  // ¿Se enferma?
  s.sickGrace = Math.max(0, s.sickGrace - dt);
  if (!s.sick && s.sickGrace === 0 &&
      (s.hunger < sickThreshold() || s.energy < sickThreshold())) {
    s.sick = true;
    if (growing()) s.care.sickTimes++;
    fx('🤒');
    say(`¡${s.name} se enfermó! 🤒 Dale un hongo sanador 🍄`, 3500);
  }

  // Salud
  if (s.sick) {
    let loss = CONFIG.SICK_HEALTH_LOSS * m.sickLoss * w;
    if (s.hunger === 0) loss *= 1.5;
    s.health = clamp(s.health - loss * dt);
  } else if (s.hunger > 50 && s.energy > 40 && s.happiness > 30) {
    s.health = clamp(s.health + CONFIG.HEALTH_REGEN * m.regen * dt);
  }
  if (silent && s.health < CONFIG.OFFLINE_MIN_HEALTH) s.health = CONFIG.OFFLINE_MIN_HEALTH;
  if (s.health <= 0) { die(); return; }

  checkGrowth();
}

// Avanza a TODOS los dinos (el de la pestaña abierta y los demás)
function advance(seconds, maxStep = 1) {
  const viewing = state;
  while (seconds > 0) {
    const step = Math.min(maxStep, seconds);
    if (silent) offlineFor += step;
    game.time += step;
    for (const d of game.dinos) {
      state = d;
      bg = d !== viewing;
      tick(step);
    }
    seconds -= step;
  }
  state = viewing;
  bg = false;
}

/* ---------- Huevo encontrado y nido 🪺 ---------- */
// Después del end game: una oportunidad al completarlo y otra cada día; seguro al día 14
function lookForEgg(s) {
  const due = Math.floor((s.adultTime - CONFIG.END_GAME_AT) / DAY) + 1;
  let found = s.adultTime >= CONFIG.EGG_SURE_AT;
  while (!found && s.eggRolls < due) {
    s.eggRolls++;
    if (Math.random() < CONFIG.EGG_FIND_CHANCE) found = true;
  }
  if (!found) return;
  s.eggFound = true;
  game.nest.push(randomEgg(s.name));
  announce(`🥚 ¡${s.name} encontró un huevo! Está en el nido 🪺`, '🥚');
}

// Premio de una meta: huevo garantizado de la especie desbloqueada (color y sexo al azar)
function giftEgg(species, meta) {
  game.nest.push(Object.assign(randomEgg(meta), { species, gift: true }));
}

// Qué hay dentro: especie, color y sexo al azar (tú solo eliges el nombre)
function randomEgg(finder) {
  const r = Math.random();
  const starters = Object.keys(SPECIES).filter((k) => SPECIES[k].tier === 1);
  let species = pick(starters);
  if (isSpeciesUnlocked('spino') && r < CONFIG.EGG_SPINO_CHANCE) species = 'spino';
  else if (isSpeciesUnlocked('stego') && r < CONFIG.EGG_SPINO_CHANCE + CONFIG.EGG_STEGO_CHANCE) species = 'stego';
  return {
    species,
    color: pick(Object.keys(COLORS)),
    gender: pick(Object.keys(GENDERS)),
    finder,
    foundAt: Date.now(),
  };
}

// Saca un huevo del nido y lo pone en una pestaña nueva
function openEgg(i) {
  const egg = game.nest[i];
  if (!egg || game.dinos.length >= CONFIG.MAX_DINOS) return;
  game.nest.splice(i, 1);
  game.dinos.push(dinoFromEgg(egg));
  switchTo(game.dinos.length - 1);
}
const dinoFromEgg = (egg) => Object.assign(newState(), {
  species: egg.species, color: egg.color, gender: egg.gender, preset: true,
  paint: egg.paint || null, gen: egg.gen || 0, parents: egg.parents || null,
});

/* ---------- Crianza 💞 ---------- */
// Color real de un dino (los básicos salen de COLORS)
function paintOf(d) {
  if (d.paint) return d.paint;
  const c = COLORS[d.color] || COLORS.green;
  return { h: c.h, sat: c.sat, sh: c.sh, pattern: 'solid' };
}
// Promedio de dos tonos en la rueda de colores (rojo + azul = morado)
function mixHue(a, b) {
  let d = ((b - a + 540) % 360) - 180;
  return Math.round((a + d / 2 + 360) % 360);
}
function hueName(h) {
  h = ((h % 360) + 360) % 360;
  if (h < 15 || h >= 335) return 'rojo';
  if (h < 40) return 'naranja';
  if (h < 65) return 'amarillo';
  if (h < 95) return 'lima';
  if (h < 150) return 'verde';
  if (h < 190) return 'turquesa';
  if (h < 250) return 'azul';
  if (h < 290) return 'morado';
  return 'rosa';
}
// El color básico más parecido (para el dibujo de respaldo)
function nearestColor(h) {
  let best = 'green', bestD = 999;
  for (const [k, c] of Object.entries(COLORS)) {
    const d = Math.abs(((h - c.h + 540) % 360) - 180);
    if (d < bestD) { bestD = d; best = k; }
  }
  return best;
}
function colorText(d) {
  if (!d.paint) return (COLORS[d.color] ? COLORS[d.color].label : 'Verde').toLowerCase();
  const p = d.paint;
  if (p.pattern === 'dalmatian') return `${hueName(p.h)} con manchas ${hueName(p.h2)} (dálmata 🐾)`;
  if (p.pattern === 'tiger') return `${hueName(p.h)} con rayas ${hueName(p.h2)} (tigre 🐯)`;
  if (p.pattern === 'snow') return `verde pino con copos de nieve ❄️`;
  return hueName(p.h);
}
// Color de la cría: 50% mezcla lisa, 25% dálmata y 25% tigre
function mixPaint(a, b) {
  const pa = paintOf(a), pb = paintOf(b);
  const r = Math.random();
  if (r < CONFIG.MIX_SOLID) {
    return { h: mixHue(pa.h, pb.h), sat: Math.round((pa.sat + pb.sat) / 2), sh: mixHue(pa.sh, pb.sh), pattern: 'solid' };
  }
  const [base, other] = Math.random() < 0.5 ? [pa, pb] : [pb, pa];
  const pattern = r < CONFIG.MIX_SOLID + CONFIG.MIX_DALMATIAN ? 'dalmatian' : 'tiger';
  return { h: base.h, sat: base.sat, sh: base.sh, pattern, h2: other.h, sat2: other.sat };
}

const pairKey = (a, b) => [a.id, b.id].sort().join('+');
// Todas las parejas posibles: misma especie, macho y hembra, adultos con el juego principal completo
function breedingPairs() {
  const adults = game.dinos.filter((d) => !d.dead && d.stage === 'adult' && d.temper && d.species);
  const pairs = [];
  for (const m of adults.filter((d) => d.gender === 'male')) {
    for (const f of adults.filter((d) => d.gender === 'female' && d.species === m.species)) pairs.push([m, f]);
  }
  return pairs;
}
// ¿Pueden criar ahora? Devuelve '' si sí, o el motivo si no
function breedProblem(a, b) {
  const last = game.pairs[pairKey(a, b)];
  const wait = last == null ? 0 : last + CONFIG.BREED_COOLDOWN - game.time;
  if (wait > 0) return `Descansando: faltan ${fmtAge(wait / SPEED)}`;
  for (const d of [a, b]) {
    if (d.away) return `${d.name} está fuera de casa`;
    if (d.asleep) return `${d.name} está dormido`;
    if (d.sick) return `${d.name} está enfermo`;
    const N = CONFIG.BREED_NEEDS;
    if (d.hunger < N.hunger || d.energy < N.energy || d.happiness < N.happiness) return `${d.name} necesita comer, descansar y estar feliz`;
  }
  return '';
}
function breed(a, b) {
  if (breedProblem(a, b)) return;
  game.pairs[pairKey(a, b)] = game.time;
  bump('crias');
  for (const d of [a, b]) {
    d.energy = clamp(d.energy + CONFIG.BREED_COST.energy);
    d.happiness = clamp(d.happiness + 10);
  }
  const paint = mixPaint(a, b);
  game.nest.push({
    species: a.species,
    color: nearestColor(paint.h),
    paint,
    gender: pick(Object.keys(GENDERS)),
    gen: Math.max(a.gen || 0, b.gen || 0) + 1,
    parents: [a.name, b.name],
    finder: `${a.name} y ${b.name}`,
    bred: true,
    foundAt: Date.now(),
  });
  announce(`💞 ¡${a.name} y ${b.name} tuvieron un huevo! Está en el nido 🪺`, '💞');
}

// Cambia de pestaña
function switchTo(i) {
  if (!game.dinos[i]) return;
  closeSheet();
  els.setup.classList.add('hidden');
  els.bubble.classList.add('hidden');
  game.active = i;
  state = game.dinos[i];
  if (state.alert) {
    say(state.alert, 4000);
    state.alert = null;
  }
  render();
  save();
}

// Calcula lo que pasó mientras no mirabas (realSeconds = tiempo real)
function simulateAway(realSeconds) {
  const s = state;
  const wasEgg = s.stage === 'egg';
  silent = true;
  pendingMsg = null;

  // Pasa todo el tiempo real (las salidas terminan, crece), pero el desgaste es más lento
  advance(Math.min(realSeconds * SPEED, CONFIG.OFFLINE_MAX_SECONDS), 10);
  silent = false;

  if (s.dead) return;
  if (pendingMsg) {
    say(pendingMsg, 4000);
  } else if (!s.away && !(wasEgg && s.stage === 'egg') && s.setupDone) {
    say(s.sick ? `¡Volviste! ${s.name} se enfermó mientras no estabas 🤒` : '¡Volviste! Te extrañé 💕', 3500);
    if (s.temper && !s.evolvedSeen) fx('✨');
  }
}

/* ---------- Acciones del jugador ---------- */
function canInteract() {
  const s = state;
  return !busy && !s.dead && s.stage !== 'egg' && s.setupDone && !!s.species && !s.away;
}

// ¿Puede comer un tamal ahora? '' si sí, o el motivo
function tamalProblem(s) {
  if (!growing()) return 'Ya es adulto: no crece más';
  if (tamalsToday(s) >= CONFIG.TAMAL_PER_DAY) return `Ya comió ${CONFIG.TAMAL_PER_DAY} hoy; mañana más`;
  return '';
}
// Estrellas ⭐ del dino. Gastarlas en RedPato vuelve a bloquear las actividades que ya no alcanzan
const starsLeft = (s) => Math.max(0, s.points || 0);
// Actividades (de su edad) que se bloquearían si gasta n estrellas
function wouldLock(s, n) {
  return ACTIVITIES.filter((a) => a.unlock > 0 && a.unlock <= s.points && a.unlock > s.points - n &&
    !(a.until && rank(a.until) < rank(s.stage)) && rank(a.from) <= rank(s.stage));
}
const redpatosToday = (s) => (s.redpatoDay === Math.floor(game.time / DAY) ? s.redpatoCount : 0);
// ¿Puede tomar un RedPato ahora? '' si sí, o el motivo
function redpatoProblem(s) {
  if (s.dead || s.stage === 'egg' || !s.setupDone || !s.species) return 'Todavía no ha nacido';
  if (s.away) return 'Está fuera de casa';
  if (redpatosToday(s) >= CONFIG.REDPATO_PER_DAY) return `Ya tomó ${CONFIG.REDPATO_PER_DAY} hoy; mañana más`;
  if (s.energy >= 100 && !s.asleep) return '¡Ya tiene la energía a tope!';
  if (starsLeft(s) < CONFIG.REDPATO_PRICE) return `Te faltan ${CONFIG.REDPATO_PRICE - starsLeft(s)} ⭐`;
  return '';
}
function drinkRedPato() {
  const s = state;
  if (redpatoProblem(s)) return;
  const locked = wouldLock(s, CONFIG.REDPATO_PRICE);
  s.points = Math.max(0, s.points - CONFIG.REDPATO_PRICE);
  s.redpatoCount = redpatosToday(s) + 1;
  s.redpatoDay = Math.floor(game.time / DAY);
  s.energy = 100;
  const woke = s.asleep;
  s.asleep = false;
  fx('🦆');
  setTimeout(() => fx('⚡'), 300);
  say(`${woke ? '¡¿Eh?! ' : ''}¡Cuac-cuac! 🦆⚡ ${s.name} tomó RedPato y tiene la energía al 100%` +
    (locked.length ? ` · 🔒 Se bloqueó: ${locked.map((a) => a.icon + ' ' + a.name).join(', ')}` : ''), locked.length ? 5000 : 3500);
}
const tamalsToday = (s) => (s.tamalDay === Math.floor(game.time / DAY) ? s.tamalCount : 0);

function buyFood(f) {
  const s = state;
  if (s.asleep) return say('Zzz… está dormido 😴');
  if (f.growth && tamalProblem(s)) { animate('anim-no', 600); return say(tamalProblem(s) + ' 🫔'); }
  if (s.hunger >= 95 && !f.growth) { animate('anim-no', 600); return say('¡Ya no puedo más! 🤢'); }
  if (game.coins < f.price) return say('No te alcanzan las monedas 🪙');
  game.coins -= f.price;
  bump('comidas');
  applyStats(foodFx(f));
  if (f.growth) {
    // Tamal: adelanta su crecimiento (5% del camino a adulto ≈ 8 h)
    const today = Math.floor(game.time / DAY);
    s.tamalCount = tamalsToday(s) + 1;
    s.tamalDay = today;
    s.growth += f.growth * CONFIG.ADULT_AT;
    fx('⏩');
    say(`¡Tamal! 🫔 ${s.name} creció un poquito más rápido ⏩`, 3000);
    checkGrowth();
    return;
  }
  if (f.diet && growing()) s.care[f.diet] += f.hunger;
  fx(f.icon);
  sfx('nam');
  animate('anim-eat', 700);
  say(f.price === 0 ? 'Mmm… hojas secas otra vez 😐' : pick(['¡Ñam ñam!', '¡Delicioso!', '¡Graaar! 💕']));
}

function useMed(m) {
  const s = state;
  if (!s.sick) { animate('anim-no', 600); return say('¡No estoy enfermo! 😝'); }
  if (game.coins < m.price) return say('No te alcanzan las monedas 🪙');
  game.coins -= m.price;
  applyStats(m);
  fx(m.icon);
  if (Math.random() < m.cure) {
    s.sick = false;
    s.sickGrace = CONFIG.SICK_GRACE;
    bump('curas');
    sfx('cura');
    say('¡Me siento mejor! 💪 (no olvides darme de comer)', 3000);
  } else {
    animate('anim-no', 600);
    say('La infusión no funcionó… 😣 Prueba otra vez', 3000);
  }
}

function toggleSleep() {
  const s = state;
  if (s.asleep) {
    s.asleep = false;
    if (s.energy < 60) {
      s.happiness = clamp(s.happiness - 5);
      return say('¡Todavía tenía sueño! 😾');
    }
    return say('¡Buenos días! ☀️');
  }
  if (s.energy > 85) return say('¡No tengo sueño! 😤');
  s.asleep = true;
  sfx('ronquido');
  say(`Buenas noches… 🌙 Si te quedas mirando, descanso ${CONFIG.SLEEP_WATCH_MULT}× más rápido`, 3500);
}

function startActivity(a) {
  const s = state;
  if (s.asleep) return say('Shh… está durmiendo 🤫');
  if (s.sick) { animate('anim-no', 600); return say('Me siento mal… 🤒 Necesito curarme'); }
  if (!fitsAge(a) || !isUnlocked(a)) return say(`🔒 Necesitas ⭐${a.unlock} puntos`);
  const need = requirementsFor(a);
  if ((need.energy && s.energy < need.energy) || (need.hunger && s.hunger < need.hunger)) {
    animate('anim-no', 600);
    return say('Estoy muy cansado o con hambre… 🥱');
  }

  if (a.minutes === 0) {
    applyStats(a);
    fx(a.icon);
    sfx('juego');
    animate('anim-jump', 800);
    if (growing()) s.care[a.style] += a.pts;
    bump('actividades');
    const unlocked = gainPoints(a.pts);
    return say(pick(['¡Wiii!', '¡Otra vez!', '¡Qué divertido!']) + ` ⭐+${a.pts}` + unlocked, unlocked ? 4000 : 2500);
  }

  // Sale de casa
  const mins = outingMinutes(a);
  s.away = { id: a.id, remaining: mins * 60, total: mins * 60 };
  leavingUntil = Date.now() + 900;
  animate('anim-leave', 900);
  say(`¡Me voy! Vuelvo en ${mins} min 👋`);
}

// completed = terminó la salida; si no, lo llamaste antes de tiempo
function finishAway(completed) {
  const s = state;
  const a = ACT_BY_ID[s.away && s.away.id];
  const frac = completed ? 1 : Math.max(0, 1 - s.away.remaining / s.away.total);
  s.away = null;
  if (!a) return;

  applyStats(a, frac);
  let msg;
  if (completed) {
    const coins = outingCoins(a);
    if (coins) game.coins += coins;
    if (growing()) s.care[a.style] += a.pts;
    bump('actividades');
    msg = (coins ? `¡Volví! Gané ${coins} 🪙` : '¡Volví! Me siento genial 💪') + ` ⭐+${a.pts}`;
    msg += gainPoints(a.pts);
  } else {
    msg = 'Volví antes… sin monedas ni puntos 😕';
  }

  if (silent) {
    addPending(msg);
  } else {
    say(msg, 3500);
    animate('anim-arrive', 900);
    fx(completed && a.coins ? '🪙' : '👋');
    if (completed && a.coins) sfx('moneda');
  }
}

/* ---------- Menú inferior (tienda, actividades, botiquín) ---------- */
let sheetKind = null;

// Menús que se pueden abrir aunque el dino que miras esté dormido, fuera o sea huevo
const FREE_SHEETS = ['nest', 'market', 'backup', 'advent', 'inv', 'logros', 'friends', 'visit'];
function openSheet(kind) {
  sheetKind = kind;
  buildSheet();
  els.sheet.classList.remove('hidden');
}
function closeSheet() {
  sheetKind = null;
  els.sheet.classList.add('hidden');
}

function addRow({ icon, name, info, right, disabled, reason, onClick }) {
  const b = document.createElement('button');
  b.className = 'row';
  b.disabled = !!disabled;
  b.innerHTML =
    `<span class="r-icon">${icon}</span>` +
    `<span class="r-main"><span class="r-name">${name}</span><span class="r-info">${info}</span>` +
    (reason ? `<span class="r-reason">${reason}</span>` : '') +
    `</span><span class="r-price">${right}</span>`;
  b.addEventListener('click', onClick);
  els.sheetList.appendChild(b);
}
function addText(cls, text) {
  const p = document.createElement('p');
  p.className = cls;
  p.textContent = text;
  els.sheetList.appendChild(p);
}

// Cierra el menú y hace la acción
function choose(fn) {
  return () => {
    closeSheet();
    if (!canInteract()) return;
    fn();
    render();
    save();
  };
}

function buildSheet() {
  const s = state;
  els.sheetCoins.textContent = game.coins;
  els.sheetList.innerHTML = '';

  if (sheetKind === 'food') {
    els.sheetTitle.textContent = 'Despensa de la selva 🍖';
    addText('sheet-note', 'Más cara = lo llena más. 🥩 Carne o 🌿 plantas: lo que coma de cría y joven decide en qué dino se convierte.');
    for (const f of FOODS) {
      if (f === FOODS.find((x) => x.type === f.type)) {
        addText('section-title', { meal: '🍖 Comidas', treat: '🍯 Antojos', special: '🫔 Especiales' }[f.type]);
        if (f.type === 'special') addText('sheet-note', `El tamal adelanta su crecimiento un ${Math.round(f.growth * 100)}% (unas ${Math.round(f.growth * CONFIG.ADULT_AT / HOUR)} h). Solo de cría y joven, máximo ${CONFIG.TAMAL_PER_DAY} al día.`);
      }
      const poor = game.coins < f.price;
      const why = poor ? 'Te faltan monedas' : f.growth ? tamalProblem(s) : '';
      addRow({
        icon: f.icon, name: f.name,
        info: (f.diet === 'meat' ? '🥩 ' : f.diet === 'plant' ? '🌿 ' : '') + (f.growth ? `⏩ Crece ${Math.round(f.growth * 100)}%  ` : '') + fmtEffects(foodFx(f)),
        right: f.price ? `🪙${f.price}` : 'Gratis',
        disabled: !!why, reason: why,
        onClick: choose(() => buyFood(f)),
      });
    }
  }

  if (sheetKind === 'meds') {
    els.sheetTitle.textContent = 'Remedios de la selva 🌿';
    addText('sheet-note', s.sick ? `${s.name} está enfermo. ¡Cúralo!` : 'Solo sirve si está enfermo.');
    for (const m of MEDS) {
      const poor = game.coins < m.price;
      const cureText = m.cure >= 1 ? 'Cura siempre' : `Cura a veces (${Math.round(m.cure * 100)}%)`;
      addRow({
        icon: m.icon, name: m.name, info: `${cureText}  ${fmtEffects(m)}`,
        right: m.price ? `🪙${m.price}` : 'Gratis',
        disabled: !s.sick || poor,
        reason: !s.sick ? 'No está enfermo' : poor ? 'Te faltan monedas' : '',
        onClick: choose(() => useMed(m)),
      });
    }
  }

  if (sheetKind === 'play') {
    els.sheetTitle.textContent = 'Actividades 🦴';
    const next = nextUnlock();
    const open = ACTIVITIES.filter((a) => fitsAge(a) && isUnlocked(a)).length;
    const forAge = ACTIVITIES.filter(fitsAge).length;
    addText('sheet-note',
      `⭐ ${s.points} puntos · ${open} de ${forAge} actividades desbloqueadas.` +
      (next ? ` Próxima: ${next.icon} ${next.name} a ⭐${next.unlock}.` : ' ¡Las desbloqueaste todas! 🏆') +
      ' Las salidas dan más puntos. 💪 Activas o 😌 tranquilas también deciden su evolución.');
    if (next) {
      const prev = Math.max(0, ...ACTIVITIES.filter((a) => a.unlock <= s.points).map((a) => a.unlock));
      const pct = Math.min(100, ((s.points - prev) / (next.unlock - prev)) * 100);
      const bar = document.createElement('div');
      bar.className = 'pts-bar';
      bar.innerHTML = `<div style="width:${pct}%"></div>`;
      els.sheetList.appendChild(bar);
    }
    addText('section-title', '🎮 Minijuegos');
    const prizes = Math.max(0, CONFIG.MINI_PRIZES_PER_DAY - miniToday(s));
    addText('sheet-note', prizes
      ? `Juegas tú con el dedo. Premios hoy: quedan ${prizes} de ${CONFIG.MINI_PRIZES_PER_DAY} partidas.`
      : 'Hoy ya ganó todos los premios: puedes seguir jugando por diversión 💖');
    for (const [id, mg] of Object.entries(MINIGAMES)) {
      const reason = miniProblem(mg);
      const lvl = id === 'memory' ? memoryMaxLevel() : id === 'mahjong' ? mahjongMaxLevel() : 0;
      const rec = id === 'volcano' ? bests().volcano : id === 'memory' ? bests()['memory' + MEMORY_LEVELS[lvl]] : bests()['mahjong' + lvl];
      const recText = !rec ? '' : id === 'volcano' ? `  🏅 ${rec}` : id === 'memory' ? `  🏅 ${rec} jugadas` : `  🏅 ${fmtClock(rec)}`;
      const lvlText = id === 'memory' ? `  📶 Nivel ${lvl + 1} de ${MEMORY_LEVELS.length}` : id === 'mahjong' ? `  📶 ${MAHJONG_LEVELS[lvl].name}` : '';
      addRow({
        icon: mg.icon, name: mg.name,
        info: (mg.style === 'active' ? '💪 ' : '😌 ') + mg.info + '  ' + fmtEffects({ energy: mg.energy, hunger: mg.hunger }) +
          `  hasta 🪙+${mg.coins} ⭐+${mg.pts}` + lvlText + recText,
        right: 'Jugar',
        disabled: !!reason, reason,
        onClick: () => { closeSheet(); startMinigame(id); },
      });
    }
    for (const stage of STAGES) {
      const list = ACTIVITIES.filter((a) => a.from === stage &&
        !(a.until && rank(a.until) < rank(s.stage)))
        .sort((x, y) => x.unlock - y.unlock);
      if (!list.length) continue;
      const tooYoung = rank(stage) > rank(s.stage);
      addText('section-title', (tooYoung ? '🔒 ' : '') + STAGE_LABEL[stage]);
      for (const a of list) {
        const need = requirementsFor(a);
        const locked = !isUnlocked(a);
        let reason = '';
        if (tooYoung) reason = `Desde ${STAGE_LABEL[stage]}` + (a.unlock ? ` y ⭐${a.unlock}` : '');
        else if (locked) reason = `🔒 Te faltan ${a.unlock - s.points} ⭐ (necesita ⭐${a.unlock})`;
        else if (s.sick) reason = 'Está enfermo';
        else if (need.energy && s.energy < need.energy) reason = `Necesita ⚡${need.energy}`;
        else if (need.hunger && s.hunger < need.hunger) reason = `Necesita 🍖${need.hunger}`;
        addRow({
          icon: locked || tooYoung ? '🔒' : a.icon, name: a.name,
          info: (a.style === 'active' ? '💪 ' : '😌 ') + fmtEffects(a) +
            (a.coins ? `  🪙+${outingCoins(a)}` : '') + `  ⭐+${a.pts}`,
          right: a.minutes ? `${outingMinutes(a)} min` : 'Ya',
          disabled: !!reason, reason,
          onClick: choose(() => startActivity(a)),
        });
      }
    }
  } else if (sheetKind === 'nest') {
    els.sheetTitle.textContent = 'Nido y parejas 🪺';
    const full = game.dinos.length >= CONFIG.MAX_DINOS;
    addText('sheet-note', game.nest.length
      ? 'Aquí los huevos esperan sin enfriarse. Al abrirlo va a una pestaña nueva: la especie, el color y el sexo son sorpresa; tú le pones el nombre.'
      : 'El nido está vacío. Los adultos que completan el end game pueden encontrar un huevo 🥚, y las parejas pueden criar 💞.');
    if (full) addText('sheet-note', `🚫 Tu equipo está lleno (${CONFIG.MAX_DINOS} dinos). Despídete de un fósil o espera para abrir más.`);
    game.nest.forEach((egg, i) => {
      addRow({
        icon: egg.gift ? '🏆' : egg.bred ? '💞' : egg.bought ? '🏪' : '🥚',
        name: egg.gift || egg.bought ? `Huevo de ${SPECIES[egg.species].label}` : `Huevo de ${egg.finder}`,
        info: egg.gift || egg.bought ? `${SPECIES[egg.species].icon} ${egg.gift ? 'Premio de la ' + egg.finder : SPECIES[egg.species].label + ' del mercado'}. Color y sexo: sorpresa 🔮`
          : egg.bred ? `${SPECIES[egg.species].icon} Generación ${egg.gen} ✨ · color y sexo: sorpresa 🎨`
          : '¿Qué habrá adentro? 🔮',
        right: 'Abrir',
        disabled: full, reason: full ? 'Equipo lleno' : '',
        onClick: () => openEgg(i),
      });
    });
    // Parejas para criar
    addText('section-title', '💞 Parejas');
    const pairs = breedingPairs();
    if (!pairs.length) {
      addText('sheet-note', 'Para criar necesitas un macho y una hembra adultos de la misma especie, que hayan completado el juego principal. La cría nace más resistente y con una mezcla del color de sus padres.');
    }
    for (const [m, f] of pairs) {
      const why = breedProblem(m, f);
      const g = Math.max(m.gen || 0, f.gen || 0) + 1;
      const bonus = Math.round(Math.min(CONFIG.GEN_MAX_BONUS, g * CONFIG.GEN_BONUS) * 100);
      addRow({
        icon: '💞', name: `${m.name} ♂ + ${f.name} ♀`,
        info: `${SPECIES[m.species].icon} Cría generación ${g}: +${bonus}% resistente · color mezclado 🎨`,
        right: 'Criar',
        disabled: !!why, reason: why,
        onClick: () => { breed(m, f); buildSheet(); render(); save(); },
      });
    }
  } else if (sheetKind === 'market') {
    els.sheetTitle.textContent = 'Mercado 🏪';
    addText('section-title', '⚡ Bebidas mágicas');
    const why = redpatoProblem(s);
    const left = CONFIG.REDPATO_PER_DAY - redpatosToday(s);
    addRow({
      icon: '🦆', name: `RedPato${s.name && s.setupDone ? ' para ' + s.name : ''}`,
      info: '¡Cuac-cuac y despierta! Los patos del pantano la toman antes de cruzar la selva: burbujas del géiser, néctar del volcán y una pluma de trueno. Un sorbo y la ⚡ energía sube al 100% (aunque esté dormido). ' +
        `Quedan ${Math.max(0, left)} de ${CONFIG.REDPATO_PER_DAY} hoy · tienes ⭐${starsLeft(s)}.` +
        (() => { const l = why ? [] : wouldLock(s, CONFIG.REDPATO_PRICE);
          return l.length ? ` ⚠️ Gastar ⭐ bloquea otra vez: ${l.map((a) => a.icon + ' ' + a.name).join(', ')}.` : ''; })(),
      right: `⭐${CONFIG.REDPATO_PRICE}`,
      disabled: !!why, reason: why,
      onClick: () => { drinkRedPato(); buildSheet(); render(); save(); },
    });
    addText('section-title', '💰 Vender');
    addText('sheet-note', 'Solo se venden adultos. Valen más las especies raras, los que tienen manchas o rayas y las generaciones altas. El que vendes se va a vivir con otra manada 🌴 y no vuelve.');
    for (const d of game.dinos.filter((x) => !x.dead && x.stage !== 'egg' && x.species)) {
      const why = sellProblem(d);
      const sp = SPECIES[d.species];
      addRow({
        icon: sp.icon,
        name: `${d.name} ${GENDERS[d.gender] ? GENDERS[d.gender].symbol : ''}${d.gen ? ' ✨' + d.gen : ''}`,
        info: `${sp.label}${d.temper ? ' ' + TEMPERS[d.temper].label : ''} · ${colorText(d)}`,
        right: why ? '—' : `+${sellPrice(d)} 🪙`,
        disabled: !!why, reason: why,
        onClick: async () => {
          if (!await ask(`¿Vender a ${d.name} por ${sellPrice(d)} 🪙? Se irá con otra manada y no vuelve.`, { ok: 'Vender' })) return;
          sell(d); buildSheet(); render(); save();
        },
      });
    }
    addText('section-title', '🥚 Comprar huevos');
    addText('sheet-note', 'El huevo va al nido 🪺. Eliges la especie; el color y el sexo son sorpresa.');
    for (const [key, sp] of Object.entries(SPECIES)) {
      if (sp.special) continue;
      const price = CONFIG.EGG_PRICE[sp.tier];
      const locked = !isSpeciesUnlocked(key);
      addRow({
        icon: locked ? '🔒' : sp.icon, name: `Huevo de ${sp.label}`,
        info: locked ? sp.lockText : speciesTrait(sp),
        right: `${price} 🪙`,
        disabled: locked || game.coins < price,
        reason: locked ? '' : game.coins < price ? `Te faltan ${price - game.coins} 🪙` : '',
        onClick: () => { buyEgg(key); buildSheet(); render(); save(); },
      });
    }
  } else if (sheetKind === 'backup') {
    buildBackupSheet();
  } else if (sheetKind === 'advent') {
    buildAdventSheet();
  } else if (sheetKind === 'inv') {
    buildInvSheet();
  } else if (sheetKind === 'logros') {
    buildLogrosSheet();
  } else if (sheetKind === 'friends') {
    buildFriendsSheet();
  } else if (sheetKind === 'visit') {
    buildVisitSheet();
  }
}

/* ---------- Copia de la partida 💾 (para mandarla por WhatsApp) ---------- */
// El código es la partida entera (dinos, nido, monedas y desbloqueos) convertida en texto.
// DINOPET2 = comprimida (más corta); DINOPET1 = sin comprimir (celulares viejos)
const BACKUP_INTRO = '🦖 Mi partida de DinoPet. Para recuperarla: abre DinoPet, toca 💾 → "Cargar partida" y pega TODO este mensaje.';

function bytesToB64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
function b64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function pipeBytes(bytes, stream) {
  const res = new Response(new Blob([bytes]).stream().pipeThrough(stream));
  return new Uint8Array(await res.arrayBuffer());
}
async function exportCode() {
  save();
  const data = JSON.stringify({ v: 1, at: Date.now(), game, progress });
  const bytes = new TextEncoder().encode(data);
  if (typeof CompressionStream === 'function') {
    try { return 'DINOPET2:' + bytesToB64(await pipeBytes(bytes, new CompressionStream('deflate-raw'))); } catch (e) { /* sin compresión */ }
  }
  return 'DINOPET1:' + bytesToB64(bytes);
}
// Lee un código pegado (puede venir con el texto del mensaje de WhatsApp alrededor)
// Lee un código ya limpio. Devuelve null si no se puede leer.
async function decodeSave(kind, b64) {
  try {
    let bytes = b64ToBytes(b64);
    if (kind === '2') bytes = await pipeBytes(bytes, new DecompressionStream('deflate-raw'));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch (e) { return null; }
}
// Lee un código pegado. Ignora el texto de alrededor: el mensaje de WhatsApp, espacios,
// saltos de línea o algo pegado por error justo después del código (ej. "…Q8=Q40.00").
async function readCode(text) {
  const m = String(text || '').replace(/\s+/g, '').match(/DINOPET([12]):([A-Za-z0-9+/]+={0,2})/);
  if (!m) throw new Error('No encontré ningún código de DinoPet en lo que pegaste.');
  if (m[1] === '2' && typeof DecompressionStream !== 'function') throw new Error('Este celular es muy antiguo para leer este código.');
  // Si no se lee, prueba quitando hasta 16 letras del final (texto pegado sin espacio)
  let data = null;
  for (let cut = 0; cut <= 16 && !data && m[2].length - cut > 8; cut++) {
    data = await decodeSave(m[1], m[2].slice(0, m[2].length - cut));
  }
  if (!data) throw new Error('El código está cortado o incompleto.');
  const g = data && data.game;
  if (!g || !Array.isArray(g.dinos) || typeof g.coins !== 'number') throw new Error('El código no es una partida válida.');
  return data;
}
async function importCode(text, { cloudCode = null, intro = '' } = {}) {
  const data = await readCode(text);
  const g = data.game;
  const alive = g.dinos.filter((d) => !d.dead);
  const names = alive.map((d) => d.name || '🥚').slice(0, 4).join(', ') + (alive.length > 4 ? '…' : '');
  const when = new Date(data.at || Date.now()).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const ok = await ask(`${intro}¿Cargar esta partida? Copia del ${when}: ${alive.length} dino(s) (${names}), ${g.coins} 🪙 y ${(g.nest || []).length} huevo(s) en el nido. ⚠️ Reemplaza la partida de este celular.`, { ok: 'Cargar', no: 'Cancelar' });
  if (!ok) return false;
  // Respaldo de la partida actual, por si acaso
  try { localStorage.setItem(CONFIG.GAME_KEY + '-antes-de-cargar', JSON.stringify(game)); } catch (e) { /* nada */ }
  progress = Object.assign(newProgress(), data.progress || {});
  progress.unlocked = Object.assign(newProgress().unlocked, progress.unlocked || {});
  saveProgress();
  // El tiempo que la copia pasó viajando por WhatsApp no cuenta: sigue desde donde se copió
  game = Object.assign(newGame(), g, { lastSaved: Date.now() });
  save();
  if (cloudCode) { setCloudCode(cloudCode); try { sessionStorage.setItem('dinopet-de-la-nube', '1'); } catch (e) { /* nada */ } }
  closeSheet();
  location.reload();
  return true;
}

/* ---------- ☁️ Guardado en la nube (V2.0) ---------- */
// Cada partida tiene un código de jugador (ej. DINO-K7QM-4XPA). Con él se recupera en cualquier celular.
// Se guarda en Firestore como texto (el mismo código DINOPET2 de la copia por WhatsApp).
const CLOUD_CODE_KEY = 'dinopet-cloud-code';
const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sin 0/O ni 1/I para no confundirse
// version = marca de la nube de la última partida que este aparato vio o guardó.
// Cada guardado solo se acepta si la nube sigue en esa marca: si otro aparato guardó antes,
// la nube lo rechaza y aquí se pregunta qué hacer (así un aparato nunca pisa a otro).
const cloud = { code: null, lastUp: 0, busy: false, again: false, error: '', version: null, paused: false, checking: false };
try { cloud.code = localStorage.getItem(CLOUD_CODE_KEY); } catch (e) { /* nada */ }
const cloudOn = () => !!CONFIG.CLOUD.projectId;
// La nube se activa recién cuando nace el primer dino (así no se llena de partidas vacías)
const hasHatched = () => game.dinos.some((d) => d.setupDone);

function newCloudCode() {
  const r = crypto.getRandomValues(new Uint8Array(8));
  let s = '';
  for (const b of r) s += CODE_ABC[b % CODE_ABC.length];
  return `DINO-${s.slice(0, 4)}-${s.slice(4)}`;
}
// Acepta el código escrito como sea: "dino k7qm 4xpa", "K7QM4XPA"…
function normCode(text) {
  const t = String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^DINO/, '');
  return /^[A-Z0-9]{8}$/.test(t) ? `DINO-${t.slice(0, 4)}-${t.slice(4)}` : null;
}
function setCloudCode(code) {
  cloud.code = code;
  try { localStorage.setItem(CLOUD_CODE_KEY, code); } catch (e) { /* nada */ }
}
function cloudUrl(code, extra = {}) {
  const { projectId, apiKey } = CONFIG.CLOUD;
  const q = new URLSearchParams(extra);
  if (apiKey) q.set('key', apiKey);
  const qs = q.toString();
  return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/partidas/${encodeURIComponent(code)}` + (qs ? '?' + qs : '');
}
async function cloudGet(code) {
  const r = await fetch(cloudUrl(code), { cache: 'no-store' });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('La nube respondió ' + r.status);
  const j = await r.json();
  const f = j.fields || {};
  return { save: (f.save && f.save.stringValue) || '', updatedAt: Number((f.updatedAt && f.updatedAt.integerValue) || 0), version: j.updateTime || null };
}
const fmtWhen = (t) => new Date(t).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

// Sube la partida. keepalive = se termina de enviar aunque cierres la app
async function cloudUpload({ keepalive = false } = {}) {
  if (!cloudOn() || !cloud.code || cloud.paused) return false;
  if (cloud.busy) { cloud.again = true; return false; } // ya está subiendo: se repite al terminar
  cloud.busy = true;
  try {
    const now = Date.now();
    const body = JSON.stringify({ fields: {
      save: { stringValue: await exportCode() },
      updatedAt: { integerValue: String(now) },
      v: { integerValue: '1' },
    } });
    // Seguro: solo guarda si nadie más guardó desde la última vez que este aparato miró la nube
    const guard = cloud.version ? { 'currentDocument.updateTime': cloud.version } : { 'currentDocument.exists': 'false' };
    const r = await fetch(cloudUrl(cloud.code, guard), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body, keepalive });
    if (!r.ok) {
      const txt = await r.text().catch(() => '');
      if (/FAILED_PRECONDITION|ALREADY_EXISTS|NOT_FOUND/.test(txt)) {
        setTimeout(() => cloudSync(), 0); // otro aparato guardó: revisar y preguntar
        return false;
      }
      throw new Error('La nube respondió ' + r.status);
    }
    const j = await r.json().catch(() => ({}));
    if (j.updateTime) cloud.version = j.updateTime;
    cloud.lastUp = now;
    cloud.error = '';
    return true;
  } catch (e) {
    cloud.error = navigator.onLine === false ? 'Sin internet: se subirá cuando vuelva la conexión' : 'No se pudo subir (' + e.message + ')';
    return false;
  } finally {
    cloud.busy = false;
    if (cloud.again) { cloud.again = false; setTimeout(() => cloudUpload({ keepalive }), 0); }
    if (sheetKind === 'backup') buildSheet();
  }
}
// Pregunta si cargar la partida de la nube. Si dice que no, se queda con la de este aparato
// y esa pasa a ser la de la nube.
async function offerRemote(remote, intro) {
  cloud.paused = true;
  let loaded = false;
  try {
    loaded = await importCode(remote.save, { cloudCode: cloud.code, intro });
  } catch (e) { /* copia dañada en la nube: nos quedamos con la de aquí */ }
  if (loaded) return true; // se recarga la app
  cloud.version = remote.version;
  cloud.paused = false;
  cloudUpload();
  return false;
}
// Revisa si otro aparato guardó en la nube (al volver a la app, o si la nube rechazó un guardado)
async function cloudSync() {
  if (!cloudOn() || !cloud.code || cloud.paused || cloud.checking) return;
  cloud.checking = true;
  try {
    const remote = await cloudGet(cloud.code);
    if (!remote) { cloud.version = null; cloudUpload(); return; } // la borraron: se vuelve a crear
    if (remote.version === cloud.version) return; // nada nuevo
    if (!remote.save || remote.updatedAt <= Math.max(cloud.lastUp, localSavedAt)) {
      cloud.version = remote.version; // la de la nube es más vieja que la de aquí: se actualiza
      cloudUpload();
      return;
    }
    await offerRemote(remote, `☁️ Jugaste en otro aparato (${fmtWhen(remote.updatedAt)}). `);
  } catch (e) { /* sin conexión: se revisa la próxima vez */ }
  finally { cloud.checking = false; }
}
// Crea el código de jugador cuando ya nació el primer dino
async function cloudCreate() {
  if (!cloudOn() || cloud.code || !hasHatched() || cloud.busy) return;
  setCloudCode(newCloudCode());
  cloud.version = null;
  if (await cloudUpload()) setTimeout(() => say(`☁️ ¡Tu partida ya se guarda en la nube! Tu código es ${cloud.code} (lo ves en 💾)`, 6000), 2500);
}
// Al abrir: activa la nube o revisa si otro aparato dejó una partida más nueva
async function cloudStart() {
  if (!cloudOn()) return;
  if (!cloud.code) return cloudCreate();
  cloud.checking = true;
  try {
    const remote = await cloudGet(cloud.code);
    if (!remote) { cloud.version = null; }
    else if (remote.save && remote.updatedAt > localSavedAt + 60 * 1000) {
      cloud.checking = false;
      await offerRemote(remote, `☁️ En la nube hay una partida más reciente (${fmtWhen(remote.updatedAt)}), seguramente de otro aparato. `);
      return;
    } else cloud.version = remote.version;
  } catch (e) { cloud.checking = false; return; } // sin conexión: se intenta al volver
  cloud.checking = false;
  // Recién cargada desde la nube: es la misma partida, no hace falta volver a subirla
  let fresh = false;
  try { fresh = sessionStorage.getItem('dinopet-de-la-nube') === '1'; sessionStorage.removeItem('dinopet-de-la-nube'); } catch (e) { /* nada */ }
  if (!fresh || !cloud.version) cloudUpload();
}
async function cloudRestore(text) {
  const code = normCode(text);
  if (!code) throw new Error('Ese código no es válido. Debe verse así: DINO-K7QM-4XPA');
  let remote;
  try { remote = await cloudGet(code); } catch (e) { throw new Error('No se pudo conectar con la nube. Revisa tu internet.'); }
  if (!remote || !remote.save) throw new Error('No hay ninguna partida guardada con ese código.');
  await importCode(remote.save, { cloudCode: code, intro: `☁️ Partida ${code}. ` });
}

/* ---------- 🎄 Calendario de Adviento (V2.1) ---------- */
// kind: regalo que se aplica al abrir · items: objetos que van a la mochila 🎒
const ADVENT = [
  { icon: '🪙', name: '10 monedas', kind: 'coins', n: 10 },
  { icon: '❄️', name: '¡Empieza a nevar!', kind: 'snow', info: 'La selva se llena de nieve hasta el 26.' },
  { icon: '⭐', name: '+5 estrellas', items: ['stars5'] },
  { icon: '🍪', name: 'Galletas de jengibre', items: ['cookies'] },
  { icon: '🪙', name: '15 monedas', kind: 'coins', n: 15 },
  { icon: '🍪', name: 'Galletas de jengibre', items: ['cookies'] },
  { icon: '🦆', name: 'RedPato gratis', items: ['redpato'] },
  { icon: '🪙', name: '20 monedas', kind: 'coins', n: 20 },
  { icon: '🫔', name: 'Tamal navideño', items: ['tamal'] },
  { icon: '💡', name: 'Luces de colores', kind: 'lights', info: 'Luces en el cielo de la selva hasta el 26.' },
  { icon: '⭐', name: '+10 estrellas', items: ['stars10'] },
  { icon: '☕', name: 'Chocolate caliente', items: ['chocolate'] },
  { icon: '🪙', name: '25 monedas', kind: 'coins', n: 25 },
  { icon: '🧣', name: 'Bufanda para tus dinos', kind: 'scarf', info: 'Todos tus dinos la usan hasta el 26.' },
  { icon: '🛁', name: 'Día de spa', items: ['spa'] },
  { icon: '🪙', name: '30 monedas', kind: 'coins', n: 30 },
  { icon: '⭐', name: '+15 estrellas', items: ['stars15'] },
  { icon: '🫔', name: 'Tamal + 🍪 galletas', items: ['tamal', 'cookies'] },
  { icon: '🪙', name: '50 monedas de Nochebuena', kind: 'coins', n: 50 },
  { icon: '🥚', name: 'Huevo del Navidasaurio', kind: 'egg', info: '¡Un dino único! 🦖🎄' },
];
const advDate = (a, plusDays = 0) => new Date(a[0], a[1], a[2] + plusDays).getTime();
const advDayStart = (i) => advDate(CONFIG.ADVENT_FIRST, i); // i = 0..19
// Para probar: ?adviento=5 hace como si hoy fuera el día 5 (10 de diciembre)
function advNow() {
  const n = parseInt(params.get('adviento'), 10);
  return n >= 1 && n <= 26 ? advDayStart(n - 1) + 12 * HOUR * 1000 : Date.now();
}
const advOn = () => advNow() >= advDayStart(0) && advNow() < advDate(CONFIG.ADVENT_CLOSE);
const advData = () => (game.advent && Array.isArray(game.advent.opened) ? game.advent : (game.advent = { opened: [] }));
const advOpened = (i) => advData().opened.includes(i);
const advReady = (i) => advOn() && advNow() >= advDayStart(i) && !advOpened(i);
const advCount = () => ADVENT.filter((_, i) => advReady(i)).length;
const advFmt = (i) => new Date(advDayStart(i)).getDate() + ' dic';
const careable = (d) => d && !d.dead && d.setupDone && d.stage !== 'egg' && !!d.species && !d.away;

function openAdventDay(i) {
  const g = ADVENT[i];
  if (!advReady(i)) return;
  if (g.items && invCount() + g.items.length > CONFIG.INV_MAX)
    return say(`🎒 Tu mochila está llena (${CONFIG.INV_MAX} objetos). Usa algo y vuelve a abrir este regalo: no se pierde.`, 5000);
  advData().opened.push(i);
  let msg = `🎁 Día ${i + 1}: `;
  if (g.items) {
    for (const k of g.items) game.inv[k] = (game.inv[k] || 0) + 1;
    fx('🎒');
    msg += `${g.icon} ${g.name} → guardado en tu mochila 🎒`;
  }
  switch (g.kind) {
    case 'coins': game.coins += g.n; fx('🪙'); msg += `¡${g.n} monedas! 🪙`; break;
    case 'snow': fx('❄️'); msg += '¡Empezó a nevar en la selva! ❄️'; break;
    case 'lights': fx('💡'); msg += '¡Luces de colores en la selva! 💡✨'; break;
    case 'scarf': fx('🧣'); msg += '¡Tus dinos estrenan bufanda! 🧣'; break;
    case 'egg': {
      const all = ADVENT.every((_, k) => k === i || advOpened(k));
      game.nest.push({
        species: 'navi', color: 'green', gender: pick(Object.keys(GENDERS)), finder: 'Navidad', foundAt: Date.now(), gift: true,
        paint: { h: 140, sat: 55, sh: 0, pattern: all ? 'snow' : 'solid' },
      });
      fx('🥚');
      msg += '¡El huevo del Navidasaurio! 🥚🎄 Está en el nido 🪺' + (all ? ' Abriste los 20 días: nacerá con copos de nieve ❄️' : '');
      break;
    }
  }
  say(msg, 5000);
  refreshAdvent();
}

/* ---------- 🎒 Mochila (V2.1): los regalos se guardan y se usan cuando quieras ---------- */
// dino: se usa en el dino que estás mirando (nacido y en casa)
const ITEMS = {
  cookies:   { icon: '🍪', name: 'Galletas de jengibre', info: '💖 Felicidad +40 · 🍖 Hambre +10', dino: true },
  chocolate: { icon: '☕', name: 'Chocolate caliente', info: '⚡ Energía +40 · 💖 Felicidad +25', dino: true },
  redpato:   { icon: '🦆', name: 'RedPato gratis', info: '⚡ Energía al 100% sin gastar estrellas', dino: true },
  tamal:     { icon: '🫔', name: 'Tamal navideño', info: '⏩ Crece 5% más rápido (no cuenta para el límite diario)', dino: true },
  stars5:    { icon: '⭐', name: '5 estrellas', info: 'Para el dino que estás mirando', dino: true, stars: 5 },
  stars10:   { icon: '⭐', name: '10 estrellas', info: 'Para el dino que estás mirando', dino: true, stars: 10 },
  stars15:   { icon: '⭐', name: '15 estrellas', info: 'Para el dino que estás mirando', dino: true, stars: 15 },
  spa:       { icon: '🛁', name: 'Día de spa', info: 'Todas las barras de todos tus dinos al 100%' },
};
const invData = () => (game.inv && typeof game.inv === 'object' ? game.inv : (game.inv = {}));
const invCount = () => Object.values(invData()).reduce((a, n) => a + (n | 0), 0);
function itemProblem(k) {
  const it = ITEMS[k];
  if (it.dino && !careable(state)) return 'Mira a un dino que ya nació y esté en casa';
  if (k === 'spa' && !game.dinos.some(careable)) return 'Necesitas un dino nacido y en casa';
  if (k === 'redpato' && state.energy >= 100 && !state.asleep) return '¡Ya tiene la energía a tope!';
  return '';
}
function useItem(k) {
  const it = ITEMS[k], s = state;
  if (!invData()[k] || itemProblem(k)) return;
  if (--game.inv[k] <= 0) delete game.inv[k];
  let msg = '';
  if (it.stars) { fx('⭐'); msg = `¡${s.name} ganó ${it.stars} estrellas! ⭐` + gainPoints(it.stars); }
  else if (k === 'cookies') { applyStats({ hunger: 10, happiness: 40 }); fx('🍪'); animate('anim-eat', 700); msg = `${s.name} comió galletas de jengibre 🍪💖`; }
  else if (k === 'chocolate') { applyStats({ energy: 40, happiness: 25 }); fx('☕'); animate('anim-eat', 700); msg = `${s.name} tomó chocolate caliente ☕ ¡Qué calientito!`; }
  else if (k === 'redpato') { s.energy = 100; s.asleep = false; fx('🦆'); setTimeout(() => fx('⚡'), 300); msg = `¡Cuac-cuac! 🦆⚡ ${s.name} tiene la energía al 100%`; }
  else if (k === 'tamal') {
    applyStats({ hunger: 20, happiness: 5 });
    if (growing()) { s.growth += 0.05 * CONFIG.ADULT_AT; fx('⏩'); checkGrowth(); msg = `${s.name} comió un tamal navideño 🫔 y creció más rápido ⏩`; }
    else { fx('🫔'); msg = `${s.name} comió un tamal navideño 🫔 ¡Qué rico!`; }
  } else if (k === 'spa') {
    for (const d of game.dinos.filter(careable)) { d.hunger = d.energy = d.happiness = d.health = 100; d.sick = false; }
    fx('🛁'); msg = '¡Día de spa! 🛁 Todos tus dinos tienen sus barras al 100%';
  }
  say(msg, 4000);
  refreshInv();
}
function buildInvSheet() {
  els.sheetTitle.textContent = 'Mochila 🎒';
  const n = invCount();
  addText('sheet-note', `Aquí se guardan tus regalos hasta que los uses. Caben ${CONFIG.INV_MAX} objetos (tienes ${n}).`);
  const slots = document.createElement('div');
  slots.className = 'inv-slots';
  const flat = Object.keys(ITEMS).flatMap((k) => Array(invData()[k] | 0).fill(ITEMS[k].icon));
  for (let i = 0; i < CONFIG.INV_MAX; i++) {
    const sl = document.createElement('span');
    sl.className = 'inv-slot' + (flat[i] ? ' full' : '');
    sl.textContent = flat[i] || '';
    slots.appendChild(sl);
  }
  els.sheetList.appendChild(slots);
  if (!n) addText('sheet-note', 'Tu mochila está vacía. Los regalos del Calendario de Adviento 🎁 llegan aquí.');
  for (const [k, it] of Object.entries(ITEMS)) {
    const c = invData()[k] | 0;
    if (!c) continue;
    const why = itemProblem(k);
    addRow({
      icon: it.icon, name: `${it.name}${c > 1 ? ' ×' + c : ''}`, info: it.info, right: 'Usar',
      disabled: !!why, reason: why,
      onClick: () => { useItem(k); buildSheet(); render(); save(); },
    });
  }
}
const invBtn = document.getElementById('btn-inv');
function refreshInv() {
  const n = invCount();
  invBtn.dataset.n = n || '';
  invBtn.classList.toggle('has-items', n > 0);
}
invBtn.addEventListener('click', () => openSheet('inv'));

function buildAdventSheet() {
  els.sheetTitle.textContent = 'Calendario de Adviento 🎄';
  addText('sheet-note', advOn()
    ? 'Un regalo cada día del 6 al 25 de diciembre. Cada casilla se abre desde su día. ¿Te olvidaste un día? Lo puedes abrir después, hasta el 31.'
    : 'El calendario ya cerró. ¡Gracias por jugar en Navidad! 🎄');
  const grid = document.createElement('div');
  grid.className = 'advent-grid';
  ADVENT.forEach((g, i) => {
    const b = document.createElement('button');
    const open = advOpened(i), ready = advReady(i);
    b.className = 'advent-day' + (open ? ' open' : ready ? ' ready' : ' locked') + (i === 19 ? ' big' : '');
    b.innerHTML = `<span class="ad-n">${i + 1}</span><span class="ad-ic">${open ? g.icon : ready ? '🎁' : '🔒'}</span><span class="ad-d">${advFmt(i)}</span>`;
    b.addEventListener('click', () => {
      if (open) return say(`Día ${i + 1}: ${g.icon} ${g.name}` + (g.info ? ' · ' + g.info : '') + ' ✔️', 3500);
      if (!ready) return say(`🔒 Se abre el ${advFmt(i)}. ¡Paciencia! 🎄`, 3000);
      openAdventDay(i); buildSheet(); render(); save();
    });
    grid.appendChild(b);
  });
  els.sheetList.appendChild(grid);
  const left = advCount();
  if (left) addText('sheet-note', `🎁 Tienes ${left} regalo(s) para abrir.`);
}

// Botón 🎁 con el número de regalos por abrir, y adornos en la pantalla
const adventBtn = document.getElementById('btn-advent');
function refreshAdvent() {
  const on = advOn();
  adventBtn.classList.toggle('hidden', !on);
  const n = on ? advCount() : 0;
  adventBtn.dataset.n = n || '';
  adventBtn.classList.toggle('has-gift', n > 0);
  const deco = advNow() < advDate(CONFIG.ADVENT_DECOR_END);
  els.screen.classList.toggle('advent-snow', deco && advOpened(1));
  els.screen.classList.toggle('advent-lights', deco && advOpened(9));
  els.screen.classList.toggle('advent-scarf', deco && advOpened(13));
}
adventBtn.addEventListener('click', () => openSheet('advent'));

/* ---------- 🎮 Minijuegos (V2.2) ----------
   Se juegan con el dedo. Cuestan un poco de energía y hambre al empezar
   y dan felicidad siempre; monedas 🪙 y estrellas ⭐ según lo bien que te vaya,
   hasta CONFIG.MINI_PRIZES_PER_DAY partidas con premio por dino al día. */
const MINIGAMES = {
  memory:  { icon: '🦴', name: 'Memoria fósil', style: 'calm',
             info: 'Voltea las piedras y encuentra las parejas de fósiles.',
             energy: -4, hunger: -2, happiness: 14, coins: 8, pts: 4 },
  volcano: { icon: '🌋', name: 'Salto del volcán', style: 'active',
             info: 'Toca la pantalla para saltar rocas y lava. ¡Llega lo más lejos que puedas!',
             energy: -8, hunger: -4, happiness: 16, coins: 10, pts: 5 },
  mahjong: { icon: '🀄', name: 'Mahjong jurásico', style: 'calm',
             info: 'Junta fichas iguales que estén libres hasta vaciar el tablero.',
             energy: -5, hunger: -2, happiness: 15, coins: 10, pts: 5 },
};
const MEMORY_FOSSILS = ['🦴', '🥚', '🐾', '🦷', '🐚', '🪨', '🌿', '☄️', '🍖', '🌋', '🦕', '🦖'];
// 🦴 Memoria progresiva (V2.2.1): cada 5 victorias se abre un tablero más grande.
// El más grande (4 × 6 = 24 piedras) cabe cómodo en la pantalla de un iPhone.
const MEMORY_LEVELS = [4, 6, 8, 10, 12];  // parejas de cada nivel
const MINI_WINS_TO_LEVEL = 5;            // victorias para abrir el siguiente nivel
// 🀄 Mahjong jurásico (V2.2.1): fácil, medio (tras 5 victorias) y difícil (tras 10)
const MAHJONG_LEVELS = [
  { name: 'Fácil', wins: 0, mult: 1, types: 6,
    // capas: [columna inicial, fila inicial, columnas, filas]
    layers: [[0, 0, 6, 3], [1, 1, 4, 1], [2, 1, 2, 1]] },
  { name: 'Medio', wins: 5, mult: 1.5, types: 9,
    layers: [[0, 0, 6, 4], [1, 1, 4, 2], [2, 1, 2, 2]] },
  { name: 'Difícil', wins: 10, mult: 2, types: 12,
    layers: [[0, 0, 6, 5], [1, 1, 4, 3], [2, 1, 2, 2], [2, 1, 2, 1]] },
];
const MAHJONG_TILES = ['🦖', '🦕', '🥚', '🦴', '🌋', '🌴', '🐾', '🦷', '☄️', '🪨', '🌿', '🍖'];
// Victorias de cada minijuego (para abrir niveles). Es de la partida, no de cada dino.
const miniProg = (id) => {
  if (!game.miniProg || typeof game.miniProg !== 'object') game.miniProg = {};
  const p = game.miniProg[id];
  if (!p || typeof p !== 'object') return (game.miniProg[id] = { wins: 0 });
  if (!(p.wins >= 0)) p.wins = 0; // dato dañado o negativo: vuelve a 0
  return p;
};
const memoryMaxLevel = () => Math.min(MEMORY_LEVELS.length - 1, Math.floor((miniProg('memory').wins | 0) / MINI_WINS_TO_LEVEL));
const mahjongMaxLevel = () => MAHJONG_LEVELS.reduce((a, l, i) => ((miniProg('mahjong').wins | 0) >= l.wins ? i : a), 0);
const VOLCANO_GOAL = 300; // con esta distancia el premio es completo

const bests = () => (game.best && typeof game.best === 'object' ? game.best : (game.best = {}));
const miniToday = (s) => (s.miniDay === Math.floor(game.time / DAY) ? s.miniCount : 0);

// ¿Puede jugar ahora? '' si sí, o el motivo
function miniProblem(mg) {
  const s = state;
  if (s.asleep) return 'Está durmiendo';
  if (s.sick) return 'Está enfermo';
  const need = requirementsFor(mg);
  if (need.energy && s.energy < need.energy) return `Necesita ⚡${need.energy}`;
  if (need.hunger && s.hunger < need.hunger) return `Necesita 🍖${need.hunger}`;
  return '';
}

const mini = { id: null, dino: null, timers: [], raf: 0, running: false, cleanup: null };
const miniEls = {
  box: $('#mini'), title: $('#mini-title'), score: $('#mini-score'), close: $('#mini-close'),
  area: $('#mini-area'), help: $('#mini-help'),
};

function miniLater(fn, ms) { mini.timers.push(setTimeout(fn, ms)); }
function miniStop() {
  mini.running = false;
  cancelAnimationFrame(mini.raf);
  mini.timers.forEach(clearTimeout);
  mini.timers = [];
  if (mini.cleanup) { mini.cleanup(); mini.cleanup = null; }
}

function startMinigame(id) {
  const mg = MINIGAMES[id];
  if (!mg) return;
  if (!canInteract()) return say('Ahora no puedo jugar 😕');
  const why = miniProblem(mg);
  if (why) { animate('anim-no', 600); return say(why === 'Está durmiendo' ? 'Shh… está durmiendo 🤫' : `No puedo jugar ahora: ${why.toLowerCase()} 😕`); }
  applyStats({ energy: mg.energy, hunger: mg.hunger });
  render();
  save();
  mini.id = id;
  mini.dino = state;
  miniEls.title.textContent = `${mg.icon} ${mg.name}`;
  miniEls.box.classList.remove('hidden');
  ({ memory: memoryStart, volcano: volcanoStart, mahjong: mahjongStart }[id])();
}

function closeMinigame() {
  miniStop();
  miniEls.box.classList.add('hidden');
  miniEls.area.innerHTML = '';
  mini.id = null;
  mini.dino = null;
}

// perf: de 0 a 1 (qué tan bien le fue). record: texto del récord o ''
// mult: más premio en los niveles grandes · win: cuenta como victoria para abrir niveles
function finishMinigame(perf, summary, record, { mult = 1, win = false, level = '' } = {}) {
  const mg = MINIGAMES[mini.id];
  const id = mini.id;
  miniStop();
  if (!mg || state !== mini.dino || state.dead) return closeMinigame();
  const s = state;
  perf = Math.max(0, Math.min(1, perf));
  bump('minijuegos');
  applyStats({ happiness: Math.round(mg.happiness * (0.4 + 0.6 * perf)) });
  let prize = '';
  if (miniToday(s) < CONFIG.MINI_PRIZES_PER_DAY) {
    const today = Math.floor(game.time / DAY);
    s.miniCount = miniToday(s) + 1;
    s.miniDay = today;
    const coins = Math.round(mg.coins * perf * mult);
    const pts = Math.max(1, Math.round(mg.pts * perf * mult));
    game.coins += coins;
    if (growing()) s.care[mg.style] += pts;
    prize = `${coins ? `+${coins} 🪙  ` : ''}⭐+${pts}` + gainPoints(pts);
    const left = CONFIG.MINI_PRIZES_PER_DAY - s.miniCount;
    prize += left ? `\nPartidas con premio que quedan hoy: ${left}` : '\nYa ganó todos los premios de hoy. ¡Mañana más!';
  } else {
    prize = 'Hoy ya ganó todos los premios: esta fue solo por diversión 💖';
  }
  if (win) {
    const p = miniProg(id);
    const before = id === 'memory' ? memoryMaxLevel() : id === 'mahjong' ? mahjongMaxLevel() : 0;
    p.wins = (p.wins | 0) + 1;
    const after = id === 'memory' ? memoryMaxLevel() : id === 'mahjong' ? mahjongMaxLevel() : 0;
    if (after > before) {
      level = id === 'memory' ? `🔓 ¡Nuevo tablero! Nivel ${after + 1}: ${MEMORY_LEVELS[after]} parejas`
        : `🔓 ¡Se abrió el nivel ${MAHJONG_LEVELS[after].name}!`;
      fx('🔓');
    } else if (id === 'memory' && after < MEMORY_LEVELS.length - 1) {
      level = `Victorias: ${p.wins - after * MINI_WINS_TO_LEVEL}/${MINI_WINS_TO_LEVEL} para el tablero de ${MEMORY_LEVELS[after + 1]} parejas`;
    } else if (id === 'mahjong' && after < MAHJONG_LEVELS.length - 1) {
      level = `Victorias: ${p.wins}/${MAHJONG_LEVELS[after + 1].wins} para el nivel ${MAHJONG_LEVELS[after + 1].name}`;
    }
  }
  render();
  save();
  fx(perf >= 0.7 ? '🏆' : mg.icon);
  if (perf >= 0.7) miniLater(() => sfx('gana'), 350);

  miniEls.area.innerHTML = '';
  const card = document.createElement('div');
  card.className = 'mini-result';
  const big = document.createElement('div');
  big.className = 'ghost';
  big.textContent = perf >= 0.9 ? '🏆' : perf >= 0.5 ? '🎉' : mg.icon;
  const text = document.createElement('p');
  text.textContent = summary + (record ? '\n' + record : '') + (level ? '\n' + level : '') + '\n\n' + prize;
  const btns = document.createElement('div');
  btns.className = 'ask-btns';
  const again = document.createElement('button');
  again.className = 'big-btn';
  again.textContent = 'Otra vez 🔁';
  const out = document.createElement('button');
  out.className = 'big-btn ask-no';
  out.textContent = 'Salir';
  out.onclick = closeMinigame;
  again.onclick = () => { closeMinigame(); startMinigame(id); }; // vuelve a empezar en el nivel más alto abierto
  btns.append(out, again);
  card.append(big, text, btns);
  miniEls.area.appendChild(card);
  miniEls.help.textContent = '';
}

/* --- Selector de nivel (arriba del tablero, antes de la primera jugada) --- */
function miniLevelPicker(labels, max, current, onPick) {
  const row = document.createElement('div');
  row.className = 'mini-levels';
  labels.forEach((label, i) => {
    const b = document.createElement('button');
    b.className = 'mini-level' + (i === current ? ' on' : '');
    b.textContent = i <= max ? label : '🔒';
    b.disabled = i > max;
    b.onclick = () => { if (i !== current) onPick(i); };
    row.appendChild(b);
  });
  return row;
}

/* --- 🦴 Memoria fósil (progresiva desde la V2.2.1) --- */
function memoryStart(level = memoryMaxLevel()) {
  level = Math.max(0, Math.min(level, memoryMaxLevel()));
  const pairs = MEMORY_LEVELS[level];
  const icons = [...MEMORY_FOSSILS].sort(() => Math.random() - 0.5).slice(0, pairs);
  const deck = [...icons, ...icons].sort(() => Math.random() - 0.5);
  const m = { pairs, found: 0, moves: 0, open: [], lock: false };
  const picker = miniLevelPicker(MEMORY_LEVELS.map((n, i) => `${i + 1}`), memoryMaxLevel(), level, (i) => memoryStart(i));
  const grid = document.createElement('div');
  grid.className = 'memory-grid' + (pairs >= 10 ? ' small' : '');
  const show = () => { miniEls.score.textContent = `Nivel ${level + 1} · Parejas ${m.found}/${pairs} · Jugadas ${m.moves}`; };
  deck.forEach((icon) => {
    const b = document.createElement('button');
    b.className = 'memory-card';
    b.dataset.icon = icon;
    b.setAttribute('aria-label', 'Piedra');
    b.innerHTML = '<span class="back">🪨</span><span class="front"></span>';
    b.querySelector('.front').textContent = icon;
    b.addEventListener('click', () => {
      if (m.lock || b.classList.contains('up')) return;
      picker.remove(); // ya empezó: el nivel no se cambia a la mitad
      b.classList.add('up');
      sfx('voltear');
      m.open.push(b);
      if (m.open.length < 2) return;
      m.moves++;
      const [x, y] = m.open;
      m.open = [];
      if (x.dataset.icon === y.dataset.icon) {
        x.classList.add('done'); y.classList.add('done');
        sfx('pareja');
        m.found++;
        show();
        if (m.found === pairs) {
          const misses = m.moves - pairs;
          const key = 'memory' + pairs;
          const best = bests()[key];
          let record = '';
          if (!best || m.moves < best) { bests()[key] = m.moves; record = best ? `🏅 ¡Nuevo récord! (antes ${best})` : ''; }
          else record = `Récord: ${best} jugadas`;
          miniLater(() => finishMinigame(1 - misses / (pairs * (level >= 2 ? 2 : 1.5)), // tableros grandes: más tolerantes
            `¡Encontraste las ${pairs} parejas en ${m.moves} jugadas!`, record,
            { mult: 1 + 0.25 * level, win: true }), 600);
        }
      } else {
        m.lock = true;
        miniLater(() => sfx('error'), 250);
        show();
        miniLater(() => { x.classList.remove('up'); y.classList.remove('up'); m.lock = false; }, 750);
      }
    });
    grid.appendChild(b);
  });
  miniEls.area.innerHTML = '';
  if (memoryMaxLevel() > 0) miniEls.area.appendChild(picker);
  miniEls.area.appendChild(grid);
  const next = level < MEMORY_LEVELS.length - 1 && level === memoryMaxLevel()
    ? ` Gana ${MINI_WINS_TO_LEVEL} veces para abrir un tablero más grande.` : '';
  miniEls.help.textContent = 'Toca dos piedras. Si esconden el mismo fósil, ¡son pareja!' + next;
  show();
}

/* --- 🀄 Mahjong jurásico (V2.2.1) ---
   Fichas apiladas en capas. Una ficha está LIBRE si no tiene otra encima y tiene libre
   su lado izquierdo o el derecho. Tocas dos fichas libres iguales y desaparecen.
   El tablero se arma "al revés" (sacando parejas libres) para que siempre tenga solución. */
function mahjongPositions(lv) {
  const pos = [];
  lv.layers.forEach(([x0, y0, w, h], z) => {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) pos.push({ x, y, z });
  });
  return pos;
}
function mjFree(t, tiles) {
  const alive = tiles.filter((o) => !o.gone && o !== t);
  if (alive.some((o) => o.z === t.z + 1 && o.x === t.x && o.y === t.y)) return false;
  const left = alive.some((o) => o.z === t.z && o.y === t.y && o.x === t.x - 1);
  const right = alive.some((o) => o.z === t.z && o.y === t.y && o.x === t.x + 1);
  return !left || !right;
}
// Reparte los dibujos sacando parejas libres al azar: así siempre hay una forma de ganar
function mjDeal(tiles, types) {
  for (let tries = 0; tries < 60; tries++) {
    const left = tiles.slice();
    left.forEach((t) => { t.gone = false; });
    const order = [];
    let ok = true;
    while (left.length) {
      const free = left.filter((t) => mjFree(t, left));
      if (free.length < 2) { ok = false; break; }
      free.sort(() => Math.random() - 0.5);
      const [a, b] = free;
      order.push([a, b]);
      a.gone = b.gone = true;
      left.splice(left.indexOf(a), 1);
      left.splice(left.indexOf(b), 1);
    }
    tiles.forEach((t) => { t.gone = false; });
    if (!ok) continue;
    const icons = [...MAHJONG_TILES].sort(() => Math.random() - 0.5).slice(0, types);
    order.forEach(([a, b], i) => { a.icon = b.icon = icons[i % icons.length]; });
    return true;
  }
  return false;
}
function mahjongStart(level = mahjongMaxLevel()) {
  level = Math.max(0, Math.min(level, mahjongMaxLevel()));
  const lv = MAHJONG_LEVELS[level];
  let tiles = mahjongPositions(lv).map((p) => ({ ...p, icon: '', gone: false, el: null }));
  mjDeal(tiles, lv.types);
  const j = { sel: null, mixes: 0, start: Date.now(), started: false, total: tiles.length };
  const cols = Math.max(...lv.layers.map(([x0, , w]) => x0 + w));
  const rows = Math.max(...lv.layers.map(([, y0, , h]) => y0 + h));
  const picker = miniLevelPicker(MAHJONG_LEVELS.map((l) => l.name), mahjongMaxLevel(), level, (i) => mahjongStart(i));
  const board = document.createElement('div');
  board.className = 'mj-board';
  board.style.setProperty('--cols', cols);
  board.style.setProperty('--rows', rows);
  const left = () => tiles.filter((t) => !t.gone);
  const show = () => { miniEls.score.textContent = `${lv.name} · Fichas ${left().length}/${j.total}` + (j.mixes ? ` · 🔀 ${j.mixes}` : ''); };
  const paint = () => {
    for (const t of tiles) {
      if (t.gone) { t.el.classList.add('gone'); continue; }
      t.el.textContent = t.icon;
      t.el.classList.toggle('locked', !mjFree(t, tiles));
      t.el.classList.toggle('sel', j.sel === t);
    }
    show();
  };
  const hasMove = () => {
    const free = left().filter((t) => mjFree(t, tiles));
    return free.some((a, i) => free.some((b, k) => k > i && a.icon === b.icon));
  };
  // Sin jugadas: mezcla las fichas que quedan (con solución) y cuenta una mezcla
  const mix = (auto) => {
    const rest = left();
    if (!rest.length) return;
    const types = Math.min(lv.types, Math.ceil(rest.length / 2));
    if (!mjDeal(rest, types)) {
      // Las que quedan están apiladas de una forma imposible: las bajo todas a la mesa (capa de abajo)
      const [x0, y0, w] = lv.layers[0];
      rest.forEach((t, i) => {
        t.x = x0 + (i % w); t.y = y0 + Math.floor(i / w); t.z = 0;
        t.el.style.setProperty('--x', t.x); t.el.style.setProperty('--y', t.y); t.el.style.setProperty('--z', 0);
      });
      mjDeal(rest, types);
    }
    j.mixes++;
    sfx('mezclar');
    j.sel = null;
    if (auto) say('🔀 No quedaban jugadas: ¡mezclé las fichas!', 2500);
    paint();
  };
  tiles.forEach((t) => {
    const b = document.createElement('button');
    b.className = 'mj-tile';
    b.style.setProperty('--x', t.x);
    b.style.setProperty('--y', t.y);
    b.style.setProperty('--z', t.z);
    b.setAttribute('aria-label', 'Ficha');
    b.addEventListener('click', () => {
      if (t.gone) return;
      if (!mjFree(t, tiles)) { sfx('error'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
      if (!j.started) { j.started = true; picker.remove(); }
      if (!j.sel || j.sel === t) { sfx('ficha'); j.sel = j.sel === t ? null : t; return paint(); }
      if (j.sel.icon !== t.icon) { j.sel = t; return paint(); }
      sfx('pareja');
      j.sel.gone = t.gone = true;
      j.sel = null;
      paint();
      if (!left().length) {
        const secs = Math.round((Date.now() - j.start) / 1000);
        const key = 'mahjong' + level;
        const best = bests()[key];
        let record = '';
        if (!best || secs < best) { bests()[key] = secs; record = best ? `🏅 ¡Nuevo récord! (antes ${fmtClock(best)})` : ''; }
        else record = `Récord: ${fmtClock(best)}`;
        return miniLater(() => finishMinigame(1 - Math.min(0.6, j.mixes * 0.15),
          `¡Vaciaste el tablero ${lv.name.toLowerCase()} en ${fmtClock(secs)}!` + (j.mixes ? ` Mezclas: ${j.mixes}.` : ''),
          record, { mult: lv.mult, win: true }), 500);
      }
      if (!hasMove()) miniLater(() => mix(true), 500);
    });
    t.el = b;
    board.appendChild(b);
  });
  const tools = document.createElement('div');
  tools.className = 'mj-tools';
  const bMix = document.createElement('button');
  bMix.className = 'mj-mix';
  bMix.textContent = '🔀 Mezclar';
  bMix.onclick = () => { if (!j.started) { j.started = true; picker.remove(); } mix(false); };
  tools.appendChild(bMix);
  miniEls.area.innerHTML = '';
  if (mahjongMaxLevel() > 0) miniEls.area.appendChild(picker);
  miniEls.area.append(board, tools);
  const nextLv = MAHJONG_LEVELS[level + 1];
  miniEls.help.textContent = 'Toca dos fichas iguales que estén libres (las oscuras están tapadas). Cada mezcla baja un poco el premio.' +
    (nextLv && level === mahjongMaxLevel() ? ` Con ${nextLv.wins} victorias se abre el nivel ${nextLv.name}.` : '');
  paint();
}

/* --- 🌋 Salto del volcán --- */
function volcanoStart() {
  const W = 300, H = 180, GROUND = 150, DX = 46;
  const canvas = document.createElement('canvas');
  canvas.className = 'volcano-run';
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  canvas.width = W * dpr; canvas.height = H * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  miniEls.area.innerHTML = '';
  miniEls.area.appendChild(canvas);
  miniEls.help.textContent = 'Toca la pantalla (o la barra espaciadora) para saltar.';

  const dino = (SPECIES[state.species] && SPECIES[state.species].icon) || '🦖';
  const v = { y: 0, vy: 0, dist: 0, speed: 150, next: 1.2, obs: [], sparks: [], started: false, over: false, t: 0 };
  const GRAV = 1500, JUMP = 560;
  const best = bests().volcano || 0;
  const show = () => { miniEls.score.textContent = `Distancia ${Math.floor(v.dist / 10)}` + (best ? ` · Récord ${best}` : ''); };

  const jump = (e) => {
    if (e) e.preventDefault();
    if (v.over) return;
    if (!v.started) { v.started = true; last = performance.now(); }
    if (v.y === 0) { v.vy = JUMP; sfx('salto'); }
  };
  canvas.addEventListener('pointerdown', jump);
  const key = (e) => { if (mini.id === 'volcano' && (e.code === 'Space' || e.key === ' ' || e.key === 'ArrowUp')) jump(e); };
  document.addEventListener('keydown', key);
  const cleanup = () => document.removeEventListener('keydown', key);
  mini.cleanup = cleanup;

  function spawn() {
    const lava = Math.random() < 0.35;
    v.obs.push(lava ? { kind: 'lava', x: W + 10, w: 34 + Math.random() * 16, h: 8 }
                    : { kind: 'rock', x: W + 10, w: 22, h: 22, big: Math.random() < 0.3 });
    // más rápido = un poco más de espacio entre obstáculos
    v.next = 0.9 + Math.random() * 1.1 + 60 / v.speed;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    // cielo y volcán al fondo
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#f7c46c'); sky.addColorStop(1, '#e6dcc2');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.font = '64px serif';
    const vx = W - ((v.dist * 0.08) % (W + 120)) + 40;
    ctx.fillText('🌋', vx, GROUND + 4);
    // suelo
    ctx.fillStyle = '#8a5a22'; ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.fillStyle = '#1f1a10'; ctx.fillRect(0, GROUND, W, 3);
    // obstáculos
    for (const o of v.obs) {
      if (o.kind === 'lava') {
        ctx.fillStyle = '#ff5a1f'; ctx.fillRect(o.x, GROUND - 2, o.w, o.h);
        ctx.fillStyle = '#ffb23f'; ctx.fillRect(o.x + 4, GROUND - 2, o.w - 8, 3);
      } else {
        ctx.font = (o.big ? 30 : 24) + 'px serif';
        ctx.fillText('🪨', o.x + o.w / 2, GROUND + 3);
      }
    }
    for (const p of v.sparks) { ctx.fillStyle = `rgba(255,${120 + p.g},30,${p.life})`; ctx.fillRect(p.x, p.y, 3, 3); }
    // dino (mirando a la derecha)
    ctx.save();
    ctx.translate(DX, GROUND - v.y + 2);
    ctx.scale(-1, 1);
    ctx.font = '34px serif';
    ctx.fillText(dino, 0, 0);
    ctx.restore();
    if (!v.started) {
      ctx.fillStyle = 'rgba(31,26,16,.75)';
      ctx.fillRect(W / 2 - 110, 40, 220, 34);
      ctx.fillStyle = '#ffb23f';
      ctx.font = '10px "Press Start 2P", monospace';
      ctx.fillText('¡Toca para empezar!', W / 2, 62);
    }
  }

  let last = performance.now();
  function frame(now) {
    if (!mini.running) return cleanup();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (v.started && !v.over) {
      v.t += dt;
      v.speed = Math.min(360, 150 + v.t * 6);
      v.dist += v.speed * dt;
      v.vy -= GRAV * dt;
      v.y = Math.max(0, v.y + v.vy * dt);
      if (v.y === 0) v.vy = 0;
      v.next -= dt;
      if (v.next <= 0) spawn();
      for (const o of v.obs) o.x -= v.speed * dt;
      v.obs = v.obs.filter((o) => o.x + o.w > -10);
      if (Math.random() < dt * 8) v.sparks.push({ x: W - 60 + Math.random() * 30, y: GROUND - 50, vy: -40 - Math.random() * 40, g: Math.random() * 100, life: 1 });
      // ¿choca? caja del dino un poco más chica que el dibujo, para ser justos
      const dl = DX - 13, dr = DX + 13, db = GROUND - v.y;
      for (const o of v.obs) {
        const top = o.kind === 'lava' ? GROUND - 1 : GROUND - (o.big ? 24 : 18);
        const ol = o.x + (o.kind === 'lava' ? 6 : 3), or = o.x + o.w - (o.kind === 'lava' ? 6 : 3);
        if (dr > ol && dl < or && db > top) { v.over = true; break; }
      }
      show();
      if (v.over) {
        sfx('choque');
        const score = Math.floor(v.dist / 10);
        let record = '';
        if (score > best) { bests().volcano = score; record = best ? `🏅 ¡Nuevo récord! (antes ${best})` : ''; }
        else record = `Récord: ${best}`;
        draw();
        cleanup();
        miniLater(() => finishMinigame(score / VOLCANO_GOAL,
          `¡Uy, ${state.name} tropezó! Llegó a ${score} de distancia.`, record), 700);
        return;
      }
    }
    for (const p of v.sparks) { p.y += p.vy * dt; p.vy += 60 * dt; p.life -= dt * 0.8; }
    v.sparks = v.sparks.filter((p) => p.life > 0);
    draw();
    mini.raf = requestAnimationFrame(frame);
  }
  mini.running = true;
  show();
  mini.raf = requestAnimationFrame(frame);
}

// ✕: si cierras a la mitad, la energía ya se gastó y no hay premio
miniEls.close.addEventListener('click', () => {
  const finished = !!miniEls.area.querySelector('.mini-result');
  closeMinigame();
  if (!finished) say('¡Otra vez será! 🦖');
});

/* ---------- 📰 Novedades y 🕰️ copias automáticas (V2.0.2) ---------- */
/* ---------- 🔢 Contadores para los logros (V2.3) ---------- */
function bump(k, n = 1) {
  if (!game.stats || typeof game.stats !== 'object') game.stats = {};
  game.stats[k] = (game.stats[k] | 0) + n;
}
const stat = (k) => (game.stats && game.stats[k]) | 0;
// Texto que viene de la nube (de otra persona): nunca se mete como HTML
function esc(t) {
  return String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------- 🏅 Logros (V2.3): dan ⭐ al dino que estás mirando ---------- */
const aliveDinos = () => team().filter((d) => !d.dead && d.setupDone && d.species);
const reached = (st) => team().some((d) => d.setupDone && d.species && STAGES.indexOf(d.stage) >= STAGES.indexOf(st));
const LOGROS = [
  { id: 'nacer',     icon: '🐣', name: '¡Bienvenido a la selva!', info: 'Nace tu primer dino', stars: 3, done: () => team().some((d) => d.setupDone) },
  { id: 'joven',     icon: '🦖', name: 'Creciendo', info: 'Un dino llega a joven', stars: 3, done: () => reached('child') },
  { id: 'adulto',    icon: '🦕', name: '¡Ya es grande!', info: 'Un dino llega a adulto', stars: 5, done: () => reached('adult') },
  { id: 'leyenda',   icon: '🏁', name: 'Leyenda jurásica', info: 'Un dino sobrevive 4 días de adulto', stars: 8, done: () => team().some((d) => d.endGameDone) },
  { id: 'manada3',   icon: '👨‍👩‍👧', name: 'Pequeña manada', info: 'Ten 3 dinos vivos a la vez', stars: 5, done: () => aliveDinos().length >= 3 },
  { id: 'manada5',   icon: '🦖', name: 'Gran manada', info: 'Ten 5 dinos vivos a la vez', stars: 8, done: () => aliveDinos().length >= 5 },
  { id: 'cria',      icon: '💞', name: 'Familia jurásica', info: 'Una pareja tiene su primer huevo', stars: 8, done: () => stat('crias') > 0 || team().some((d) => d.gen > 0) || game.nest.some((e) => e.bred) },
  { id: 'monedas100', icon: '🪙', name: 'Ahorrador', info: 'Junta 100 monedas', stars: 4, done: () => game.coins >= 100 },
  { id: 'monedas500', icon: '💰', name: 'Tesoro del volcán', info: 'Junta 500 monedas', stars: 10, done: () => game.coins >= 500 },
  { id: 'comidas',   icon: '🍖', name: 'Chef jurásico', info: 'Da 50 comidas', stars: 5, goal: 50, stat: 'comidas' },
  { id: 'activ',     icon: '🎾', name: 'Explorador', info: 'Completa 50 actividades', stars: 5, goal: 50, stat: 'actividades' },
  { id: 'mini',      icon: '🎮', name: 'Gamer de la selva', info: 'Juega 10 minijuegos', stars: 4, goal: 10, stat: 'minijuegos' },
  { id: 'curas',     icon: '🌿', name: 'Doctor dino', info: 'Cura a tus dinos 5 veces', stars: 4, goal: 5, stat: 'curas' },
  { id: 'venta',     icon: '🏪', name: 'Comerciante', info: 'Vende un dino en el mercado', stars: 5, goal: 1, stat: 'ventas' },
  { id: 'stego',     icon: '🦎', name: 'Meta 1', info: 'Desbloquea el Estegosaurio', stars: 5, done: () => !!progress.unlocked.stego },
  { id: 'spino',     icon: '🐊', name: 'Meta 2', info: 'Desbloquea el Espinosaurio', stars: 8, done: () => !!progress.unlocked.spino },
  { id: 'amigo',     icon: '🤝', name: 'Amigos para siempre', info: 'Agrega a un amigo en 👥', stars: 3, done: () => friendList().length > 0 },
  { id: 'regalo1',   icon: '🎁', name: 'Buen corazón', info: 'Regala monedas a un amigo', stars: 3, goal: 1, stat: 'regalos' },
  { id: 'regalo10',  icon: '💝', name: 'Súper generoso', info: 'Haz 10 regalos', stars: 8, goal: 10, stat: 'regalos' },
  { id: 'adviento',  icon: '🎄', name: 'Espíritu navideño', info: 'Abre los 20 días del Calendario de Adviento', stars: 10, done: () => advData().opened.length >= ADVENT.length },
  { id: 'navi',      icon: '☃️', name: 'Dino de Navidad', info: 'Haz nacer al Navidasaurio', stars: 5, done: () => team().some((d) => d.species === 'navi' && d.setupDone) },
  { id: 'anonuevo',  icon: '🎆', name: '¡Feliz 2027!', info: 'Abre el regalo de Año Nuevo 🎆', stars: 5, done: () => !!evData().ny2027 },
];
const logroData = () => (game.logros && typeof game.logros === 'object' ? game.logros : (game.logros = {}));
const logroDone = (l) => (l.stat ? stat(l.stat) >= l.goal : l.done());
// 1 = cumplido (falta recoger las ⭐), 2 = recogido
const logrosReady = () => LOGROS.filter((l) => logroData()[l.id] === 1).length;
const logrosCount = () => LOGROS.filter((l) => logroData()[l.id]).length;
let logrosWarm = false; // el primer repaso (al abrir) no avisa uno por uno
function checkLogros() {
  const fresh = [];
  for (const l of LOGROS) {
    if (logroData()[l.id]) continue;
    let ok = false;
    try { ok = logroDone(l); } catch (e) { ok = false; }
    if (ok) { logroData()[l.id] = 1; fresh.push(l); }
  }
  if (fresh.length && logrosWarm && !silent) announce(`🏅 ¡Logro: ${fresh[0].icon} ${fresh[0].name}! Toca 🏅 arriba para recoger tus ⭐`, '🏅');
  logrosWarm = true;
  refreshLogros();
}
function claimLogro(l) {
  if (logroData()[l.id] !== 1) return;
  if (!careable(state)) return say('Mira a un dino que ya nació y esté en casa para darle las ⭐', 3500);
  logroData()[l.id] = 2;
  sfx('logro');
  fx('⭐');
  say(`🏅 ${l.icon} ${l.name}: ¡${state.name} ganó ${l.stars} ⭐!` + gainPoints(l.stars), 4000);
  refreshLogros();
}
function buildLogrosSheet() {
  els.sheetTitle.textContent = 'Logros 🏅';
  const done = logrosCount();
  addText('sheet-note', `Tienes ${done} de ${LOGROS.length} logros. Al recoger uno, las ⭐ van al dino que estás mirando` +
    (careable(state) ? ` (${state.name}).` : '.'));
  for (const l of LOGROS) {
    const st = logroData()[l.id] || 0;
    const prog = l.stat && !st ? ` · ${Math.min(stat(l.stat), l.goal)}/${l.goal}` : '';
    addRow({
      icon: st ? l.icon : '🔒', name: l.name, info: l.info + prog,
      right: st === 2 ? '✔️' : `⭐${l.stars}`,
      disabled: st !== 1,
      reason: st === 1 ? (careable(state) ? '¡Toca para recoger!' : 'Mira a un dino nacido y en casa') : '',
      onClick: () => { claimLogro(l); buildSheet(); render(); save(); },
    });
  }
}
const logrosBtn = document.getElementById('btn-logros');
function refreshLogros() {
  const n = logrosReady();
  logrosBtn.dataset.n = n || '';
  logrosBtn.classList.toggle('has-gift', n > 0);
}
logrosBtn.addEventListener('click', () => openSheet('logros'));

/* ---------- 🎆 Año Nuevo (V2.3) ---------- */
// Del 31/12/2026 al 1/1/2027 (hora del celular). Para probar: ?anonuevo=1 (fiesta)
// o ?anonuevo=medianoche (cuenta regresiva de 10 segundos y show de fuegos artificiales).
const evData = () => (game.events && typeof game.events === 'object' ? game.events : (game.events = {}));
const nyTest = params.get('anonuevo');
const nyMidnight = nyTest === 'medianoche' ? Date.now() + 12 * 1000 : advDate(CONFIG.NY_MIDNIGHT);
function isNewYear() {
  if (nyTest) return true;
  const now = Date.now();
  return now >= advDate(CONFIG.NY_START) && now < advDate(CONFIG.NY_END);
}
const nyBtn = document.getElementById('btn-ny');
const fwBox = document.getElementById('fireworks');
const FW_COLORS = [0, 35, 55, 120, 190, 280, 320];
function firework(big = false) {
  if (document.hidden) return;
  const fw = document.createElement('div');
  fw.className = 'fw' + (big ? ' big' : '');
  if (big) sfx('petardo');
  fw.style.left = (10 + Math.random() * 80).toFixed(0) + '%';
  fw.style.top = (8 + Math.random() * 30).toFixed(0) + '%';
  fw.style.setProperty('--fw-h', pick(FW_COLORS));
  const n = big ? 16 : 12;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.style.setProperty('--a', (360 / n) * i + 'deg');
    fw.appendChild(p);
  }
  fwBox.appendChild(fw);
  setTimeout(() => fw.remove(), 1600);
}
let nyTimer = null, nyShowUntil = 0, nyCount = -1, nyGreeted = false;
function nyShow(seconds) {
  nyShowUntil = Date.now() + seconds * 1000;
  els.screen.classList.add('ny-show');
}
function nyLoop() {
  nyTimer = null;
  if (!isNewYear()) return;
  const showing = Date.now() < nyShowUntil;
  if (!showing) els.screen.classList.remove('ny-show');
  firework(showing);
  if (showing && Math.random() < 0.5) setTimeout(() => firework(true), 150);
  nyTimer = setTimeout(nyLoop, showing ? 380 + Math.random() * 300 : 7000 + Math.random() * 9000);
}
// Cuenta regresiva y show de medianoche (si tienes la app abierta)
function nyTick() {
  if (!isNewYear()) return;
  const left = Math.ceil((nyMidnight - Date.now()) / 1000);
  if (left <= 10 && left >= 1 && left !== nyCount && !document.hidden) {
    nyCount = left;
    say(`🎆 ${left}…`, 1100);
  } else if (left <= 0 && left > -5 && nyCount !== 0) {
    nyCount = 0;
    nyShow(60);
    if (!nyTimer) nyLoop(); else { clearTimeout(nyTimer); nyLoop(); }
    fx('🎆');
    say('🎆 ¡FELIZ 2027! 🎆 ¡Feliz Año Nuevo desde la selva! 🥳', 6000);
    if (!nyTest) evData().nyMidnight = true;
  }
}
function claimNewYear() {
  if (!isNewYear() || evData().ny2027) return;
  if (nyTest) { nyShow(8); if (nyTimer) clearTimeout(nyTimer); nyLoop(); return say('🎆 (Modo prueba: el regalo de verdad se abre el 31 de diciembre)', 4000); }
  evData().ny2027 = true;
  game.coins += CONFIG.NY_COINS;
  sfx('regalo');
  fx('🪙');
  nyShow(8);
  if (nyTimer) clearTimeout(nyTimer);
  nyLoop();
  say(`🎆 ¡Regalo de Año Nuevo! ${CONFIG.NY_COINS} 🪙 para empezar el 2027 con todo 🥳`, 5000);
  checkLogros();
  refreshNewYear();
  render();
  save();
}
function refreshNewYear() {
  const on = isNewYear();
  els.screen.classList.toggle('newyear', on);
  nyBtn.classList.toggle('hidden', !on || !!evData().ny2027);
  nyBtn.classList.toggle('has-gift', on && !evData().ny2027);
  nyBtn.dataset.n = on && !evData().ny2027 ? '1' : '';
  if (on && !nyTimer) nyTimer = setTimeout(nyLoop, 2500);
  if (!on) { els.screen.classList.remove('ny-show'); fwBox.replaceChildren(); }
  // Si abres la app el 1 de enero, un show cortito de bienvenida (una vez)
  if (on && !nyGreeted && !silent && hasHatched()) {
    nyGreeted = true;
    const after = Date.now() >= nyMidnight;
    setTimeout(() => {
      if (after && !evData().nyHello) { evData().nyHello = true; nyShow(12); say('🎆 ¡Feliz Año Nuevo 2027! 🥳 Toca 🎆 arriba: hay un regalo', 5000); }
      else if (!after) say('🎉 ¡Hoy es 31! A medianoche hay fuegos artificiales 🎆 Toca 🎆 arriba: hay un regalo', 5000);
    }, 4500);
  }
}
nyBtn.addEventListener('click', claimNewYear);

/* ---------- 👥 Amigos (V2.3): vitrina de tu manada, visitas y regalos de monedas ----------
   Tu código de amigo (AMIGO-XXXX-XXXX) es distinto de tu código de jugador (DINO-…).
   Con él la familia solo puede MIRAR tu manada y DEJARTE monedas en el buzón 📬.
   La vitrina vive en amigos/<código de amigo> y no tiene ni tu partida ni tu código de jugador.
   Para cambiarla hay que mostrar la "llave" del dueño: una cadena de sha256 hecha con un secreto
   que solo está en tu partida (la nube solo ve cada llave cuando ya no sirve). */
const FRIEND_CHAIN = 500;          // llaves por cadena; al terminarse empieza otra
const FRIEND_MAX = 20;             // amigos en tu lista
const FRIEND_EVERY = 10 * 60;      // actualiza tu vitrina cada 10 minutos si algo cambió
const GIFTS_PER_DAY = 5;           // regalos que puedes hacer por día (y que puedes recibir)
// Monedas por regalo según cuántos llevas hechos: 1–10 → 5 · 11–39 → 10 · 40–99 → 15 · 100+ → 20
const giftAmount = (n = stat('regalos') + 1) => (n >= 100 ? 20 : n >= 40 ? 15 : n >= 11 ? 10 : 5);
const friend = { busy: false, sending: false, mail: [], lastUp: 0, lastSnap: '', error: '', checked: 0 };
const friendList = () => (Array.isArray(game.friends) ? game.friends : (game.friends = []));
const localDay = () => new Date().toDateString();
const utcDay = () => { const d = new Date(); return `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()}`; };
const giftsToday = () => (game.giftDay === localDay() ? game.giftCount | 0 : 0);
const myName = () => (game.amigo && game.amigo.name) || (aliveDinos()[0] || team()[0] || {}).name || 'Un amigo';

function newFriendCode() { return newCloudCode().replace('DINO', 'AMIGO'); }
// Acepta el código escrito como sea: "amigo k7qm 4xpa", "K7QM4XPA"…
function normFriend(text) {
  const t = String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^AMIGO/, '');
  return /^[A-Z0-9]{8}$/.test(t) ? `AMIGO-${t.slice(0, 4)}-${t.slice(4)}` : null;
}
const fsBase = () => `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(CONFIG.CLOUD.projectId)}/databases/(default)/documents`;
const fsKey = () => (CONFIG.CLOUD.apiKey ? '?key=' + encodeURIComponent(CONFIG.CLOUD.apiKey) : '');
const friendDocName = (code) => `projects/${CONFIG.CLOUD.projectId}/databases/(default)/documents/amigos/${code}`;
async function sha256(bytes) { return new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)); }
// Llave k de la cadena e: sha256 aplicado k veces al secreto de esa cadena
async function chainKey(e, k) {
  let x = await sha256(new TextEncoder().encode(game.amigo.seed + ':' + e));
  for (let i = 0; i < k; i++) x = await sha256(x);
  return x;
}
const eqBytes = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
async function friendGet(code) {
  const r = await fetch(`${fsBase()}/amigos/${encodeURIComponent(code)}${fsKey()}`, { cache: 'no-store' });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('La nube respondió ' + r.status);
  const j = await r.json();
  const f = j.fields || {};
  const int = (x) => Number((x && x.integerValue) || 0);
  const gifts = ((f.buzon && f.buzon.arrayValue && f.buzon.arrayValue.values) || []).map((v) => {
    const g = (v.mapValue && v.mapValue.fields) || {};
    return { raw: v, de: String((g.de && g.de.stringValue) || '?').slice(0, 24), m: int(g.m), a: (g.a && g.a.stringValue) || '' };
  });
  let vitrina = null;
  try { vitrina = JSON.parse((f.vitrina && f.vitrina.stringValue) || 'null'); } catch (e) { vitrina = null; }
  return { vitrina, gifts, h: f.h ? b64ToBytes(f.h.bytesValue || '') : null, n: int(f.n), e: int(f.e), dia: (f.dia && f.dia.stringValue) || '', rec: int(f.rec) };
}
async function friendCommit(write) {
  const r = await fetch(`${fsBase()}:commit${fsKey()}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ writes: [write] }) });
  if (!r.ok) { const t = await r.text().catch(() => ''); const e = new Error('La nube respondió ' + r.status); e.status = r.status; e.text = t; throw e; }
  return r.json().catch(() => ({}));
}
// Lo que ven tus amigos: solo cómo se ven tus dinos (nada de tu partida ni de tus códigos)
function vitrinaData() {
  const dinos = aliveDinos().slice(0, CONFIG.MAX_DINOS).map((d) => ({
    n: d.name, sp: d.species, st: d.stage, c: d.color, g: d.gender, t: d.stage === 'adult' ? d.temper : null,
    pa: d.paint || null, gen: d.gen | 0, age: Math.round(d.age), md: d.asleep ? 'sleep' : d.sick ? 'sick' : 'happy',
  }));
  return { v: 1, quien: myName(), dinos, nido: game.nest.length, logros: logrosCount() };
}
// Crea o actualiza tu vitrina. claim = recoge los regalos del buzón. Devuelve los regalos recogidos.
// close = vitrina que se cierra al cambiar de código (queda vacía y con aviso)
async function vitrinaUpdate({ claim = false, force = false, close = false } = {}) {
  if (!cloudOn() || !cloud.code || !hasHatched() || friend.busy || !(crypto && crypto.subtle)) return null;
  if (!game.amigo || !game.amigo.code || !game.amigo.seed) {
    game.amigo = Object.assign(game.amigo || {}, { code: newFriendCode(), seed: bytesToB64(crypto.getRandomValues(new Uint8Array(32))) });
    save();
  }
  const snap = JSON.stringify(close ? { v: 1, quien: myName(), dinos: [], cerrada: true } : vitrinaData());
  const due = force || claim || close || (snap !== friend.lastSnap && Date.now() - friend.lastUp > FRIEND_EVERY * 1000);
  friend.busy = true;
  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      const code = game.amigo.code;
      const doc = await friendGet(code);
      friend.checked = Date.now();
      if (!doc) {
        const fields = {
          vitrina: { stringValue: snap }, h: { bytesValue: bytesToB64(await chainKey(0, FRIEND_CHAIN)) },
          n: { integerValue: '0' }, e: { integerValue: '0' }, buzon: { arrayValue: {} },
          dia: { stringValue: '' }, rec: { integerValue: '0' }, updatedAt: { integerValue: String(Date.now()) },
        };
        if (close) return [];
        try {
          await friendCommit({ update: { name: friendDocName(code), fields }, currentDocument: { exists: false } });
          friend.mail = []; friend.lastSnap = snap; friend.lastUp = Date.now(); friend.error = '';
          return [];
        } catch (e) { if (e.status === 409 || /ALREADY_EXISTS/.test(e.text || '')) continue; throw e; }
      }
      // ¿Es de verdad mi vitrina? (otro aparato mío pudo crearla con el mismo secreto)
      const lock = await chainKey(doc.e, FRIEND_CHAIN - doc.n);
      if (!doc.h || !eqBytes(lock, doc.h)) {
        // Ese código no es mío (casi imposible): pido otro código de amigo
        game.amigo.code = newFriendCode();
        save();
        continue;
      }
      // Otro aparato con esta misma partida ya cambió el código de amigo: no revivo la vitrina vieja
      // (cuando baje la partida nueva de la nube, este aparato pasa solo al código nuevo)
      if (doc.vitrina && doc.vitrina.cerrada && !close) { friend.mail = []; return null; }
      friend.mail = doc.gifts;
      if (!due) return null;
      const key = await chainKey(doc.e, FRIEND_CHAIN - doc.n - 1); // la llave anterior de la cadena
      const last = doc.n + 1 >= FRIEND_CHAIN;
      const fields = {
        vitrina: { stringValue: snap }, updatedAt: { integerValue: String(Date.now()) },
        p: { bytesValue: bytesToB64(key) },
        h: { bytesValue: bytesToB64(last ? await chainKey(doc.e + 1, FRIEND_CHAIN) : key) },
        n: { integerValue: String(last ? 0 : doc.n + 1) }, e: { integerValue: String(last ? doc.e + 1 : doc.e) },
      };
      const seen = claim ? doc.gifts.filter((g) => [5, 10, 15, 20].includes(g.m)) : [];
      const write = { update: { name: friendDocName(code), fields }, updateMask: { fieldPaths: Object.keys(fields) }, currentDocument: { exists: true } };
      // Saca del buzón SOLO los regalos que vimos (si llega otro justo ahora, se queda para la próxima)
      if (seen.length) write.updateTransforms = [{ fieldPath: 'buzon', removeAllFromArray: { values: doc.gifts.map((g) => g.raw) } }];
      try {
        await friendCommit(write);
      } catch (e) {
        if (e.status === 403 || e.status === 400 || e.status === 409) continue; // otro aparato mío actualizó justo antes: reintento
        throw e;
      }
      friend.lastSnap = snap; friend.lastUp = Date.now(); friend.error = '';
      friend.mail = claim ? [] : doc.gifts;
      return seen;
    }
    return null;
  } catch (e) {
    friend.error = navigator.onLine === false ? 'Sin internet' : 'No se pudo conectar (' + e.message + ')';
    return null;
  } finally {
    friend.busy = false;
    refreshFriends();
  }
}
// Si tu código de amigo se filtró: recoge el buzón, cierra la vitrina vieja y crea un código nuevo
async function changeFriendCode() {
  if (!await ask('¿Cambiar tu código de amigo? El código viejo deja de servir: tendrás que darle el nuevo a tu familia (ellos te vuelven a agregar).', { ok: 'Cambiar', no: 'Cancelar' })) return;
  const got = await vitrinaUpdate({ claim: true, close: true });
  if (!got) return say(friend.error ? '⚠️ ' + friend.error : '⚠️ No se pudo cambiar. Prueba otra vez.', 3500);
  const total = got.reduce((a, g) => a + g.m, 0);
  if (total) game.coins += total;
  game.amigo = { name: game.amigo.name };
  friend.mail = []; friend.lastSnap = '';
  save();
  await vitrinaUpdate({ force: true });
  cloudUpload();
  say(`🔄 ¡Listo! Tu nuevo código de amigo es ${game.amigo.code || '…'}` + (total ? ` · Recogiste ${total} 🪙 del buzón` : ''), 5000);
  if (sheetKind === 'friends') buildSheet();
}
async function claimMail() {
  const got = await vitrinaUpdate({ claim: true });
  if (!got) return say(friend.error ? '⚠️ ' + friend.error : '📬 No se pudo abrir el buzón. Prueba otra vez.', 3500);
  if (!got.length) return say('📬 Tu buzón está vacío.', 3000);
  const total = got.reduce((a, g) => a + g.m, 0);
  game.coins += total;
  sfx('regalo');
  const who = [...new Set(got.map((g) => g.de))].join(', ');
  save();
  cloudUpload();
  fx('🪙');
  say(`📬 ¡Recibiste ${total} 🪙 de ${who}! 💝`, 5000);
}
function giftProblem() {
  if (!hasHatched()) return 'Primero tiene que nacer tu dino';
  if (giftsToday() >= GIFTS_PER_DAY) return `Ya hiciste ${GIFTS_PER_DAY} regalos hoy. ¡Mañana más!`;
  if (game.coins < giftAmount()) return `Te faltan ${giftAmount() - game.coins} 🪙`;
  return '';
}
// Deja monedas en el buzón de un amigo. Quien regala paga.
async function sendGift(fr) {
  if (friend.sending) return;
  if (giftProblem()) return say(giftProblem(), 3500);
  friend.sending = true;
  try { await sendGiftNow(fr); } finally { friend.sending = false; }
}
async function sendGiftNow(fr) {
  const m = giftAmount();
  let doc;
  try { doc = await friendGet(fr.code); } catch (e) { return say('⚠️ No se pudo conectar con la nube. Revisa tu internet.', 3500); }
  if (!doc) return say(`No encontramos la manada de ${fr.name}. Revisa su código de amigo.`, 4000);
  if (doc.vitrina && doc.vitrina.cerrada) return say(`${fr.name} cambió su código de amigo. Pídele el nuevo 🔄`, 4000);
  const day = utcDay();
  if (doc.dia === day && doc.rec >= GIFTS_PER_DAY) return say(`${fr.name} ya recibió ${GIFTS_PER_DAY} regalos hoy. ¡Mañana!`, 3500);
  if (doc.gifts.length >= 10) return say(`El buzón de ${fr.name} está lleno 📬. Espera a que recoja sus regalos.`, 4000);
  if (game.coins < m) return;
  const gift = { mapValue: { fields: { de: { stringValue: myName().slice(0, 24) }, m: { integerValue: String(m) }, t: { integerValue: String(Date.now()) } } } };
  if (game.amigo && game.amigo.code) gift.mapValue.fields.a = { stringValue: game.amigo.code };
  const newDay = doc.dia !== day;
  const fields = newDay ? { dia: { stringValue: day }, rec: { integerValue: '1' } } : { dia: { stringValue: day } };
  const tr = [{ fieldPath: 'buzon', appendMissingElements: { values: [gift] } }];
  if (!newDay) tr.push({ fieldPath: 'rec', increment: { integerValue: '1' } });
  try {
    await friendCommit({ update: { name: friendDocName(fr.code), fields }, updateMask: { fieldPaths: Object.keys(fields) }, updateTransforms: tr, currentDocument: { exists: true } });
  } catch (e) {
    return say(e.status === 403 ? `No se pudo: ${fr.name} ya recibió muchos regalos hoy o su buzón está lleno 📬` : '⚠️ No se pudo enviar. Revisa tu internet.', 4000);
  }
  game.coins = Math.max(0, game.coins - m);
  game.giftCount = giftsToday() + 1;
  game.giftDay = localDay();
  bump('regalos');
  checkLogros();
  save();
  cloudUpload();
  fx('🎁');
  sfx('moneda');
  say(`🎁 ¡Le dejaste ${m} 🪙 a ${fr.name} en su buzón! 💝`, 4000);
}
async function addFriend(text) {
  if (/^\s*DINO/i.test(String(text || ''))) throw new Error('Ese es un código de jugador (DINO-…). Pide el código de AMIGO.');
  const code = normFriend(text);
  if (!code) throw new Error('Ese código no es válido. Debe verse así: AMIGO-K7QM-4XPA');
  if (game.amigo && code === game.amigo.code) throw new Error('¡Ese es tu propio código! 😄');
  if (friendList().some((f) => f.code === code)) throw new Error('Ya está en tu lista de amigos.');
  if (friendList().length >= FRIEND_MAX) throw new Error(`Tu lista ya tiene ${FRIEND_MAX} amigos.`);
  let doc;
  try { doc = await friendGet(code); } catch (e) { throw new Error('No se pudo conectar con la nube. Revisa tu internet.'); }
  if (!doc || !doc.vitrina) throw new Error('No hay ninguna manada con ese código.');
  if (doc.vitrina.cerrada) throw new Error('Ese código de amigo ya no se usa: pídele el nuevo.');
  const name = String(doc.vitrina.quien || 'Amigo').slice(0, 24);
  friendList().push({ code, name });
  checkLogros();
  save();
  return name;
}
const shareText = () => `🦖 ¡Visita mi manada en DinoPet! Mi código de amigo es ${game.amigo.code}\n\nÁbrelo en ${location.origin + location.pathname} → 👥 Amigos → Agregar amigo.`;

let visit = null; // { name, code, vitrina } mientras miras una manada
async function visitFriend(fr, own = false) {
  let doc;
  try { doc = await friendGet(fr.code); } catch (e) { return say('⚠️ No se pudo conectar con la nube. Revisa tu internet.', 3500); }
  if (!doc || !doc.vitrina) return say(own ? 'Tu vitrina todavía no está lista. Prueba en un minuto ☁️' : `No encontramos la manada de ${fr.name}.`, 3500);
  if (doc.vitrina.cerrada) return say(`${fr.name} cambió su código de amigo. Pídele el nuevo 🔄`, 4000);
  if (!own && doc.vitrina.quien) { fr.name = String(doc.vitrina.quien).slice(0, 24); save(); }
  visit = { name: own ? 'Tu manada' : fr.name, own, vitrina: doc.vitrina };
  openSheet('visit');
}
// Solo se dibuja lo que se reconoce (especies, colores, etc. del juego): nada de HTML ajeno
function cleanPaint(p) {
  if (!p || typeof p !== 'object') return null;
  const num = (x, lo, hi) => (typeof x === 'number' && isFinite(x) ? Math.max(lo, Math.min(hi, Math.round(x))) : null);
  const out = { h: num(p.h, 0, 360), sat: num(p.sat, 0, 100), sh: num(p.sh, -360, 360) || 0, pattern: PATTERNS[p.pattern] ? p.pattern : 'solid' };
  if (out.h == null || out.sat == null) return null;
  if (p.h2 != null) out.h2 = num(p.h2, 0, 360);
  if (p.sat2 != null) out.sat2 = num(p.sat2, 0, 100);
  return out;
}
function buildVisitSheet() {
  const v = visit && visit.vitrina;
  els.sheetTitle.textContent = visit ? (visit.own ? 'Así te ven tus amigos 👀' : `Manada de ${visit.name}`) : 'Manada';
  if (!v) return;
  const dinos = (Array.isArray(v.dinos) ? v.dinos : []).slice(0, CONFIG.MAX_DINOS);
  addText('sheet-note', `${dinos.length} dino(s)` + (v.nido > 0 ? ` · 🪺 ${v.nido | 0} huevo(s) en el nido` : '') + ` · 🏅 ${v.logros | 0} logro(s)`);
  const grid = document.createElement('div');
  grid.className = 'visit-grid';
  for (const d of dinos) {
    const sp = SPECIES[d.sp] ? d.sp : null;
    const st = STAGES.includes(d.st) ? d.st : 'baby';
    const col = COLORS[d.c] ? d.c : 'green';
    const g = GENDERS[d.g] ? d.g : null;
    const t = st === 'adult' && TEMPERS[d.t] ? d.t : null;
    const md = ['sleep', 'sick', 'happy'].includes(d.md) ? d.md : 'happy';
    const card = document.createElement('div');
    card.className = 'visit-card';
    const art = document.createElement('div');
    art.className = 'visit-art';
    art.appendChild(makePet(st, md, t, sp, col, g, cleanPaint(d.pa)));
    const name = document.createElement('b');
    name.textContent = String(d.n || 'Dino').slice(0, 12) + (g ? ' ' + GENDERS[g].symbol : '') + ((d.gen | 0) ? ` ✨${d.gen | 0}` : '');
    const info = document.createElement('small');
    info.textContent = `${STAGE_LABEL[st]} ${sp ? SPECIES[sp].label : ''}`.trim() + (t ? ' ' + TEMPERS[t].label : '') +
      ` · ${fmtAge(Math.max(0, Number(d.age) || 0))}` + (md === 'sleep' ? ' · 💤' : md === 'sick' ? ' · 🤒' : '');
    card.append(art, name, info);
    grid.appendChild(card);
  }
  els.sheetList.appendChild(grid);
  if (!dinos.length) addText('sheet-note', 'Todavía no hay dinos en esta manada.');
  addRow({ icon: '⬅️', name: 'Volver a Amigos', info: '', right: '', onClick: () => { visit = null; openSheet('friends'); } });
}

function buildFriendsSheet() {
  els.sheetTitle.textContent = 'Amigos 👥';
  if (!cloudOn()) return addText('sheet-note', 'Los amigos necesitan la nube ☁️.');
  if (!cloud.code || !hasHatched()) return addText('sheet-note', '🥚 Cuando nazca tu primer dino tendrás tu código de amigo.');
  if (!game.amigo || !game.amigo.code) {
    addText('sheet-note', '☁️ Preparando tu código de amigo…');
    if (!friend.busy) vitrinaUpdate({ force: true }).then(() => { if (sheetKind === 'friends') buildSheet(); });
    return;
  }
  // Tu código de amigo
  addText('section-title', '🪪 Tu código de amigo');
  const box = document.createElement('div');
  box.className = 'cloud-code friend-code';
  box.innerHTML = '<small>Dáselo a tu familia</small><b></b>';
  box.querySelector('b').textContent = game.amigo.code;
  els.sheetList.appendChild(box);
  addText('sheet-note', '🔒 Con este código solo pueden mirar tu manada y dejarte monedas. NO sirve para abrir, cambiar ni borrar tu partida. Tu código de jugador (DINO-…) no se comparte nunca.');
  addRow({
    icon: '📤', name: 'Compartir mi código', info: 'Por WhatsApp o donde quieras.', right: '',
    onClick: async () => {
      const text = shareText();
      if (navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
      try { await navigator.clipboard.writeText(text); say('📋 ¡Copiado! Pégalo en WhatsApp.', 3500); }
      catch (e) { say(`Tu código de amigo es ${game.amigo.code} 📝`, 6000); }
    },
  });
  addRow({
    icon: '📋', name: 'Copiar mi código', info: game.amigo.code, right: '',
    onClick: async () => {
      try { await navigator.clipboard.writeText(game.amigo.code); say('📋 ¡Código de amigo copiado!', 3000); }
      catch (e) { say(`Tu código de amigo es ${game.amigo.code} 📝`, 6000); }
    },
  });
  addRow({
    icon: '✏️', name: `Tu nombre: ${esc(myName())}`, info: 'Así te ven tus amigos. Toca para cambiarlo.', right: '',
    onClick: async () => {
      const n = await ask('¿Cómo quieres que te vean tus amigos?', { ok: 'Guardar', no: 'Cancelar', input: myName() });
      if (n && n.trim()) { game.amigo.name = n.trim().slice(0, 10); save(); vitrinaUpdate({ force: true }); buildSheet(); }
    },
  });
  addRow({ icon: '👀', name: 'Ver mi vitrina', info: 'Así ven tu manada tus amigos.', right: '', onClick: () => visitFriend({ code: game.amigo.code, name: myName() }, true) });
  addRow({ icon: '🔄', name: 'Cambiar mi código de amigo', info: 'Solo si se lo dieron a alguien que no conoces. El viejo deja de servir.', right: '', disabled: friend.busy, onClick: changeFriendCode });

  // Buzón
  addText('section-title', '📬 Tu buzón');
  const mail = friend.mail.filter((g) => [5, 10, 15, 20].includes(g.m));
  const total = mail.reduce((a, g) => a + g.m, 0);
  addRow({
    icon: '📬', name: mail.length ? `Recoger ${total} 🪙` : 'Buzón vacío',
    info: mail.length ? `De ${esc([...new Set(mail.map((g) => g.de))].join(', '))}` : (friend.busy ? 'Revisando…' : 'Toca para revisar si llegó algo.'),
    right: mail.length ? `🪙${total}` : '🔄',
    disabled: friend.busy,
    onClick: async () => { if (mail.length) await claimMail(); else await vitrinaUpdate(); buildSheet(); render(); },
  });
  if (friend.error) addText('r-reason', '⚠️ ' + friend.error);

  // Lista de amigos
  addText('section-title', '🦖 Tus amigos');
  const left = GIFTS_PER_DAY - giftsToday();
  addText('sheet-note', `🎁 Regalos de hoy: ${giftsToday()}/${GIFTS_PER_DAY}. Tu próximo regalo vale ${giftAmount()} 🪙 (lo pagas tú). Mientras más regalos haces, más valen.`);
  if (!friendList().length) addText('sheet-note', 'Todavía no tienes amigos. Pide su código de amigo y agrégalo abajo.');
  for (const fr of friendList()) {
    const row = document.createElement('div');
    row.className = 'friend-row';
    const nm = document.createElement('span');
    nm.className = 'friend-name';
    nm.textContent = fr.name;
    const bV = document.createElement('button');
    bV.className = 'friend-btn';
    bV.textContent = '👀 Ver';
    bV.onclick = () => visitFriend(fr);
    const bG = document.createElement('button');
    bG.className = 'friend-btn gift';
    bG.textContent = `🎁 ${giftAmount()}🪙`;
    bG.disabled = left <= 0 || game.coins < giftAmount();
    bG.onclick = async () => {
      if (!await ask(`¿Regalarle ${giftAmount()} 🪙 a ${fr.name}? Las monedas salen de tu bolsa.`, { ok: 'Regalar 🎁', no: 'Cancelar' })) return;
      bG.disabled = true;
      await sendGift(fr);
      if (sheetKind === 'friends') buildSheet();
      render();
    };
    const bX = document.createElement('button');
    bX.className = 'friend-btn del';
    bX.textContent = '✕';
    bX.setAttribute('aria-label', 'Quitar amigo');
    bX.onclick = async () => {
      if (!await ask(`¿Quitar a ${fr.name} de tu lista de amigos?`, { ok: 'Quitar', no: 'Cancelar' })) return;
      game.friends = friendList().filter((f) => f !== fr);
      save(); buildSheet();
    };
    row.append(nm, bV, bG, bX);
    els.sheetList.appendChild(row);
  }
  if (giftProblem() && friendList().length) addText('r-reason', giftProblem());

  addText('section-title', '➕ Agregar amigo');
  const input = document.createElement('input');
  input.className = 'code-input';
  input.placeholder = 'AMIGO-XXXX-XXXX';
  input.autocomplete = 'off';
  input.autocapitalize = 'characters';
  els.sheetList.appendChild(input);
  const err = document.createElement('p');
  err.className = 'r-reason code-err';
  addRow({
    icon: '➕', name: 'Agregar', info: 'Pega o escribe el código de amigo que te dieron.', right: '',
    onClick: async () => {
      err.textContent = '';
      if (!input.value.trim() && navigator.clipboard && navigator.clipboard.readText) {
        try { input.value = await navigator.clipboard.readText(); } catch (e) { /* a mano */ }
      }
      try { const name = await addFriend(input.value); say(`🤝 ¡${name} ya es tu amigo!`, 3500); buildSheet(); }
      catch (e) { err.textContent = '⚠️ ' + e.message; }
    },
  });
  els.sheetList.appendChild(err);
}
const friendsBtn = document.getElementById('btn-friends');
function refreshFriends() {
  const n = friend.mail.filter((g) => [5, 10, 15, 20].includes(g.m)).length;
  friendsBtn.dataset.n = n || '';
  friendsBtn.classList.toggle('has-gift', n > 0);
  if (sheetKind === 'friends' && document.getElementById('ask').classList.contains('hidden')) {
    const active = document.activeElement;
    if (!(active && active.classList && active.classList.contains('code-input'))) buildSheet();
  }
}
friendsBtn.addEventListener('click', () => { openSheet('friends'); if (game.amigo && !friend.busy) vitrinaUpdate(); });

// Novedades: la versión más nueva va SIEMPRE primero
const NEWS = {
  '2.3': [
    '👥 ¡Amigos! Toca 👥 arriba: tienes un código de amigo para darle a tu familia. Con él pueden ver tu manada y dejarte monedas, pero NUNCA abrir ni cambiar tu partida.',
    '👀 Visita la manada de tus amigos y mira cómo están sus dinos.',
    '🎁 Regala monedas: hasta 5 regalos al día (los pagas tú). Mientras más regalos haces, más valen: 5, 10, 15 y hasta 20 🪙. Lo que te regalan llega a tu buzón 📬.',
    '🏅 Logros: cumple metas y gana ⭐ para el dino que estás mirando. Toca 🏅 arriba para verlos.',
    '🎆 Año Nuevo: el 31 de diciembre y el 1 de enero hay fiesta en la selva, gorritos, fuegos artificiales a medianoche y un regalo de 27 🪙.',
  ],
  '2.2.1': [
    '🦴 Memoria fósil ahora tiene 5 tableros: cada 5 victorias se abre uno más grande (4, 6, 8, 10 y 12 parejas). Los tableros grandes dan más premio.',
    '🀄 ¡Minijuego nuevo! Mahjong jurásico: junta fichas iguales que estén libres hasta vaciar el tablero. Fácil al empezar, Medio tras 5 victorias y Difícil tras 10.',
    '📶 Arriba del tablero eliges el nivel que quieras de los que ya abriste.',
  ],
  '2.2': [
    '🎮 ¡Minijuegos nuevos en 🦴 Jugar! Aparecen arriba de las actividades.',
    '🦴 Memoria fósil: voltea las piedras y encuentra las parejas de fósiles. Mientras menos jugadas, más premio.',
    '🌋 Salto del volcán: toca la pantalla para saltar rocas y lava. ¡Mientras más lejos llegues, más premio!',
    '🏅 Cada minijuego guarda tu récord. Cada dino puede ganar premios en 6 partidas al día; después se juega por diversión.',
  ],
  '2.1': [
    '🎄 ¡Calendario de Adviento! Toca 🎁 arriba: del 6 al 25 de diciembre hay un regalo cada día. Si te olvidas un día, lo abres después.',
    '💤 Si te quedas mirando a tu dino mientras duerme, ahora recupera energía 6× más rápido: ¡en 15 minutos está al 100%!',
    '🎒 Mochila nueva (botón 🎒 arriba): los regalos se guardan ahí y los usas cuando quieras. Caben 10 objetos.',
    '🥚 El regalo del 25 es un huevo único: el Navidasaurio 🦖🎄. Si abres los 20 días, nace con copos de nieve ❄️.',
    '🕰️ Tu celular guarda una copia de tu partida de los últimos 3 días (en 💾).',
    '🏷️ La versión del juego se ve al final del menú 💾.',
  ],
  '2.0.2': [
    '📰 Este aviso: cada vez que DinoPet se actualice te contamos qué hay de nuevo.',
    '🏷️ La versión del juego ahora se ve al final del menú 💾.',
    '🕰️ Copias automáticas: tu celular guarda tu partida de los últimos 3 días. Si algo sale mal, en 💾 puedes volver a una de ellas.',
  ],
  '2.0.1': [
    '🔒 Puedes jugar en varios aparatos: si jugaste en otro, el juego te pregunta cuál partida usar y nunca pisa la más nueva.',
    '🥚 Tu código de jugador aparece cuando nace tu primer dino.',
    '📥 "Cargar partida" ignora el texto extra que se pega por error.',
  ],
};
const VERSION_SEEN_KEY = 'dinopet-version-vista';
function newsText(v, seen = null) {
  // Si se saltó versiones (por ejemplo de la 2.2 a la 2.3), junta también las novedades intermedias
  const keys = Object.keys(NEWS);
  const from = Math.max(0, keys.indexOf(v));
  const upTo = seen && keys.indexOf(seen) > from ? keys.indexOf(seen) : from + 1;
  const list = keys.slice(from, upTo).flatMap((k) => NEWS[k]);
  return `🦖 ¡DinoPet se actualizó a la V${v}!\n\n` + list.map((t) => '• ' + t).join('\n');
}
function showNews() {
  let seen = null;
  try { seen = localStorage.getItem(VERSION_SEEN_KEY); } catch (e) { return; }
  if (seen === CONFIG.VERSION) return;
  const mark = () => { try { localStorage.setItem(VERSION_SEEN_KEY, CONFIG.VERSION); } catch (e) { /* nada */ } };
  if (!seen && !hasHatched()) return mark(); // jugador nuevo: no hay nada que contar
  // Espera a que no haya otra pregunta en pantalla (por ejemplo, la de la nube)
  if (!document.getElementById('ask').classList.contains('hidden') || cloud.paused || cloud.checking) return setTimeout(showNews, 1500);
  mark();
  ask(newsText(CONFIG.VERSION, seen), { ok: '¡A jugar! 🦕', single: true });
}

function readBackups() {
  try { return JSON.parse(localStorage.getItem(CONFIG.BACKUPS_KEY)) || []; } catch (e) { return []; }
}
// Una copia por día: la primera vez que se abre el juego cada día (o al cambiar de día con la app abierta)
function takeDailyBackup() {
  if (!hasHatched()) return;
  const list = readBackups();
  const today = new Date().toDateString();
  if (list.length && new Date(list[0].at).toDateString() === today) return;
  list.unshift({ at: Date.now(), game: JSON.parse(JSON.stringify(game)), progress });
  try { localStorage.setItem(CONFIG.BACKUPS_KEY, JSON.stringify(list.slice(0, CONFIG.BACKUPS_MAX))); }
  catch (e) { try { localStorage.setItem(CONFIG.BACKUPS_KEY, JSON.stringify(list.slice(0, 1))); } catch (e2) { /* sin espacio */ } }
}
function buildLocalBackups() {
  const list = readBackups();
  if (!list.length) return;
  addText('section-title', '🕰️ Copias automáticas');
  addText('sheet-note', 'Tu celular guarda solo una copia al día de los últimos 3 días. Si algo sale mal, vuelve a una de ellas.');
  list.forEach((b) => {
    const alive = (b.game.dinos || []).filter((d) => !d.dead).length;
    addRow({
      icon: '🕰️', name: 'Volver a ' + fmtWhen(b.at), info: `${alive} dino(s) · ${b.game.coins} 🪙`, right: '',
      onClick: async () => {
        const code = 'DINOPET1:' + bytesToB64(new TextEncoder().encode(JSON.stringify({ v: 1, at: b.at, game: b.game, progress: b.progress })));
        try { await importCode(code, { intro: '🕰️ Copia automática. ' }); } catch (e) { say('⚠️ ' + e.message, 4000); }
      },
    });
  });
}

function buildBackupSheet() {
  els.sheetTitle.textContent = 'Guardar y copiar 💾';
  if (cloudOn()) buildCloudSection();
  addRow({
    icon: '💾', name: 'Guardar ahora', info: 'Se guarda solo cada 5 segundos, pero puedes asegurarte.', right: '',
    onClick: () => {
      save();
      closeSheet();
      fx('💾');
      const hora = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      say(`💾 ¡Guardado a las ${hora}! Puedes cerrar tranquilo: mientras no estés, todo baja 4 veces más lento.`, 4500);
    },
  });

  addText('section-title', '📤 Sacar una copia');
  addText('sheet-note', 'Convierte tu partida en un texto. Mándatelo por WhatsApp (o guárdalo en notas) y podrás recuperarla en este u otro celular.');
  const box = document.createElement('textarea');
  box.className = 'code-box';
  box.readOnly = true;
  box.rows = 3;
  box.value = 'Preparando copia…';
  let message = '';
  exportCode().then((code) => { message = BACKUP_INTRO + '\n\n' + code; box.value = message; });
  box.addEventListener('focus', () => box.select());

  addRow({
    icon: '💬', name: 'Enviar por WhatsApp', info: 'Abre WhatsApp con la copia lista. Mándatela a ti o a quien quieras.', right: '',
    onClick: async () => {
      if (!message) return;
      if (navigator.share) {
        try { await navigator.share({ text: message }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
      }
      const w = window.open('https://wa.me/?text=' + encodeURIComponent(message), '_blank');
      if (!w) say('No se pudo abrir WhatsApp. Usa "Copiar texto" y pégalo tú en el chat 📋', 4500);
    },
  });
  addRow({
    icon: '📋', name: 'Copiar texto', info: 'Lo copia para pegarlo donde quieras.', right: '',
    onClick: async () => {
      if (!message) return;
      try { await navigator.clipboard.writeText(message); say('📋 ¡Copiado! Ahora pégalo en WhatsApp.', 3500); }
      catch (e) { box.focus(); box.select(); say('Mantén presionado el texto de abajo → Copiar 📋', 4500); }
    },
  });
  els.sheetList.appendChild(box);

  buildLocalBackups();

  addText('section-title', '📥 Cargar partida');
  addText('sheet-note', 'Pega aquí el mensaje con la copia (puedes pegar el mensaje entero de WhatsApp) y toca Cargar.');
  const input = document.createElement('textarea');
  input.className = 'code-box';
  input.rows = 3;
  input.placeholder = 'Pega aquí la copia…';
  els.sheetList.appendChild(input);
  const err = document.createElement('p');
  err.className = 'r-reason code-err';
  addRow({
    icon: '📥', name: 'Cargar partida', info: 'Reemplaza la partida de este celular por la copia.', right: '',
    onClick: async () => {
      err.textContent = '';
      if (!input.value.trim() && navigator.clipboard && navigator.clipboard.readText) {
        try { input.value = await navigator.clipboard.readText(); } catch (e) { /* pegar a mano */ }
      }
      try { await importCode(input.value); }
      catch (e) { err.textContent = '⚠️ ' + e.message; }
    },
  });
  els.sheetList.appendChild(err);
  addVersionFooter();
}

function addVersionFooter() {
  addRow({
    icon: '🏷️', name: 'DinoPet V' + CONFIG.VERSION, info: 'Toca para ver las novedades.', right: '',
    onClick: () => ask(newsText(CONFIG.VERSION), { ok: '¡Genial!', single: true }),
  });
}
function buildCloudSection() {
  addText('section-title', '☁️ Guardado en la nube');
  const ago = cloud.lastUp ? new Date(cloud.lastUp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
  addText('sheet-note', cloud.error ? '⚠️ ' + cloud.error
    : ago ? `Se guarda sola en la nube. Última vez: ${ago}.` : 'Se guarda sola en la nube cada 2 minutos y al cerrar.');
  if (!cloud.code) addText('sheet-note', '🥚 Tu código de jugador aparece cuando nazca tu primer dino. Si ya tienes un código, úsalo abajo para recuperar tu partida.');
  if (cloud.code) {
    const box = document.createElement('div');
    box.className = 'cloud-code';
    box.innerHTML = '<small>Tu código de jugador</small><b></b>';
    box.querySelector('b').textContent = cloud.code;
    els.sheetList.appendChild(box);
    addText('sheet-note', 'Guárdalo: con este código recuperas tu partida en cualquier celular. No se lo des a nadie que no quieras que juegue con tus dinos.');
    addRow({
      icon: '📋', name: 'Copiar mi código', info: 'Para guardarlo en notas o mandártelo por WhatsApp.', right: '',
      onClick: async () => {
        try { await navigator.clipboard.writeText(cloud.code); say('📋 ¡Código copiado!', 3000); }
        catch (e) { say(`Tu código es ${cloud.code} — anótalo 📝`, 6000); }
      },
    });
    addRow({
      icon: '☁️', name: cloud.busy ? 'Subiendo…' : 'Subir ahora', info: 'Por si vas a cambiar de celular.', right: '',
      disabled: cloud.busy,
      onClick: async () => { if (await cloudUpload()) say('☁️ ¡Partida guardada en la nube!', 3000); },
    });
  }
  addText('section-title', '🔑 Recuperar con código');
  const input = document.createElement('input');
  input.className = 'code-input';
  input.placeholder = 'DINO-XXXX-XXXX';
  input.autocomplete = 'off';
  input.autocapitalize = 'characters';
  els.sheetList.appendChild(input);
  const err = document.createElement('p');
  err.className = 'r-reason code-err';
  addRow({
    icon: '🔑', name: 'Recuperar partida', info: 'Trae la partida de ese código a este celular (reemplaza la actual).', right: '',
    onClick: async () => {
      err.textContent = '';
      try { await cloudRestore(input.value); } catch (e) { err.textContent = '⚠️ ' + e.message; }
    },
  });
  els.sheetList.appendChild(err);
}

/* ---------- Mercado 🏪 ---------- */
// Cuánto pagan por un adulto
function sellPrice(d) {
  let p = CONFIG.SELL_PRICE[SPECIES[d.species].tier] || 0;
  if (d.paint && d.paint.pattern !== 'solid') p *= CONFIG.SELL_PATTERN_MULT;
  p *= 1 + (d.gen || 0) * CONFIG.SELL_GEN_BONUS;
  if (d.temper === 'grumpy') p *= CONFIG.SELL_GRUMPY_MULT;
  return Math.round(p / 5) * 5;
}
// ¿Se puede vender? '' si sí, o el motivo
function sellProblem(d) {
  if (SPECIES[d.species] && SPECIES[d.species].special) return '🎄 Es único: no se vende';
  if (d.stage !== 'adult' || !d.temper) return 'Solo se venden adultos';
  if (d.away) return 'Está fuera de casa';
  if (d.sick) return 'Está enfermo';
  if (game.dinos.filter((x) => !x.dead).length <= 1) return 'Es tu único dino';
  return '';
}
function sell(d) {
  if (sellProblem(d)) return;
  const price = sellPrice(d);
  const viewing = state;
  game.coins += price;
  bump('ventas');
  game.dinos.splice(game.dinos.indexOf(d), 1);
  const i = game.dinos.indexOf(viewing);
  const next = i >= 0 ? i : Math.max(0, game.dinos.findIndex((x) => !x.dead));
  game.active = next;
  state = game.dinos[next];
  tabsKey = '';
  if (sheetKind) { const k = sheetKind; switchTo(next); openSheet(k); } else switchTo(next);
  fx('🪙');
  sfx('moneda');
  say(`👋 ${d.name} se fue con otra manada. Ganaste ${price} 🪙`, 4000);
}
function buyEgg(species) {
  const price = CONFIG.EGG_PRICE[SPECIES[species].tier];
  if (!isSpeciesUnlocked(species) || game.coins < price) return;
  game.coins -= price;
  game.nest.push(Object.assign(randomEgg('el mercado'), { species, bought: true }));
  fx('🥚');
  sfx('compra');
  say(`🥚 ¡Compraste un huevo de ${SPECIES[species].label}! Está en el nido 🪺`, 3500);
}

/* ---------- Pestañas 🦖 y nido 🪺 ---------- */
// ¿Este dino necesita que lo mires?
function needsYou(d) {
  if (d.dead || d.stage === 'egg') return false;
  if (d.alert || d.sick || !d.setupDone || !d.species) return true;
  return !d.away && (d.hunger < 25 || d.energy < 25 || d.happiness < 25);
}
let tabsKey = '';
function renderTabs() {
  const show = game.dinos.length > 1 || game.nest.length > 0;
  els.tabs.classList.toggle('hidden', !show);
  if (!show) return;
  const chips = game.dinos.map((d, i) => {
    const icon = d.stage === 'egg' ? '🥚' : SPECIES[d.species] ? SPECIES[d.species].icon : '🦖';
    const flag = d.dead ? '🦴' : needsYou(d) ? '❗' : d.away ? '🚶' : d.asleep ? '💤' : '';
    return { i, icon, name: d.stage === 'egg' && !d.setupDone ? 'Huevo' : d.name, flag, on: i === game.active, dead: d.dead };
  });
  // Solo se vuelve a dibujar si algo cambió (así no se pierden los toques)
  const key = JSON.stringify(chips) + game.nest.length;
  if (key === tabsKey) return;
  tabsKey = key;
  els.tabs.innerHTML = '';
  for (const c of chips) {
    const b = document.createElement('button');
    b.className = 'tab' + (c.on ? ' on' : '') + (c.dead ? ' dead' : '');
    b.innerHTML = `<span class="t-ic">${c.icon}</span><span></span>` + (c.flag ? `<span class="t-alert">${c.flag}</span>` : '');
    b.children[1].textContent = c.name;
    b.addEventListener('click', () => { if (c.i !== game.active) switchTo(c.i); });
    els.tabs.appendChild(b);
  }
  {
    const b = document.createElement('button');
    b.className = 'tab nest';
    b.innerHTML = `<span class="t-ic">🪺</span><span>${game.nest.length || '💞'}</span>`;
    b.addEventListener('click', () => openSheet('nest'));
    els.tabs.appendChild(b);
  }
  const on = els.tabs.querySelector('.tab.on');
  if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

/* ---------- Dibujar en pantalla ---------- */
// Clases del dino: etapa, ánimo, sexo, especie, color y temperamento
function petClass(stage, md, temper, sp = state.species, col = state.color, gender = state.gender, paint = null) {
  return `pet stage-${stage} mood-${md}` + (gender ? ` g-${gender}` : '') +
    (sp ? ` sp-${sp}` : '') + ` col-${col || 'green'}` + (temper ? ` temper-${temper}` : '') +
    (paint && paint.pattern !== 'solid' ? ` pat-${paint.pattern}` : '');
}
// Pinta el color mezclado de sus padres (si lo tiene)
function setPaint(el, paint) {
  const vars = paint ? { '--h': paint.h, '--sat': paint.sat + '%', '--sh': paint.sh,
    '--h2': paint.h2 != null ? paint.h2 : paint.h, '--sat2': (paint.sat2 != null ? paint.sat2 : paint.sat) + '%' } : {};
  for (const k of ['--h', '--sat', '--sh', '--h2', '--sat2']) {
    if (k in vars) { if (el.style.getPropertyValue(k) !== String(vars[k])) el.style.setProperty(k, vars[k]); }
    else el.style.removeProperty(k);
  }
}
/* ---------- 🧬 Piel única de cada dino (V3.0): ruido procedural ----------
   Cada dino tiene manchas, pecas o escamas irrepetibles, como una huella digital.
   Salen de su id con "ruido" (números al azar suaves), así que siempre se ve igual
   en todos los aparatos. Se dibuja UNA vez (una imagen chiquita de 36×36) y se guarda. */
const SKIN_SIZE = 36;
const skinCache = new Map();
// Generador al azar con semilla (mismo id → mismos números)
function seeded(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => {
    h += 0x6D2B79F5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Ruido suave: una grilla de valores al azar, mezclados con curvas, en varias capas (fbm)
function makeNoise(rnd, cells) {
  const g = Array.from({ length: (cells + 1) * (cells + 1) }, rnd);
  const at = (x, y) => g[(y % (cells + 1)) * (cells + 1) + (x % (cells + 1))];
  const fade = (t) => t * t * (3 - 2 * t);
  return (x, y) => { // x, y de 0 a 1
    const fx = x * cells, fy = y * cells;
    const x0 = Math.floor(fx), y0 = Math.floor(fy);
    const tx = fade(fx - x0), ty = fade(fy - y0);
    const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * tx;
    const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * tx;
    return a + (b - a) * ty;
  };
}
function fbm(rnd, base) {
  const layers = [makeNoise(rnd, base), makeNoise(rnd, base * 2), makeNoise(rnd, base * 4)];
  return (x, y) => (layers[0](x, y) * 0.55 + layers[1](x, y) * 0.3 + layers[2](x, y) * 0.15);
}
// Estilo de piel: dálmata y tigre (crías mezcladas) usan el color del otro padre
const SKIN_KINDS = ['manchas', 'pecas', 'escamas', 'nubes'];
function skinKind(d) {
  const pat = d.paint && d.paint.pattern;
  if (pat === 'dalmatian') return 'dalmata';
  if (pat === 'tiger') return 'tigre';
  if (pat === 'snow') return null; // los copos del Navidasaurio se quedan como están
  return SKIN_KINDS[Math.floor(seeded('tipo' + d.id)() * SKIN_KINDS.length)];
}
// Máscara en blanco y negro: blanco = mancha (el color lo pone la hoja de estilos)
function skinUrl(d) {
  const kind = d && d.id ? skinKind(d) : null;
  if (!kind) return '';
  const key = d.id + '|' + kind;
  if (skinCache.has(key)) return skinCache.get(key);
  let url = '';
  try {
    const rnd = seeded(d.id);
    const N = SKIN_SIZE;
    const cv = document.createElement('canvas');
    cv.width = cv.height = N;
    const ctx = cv.getContext('2d');
    const img = ctx.createImageData(N, N);
    const big = fbm(rnd, 3), small = fbm(rnd, 7), dots = makeNoise(rnd, 12);
    const angle = rnd() * 0.8 - 0.4, freq = 4 + rnd() * 3;
    // Cuánto del cuerpo cubren las manchas (así nunca sale un dino casi liso ni uno todo pintado)
    const cover = { manchas: 0.24 + rnd() * 0.08, dalmata: 0.3, nubes: 0.3, pecas: 0.13 + rnd() * 0.05 }[kind];
    const val = (u, v) => (kind === 'pecas' ? dots(u, v) : kind === 'nubes' ? big(u, v) * 0.6 + small(u, v) * 0.4 : big(u, v));
    const vals = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) vals[y * N + x] = val(x / N, y / N);
    const cut = cover ? Array.from(vals).sort((p, q) => q - p)[Math.floor(vals.length * cover)] : 0;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const u = x / N, v = y / N;
        let on;
        if (kind === 'escamas') { // escamitas en filas; algunas más marcadas que otras
          const cx = (x + (Math.floor(y / 4) % 2) * 2) % 4, cy = y % 4;
          on = cx > 0 && cy > 0 && cx < 3 && small(u, v) > 0.42;
        } else if (kind === 'tigre') { // rayas onduladas
          on = Math.sin((u * Math.cos(angle) + v * Math.sin(angle)) * freq * Math.PI * 2 + big(u, v) * 6) > 0.35;
        } else on = vals[y * N + x] > cut;
        const i = (y * N + x) * 4;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
        img.data[i + 3] = on ? 255 : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    url = cv.toDataURL('image/png');
  } catch (e) { url = ''; } // sin canvas: se queda con las manchas de siempre
  skinCache.set(key, url);
  return url;
}
// Pone (o quita) la piel única en un dibujo. Solo toca el dibujo si cambió.
function setSkin(el, d) {
  const url = skinUrl(d);
  const kind = url ? skinKind(d) : '';
  const key = url ? d.id + '|' + kind : '';
  // render() cambia las clases del dibujo cada medio segundo: las clases se ponen siempre
  el.classList.toggle('has-skin', !!url);
  el.classList.toggle('skin-p2', kind === 'dalmata' || kind === 'tigre');
  if (el.dataset.skin === key) return;
  el.dataset.skin = key;
  if (url) el.style.setProperty('--skin', `url("${url}")`);
  else el.style.removeProperty('--skin');
}

// Copia del dibujo (para menús y pantallas). d = el dino (para su piel única), si lo hay
function makePet(stage, md, temper, sp, col, gender, paint = null, d = null) {
  const copy = els.pet.cloneNode(true);
  copy.removeAttribute('id');
  copy.className = petClass(stage, md, temper, sp, col, gender, paint);
  setPaint(copy, paint);
  delete copy.dataset.skin;
  setSkin(copy, d);
  return copy;
}

function mood() {
  const s = state;
  if (s.dead) return 'dead';
  if (s.asleep) return 'sleep';
  if (s.sick) return 'sick';
  if (s.hunger < 35 || s.energy < 35 || s.happiness < 35) return 'sad';
  if (s.happiness >= 65) return 'happy';
  return 'neutral';
}

function statusText() {
  const s = state;
  if (s.away) return '🚶 Fuera de casa';
  switch (mood()) {
    case 'dead': return '';
    case 'sleep': return '💤 Durmiendo';
    case 'sick': return '🤒 Enfermo';
    case 'sad':
      if (s.hunger < 35) return '😟 Tiene hambre';
      if (s.energy < 35) return '🥱 Tiene sueño';
      return '😒 Está aburrido';
    case 'happy': return '😊 Feliz';
    default: return '🙂 Tranquilo';
  }
}

function fmtAge(sec) {
  sec = Math.floor(sec);
  const d = Math.floor(sec / DAY);
  const h = Math.floor((sec % DAY) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function fmtClock(sec) {
  sec = Math.max(0, Math.ceil(sec));
  const h = Math.floor(sec / 3600);
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
}

function render() {
  renderTabs();
  const s = state;
  const isEgg = s.stage === 'egg';
  const leaving = s.away && Date.now() < leavingUntil;
  const outside = s.away && !leaving;

  els.screen.classList.toggle('night', s.asleep);
  els.egg.classList.toggle('hidden', !isEgg);
  els.hint.classList.toggle('hidden', !isEgg);
  els.petWrap.classList.toggle('hidden', isEgg || !!outside);

  if (isEgg) {
    const progress = Math.max(s.eggTaps / CONFIG.HATCH_TAPS, s.eggTime / CONFIG.HATCH_SECONDS);
    const level = Math.min(3, Math.floor(progress * 4));
    els.egg.classList.remove('crack-0', 'crack-1', 'crack-2', 'crack-3');
    els.egg.classList.add('crack-' + level);
  } else {
    els.pet.className = petClass(s.stage, mood(), s.stage === 'adult' ? s.temper : null, undefined, undefined, undefined, s.paint);
    setPaint(els.pet, s.paint);
    setSkin(els.pet, s);
  }

  // Panel de "fuera de casa"
  els.away.classList.toggle('hidden', !outside);
  if (outside) {
    const a = ACT_BY_ID[s.away.id];
    els.awayIcon.textContent = a ? a.awayIcon : '🚶';
    els.awayPlace.textContent = `${s.name} está ${a ? a.place : 'fuera'}`;
    els.awayTime.textContent = fmtClock(s.away.remaining / SPEED);
    els.awayFill.style.width = (1 - s.away.remaining / s.away.total) * 100 + '%';
  }

  for (const k of STATS) {
    const v = isEgg ? 0 : s[k];
    els.bars[k].style.width = v + '%';
    els.bars[k].classList.toggle('low', !isEgg && v < 25);
  }

  const g = GENDERS[s.gender];
  els.name.textContent = isEgg ? 'Huevo' : (g && s.setupDone ? `${s.name} ${g.symbol}` : s.name) + (s.gen ? ` ✨${s.gen}` : '');
  els.coins.textContent = game.coins;
  els.points.textContent = starsLeft(s);
  els.stage.textContent = isEgg ? STAGE_LABEL.egg
    : s.stage === 'adult' && s.temper ? fullName()
    : (SPECIES[s.species] ? `${STAGE_LABEL[s.stage]} ${SPECIES[s.species].label}` : STAGE_LABEL[s.stage]) + (s.setupDone ? ' 🔮' : '');

  // Pantalla de evolución
  const showEvolve = s.temper && !s.evolvedSeen && !s.dead && !s.away;
  els.evolve.classList.toggle('hidden', !showEvolve);
  if (showEvolve) {
    const t = TEMPERS[s.temper];
    const key = s.id + s.species + s.temper + s.color;
    if (els.evolveIcon.dataset.key !== key) {   // dibujo real de su nueva forma
      sfx('evoluciona'); // corre una sola vez por dino (no en cada render)
      els.evolveIcon.replaceChildren(makePet('adult', 'happy', s.temper, s.species, s.color, s.gender, s.paint, s));
      els.evolveIcon.dataset.key = key;
    }
    els.evolveTitle.textContent = `¡${s.name} evolucionó en ${fullName()}!`;
    els.evolveWhy.textContent = `Porque ${t.why}.`;
    els.evolvePerk.textContent = `Ventaja: ${t.perk}`;
  }
  els.age.textContent = 'Edad ' + fmtAge(s.age);
  els.status.textContent = isEgg ? '' : statusText();

  els.sleep.querySelector('.ic').textContent = s.asleep ? '☀️' : '🌙';
  els.sleep.querySelector('.lb').textContent = s.asleep ? 'Despertar' : 'Dormir';

  const off = isEgg || s.dead || !s.setupDone || !s.species || !!s.away;
  for (const b of [els.feed, els.sleep, els.play, els.cure]) b.disabled = off;
  if (off && sheetKind && !FREE_SHEETS.includes(sheetKind)) closeSheet();

  // Pantalla de nacimiento
  const needSetup = !isEgg && !s.dead && (!s.setupDone || !s.species || !s.color);
  if (needSetup && els.setup.classList.contains('hidden')) openSetup();
  if (!needSetup) els.setup.classList.add('hidden');

  els.overlay.classList.toggle('hidden', !s.dead);
  if (s.dead) {
    const over = isGameOver();
    els.overlayTitle.textContent = `${s.name} se convirtió en fósil… 🦴`;
    els.overlayText.textContent = `Vivió ${fmtAge(s.age)} 💜` + (over
      ? '. GAME OVER: no te quedan dinos ni huevos, así que pierdes tus monedas y desbloqueos. ¡A empezar de cero!'
      : '. Tu equipo sigue: las monedas y los desbloqueos se quedan.');
    els.restart.textContent = over ? 'Nuevo huevo 🥚' : 'Despedirse 🦴';
  }
}

/* ---------- Pantalla de nacimiento: nombre, especie, color y sexo ---------- */
let chosen = { gender: null, species: null, color: null };

// Arma las tarjetas de especies (con su dibujo) y los colores
function buildSetupPickers() {
  els.speciesPick.innerHTML = '';
  for (const [key, sp] of Object.entries(SPECIES)) {
    if (sp.special) continue;
    const b = document.createElement('button');
    b.className = 'species';
    b.dataset.s = key;
    const art = document.createElement('div');
    art.className = 'species-art';
    art.appendChild(makePet('child', 'happy', null, key, chosen.color, chosen.gender));
    const label = document.createElement('b');
    label.textContent = sp.label;
    b.append(art, label);
    const locked = !isSpeciesUnlocked(key);
    if (locked) {
      b.classList.add('locked');
      label.textContent = '🔒 ' + sp.label;
    }
    b.addEventListener('click', () => {
      if (locked) { els.speciesTrait.textContent = `🔒 ${sp.label}: ${sp.lockText}. ${speciesTrait(sp)}`; return; }
      chosen.species = key;
      refreshSetup();
    });
    els.speciesPick.appendChild(b);
  }
  els.colorPick.innerHTML = '';
  for (const [key, c] of Object.entries(COLORS)) {
    const b = document.createElement('button');
    b.className = 'swatch';
    b.dataset.c = key;
    b.title = c.label;
    b.style.background = c.swatch;
    b.innerHTML = `<span>${c.label}</span>`;
    b.addEventListener('click', () => { chosen.color = key; refreshSetup(); });
    els.colorPick.appendChild(b);
  }
}

function refreshSetup() {
  els.speciesPick.querySelectorAll('.species').forEach((b) => {
    b.classList.toggle('selected', b.dataset.s === chosen.species);
    b.querySelector('.pet').className = petClass('child', 'happy', null, b.dataset.s, chosen.color, chosen.gender);
  });
  els.colorPick.querySelectorAll('.swatch').forEach((b) => b.classList.toggle('selected', b.dataset.c === chosen.color));
  els.genderBtns.forEach((b) => b.classList.toggle('selected', b.dataset.g === chosen.gender));
  const sp = SPECIES[chosen.species];
  els.speciesTrait.textContent = sp ? `${sp.icon} ${sp.label}: ${speciesTrait(sp)}` : 'Cada especie sobresale en una barra 💪 y es débil en otra 😓.';
  els.setupOk.disabled = !(chosen.gender && chosen.species && chosen.color);
}

function openSetup() {
  chosen = { gender: state.gender, species: state.species, color: state.color };
  const preset = state.preset && state.species && state.color && state.gender;
  els.setupChoices.classList.toggle('hidden', !!preset);
  els.setupReveal.classList.toggle('hidden', !preset);
  if (preset) {
    const sp = SPECIES[state.species];
    els.revealArt.replaceChildren(makePet('baby', 'happy', null, state.species, state.color, state.gender, state.paint, state));
    const family = state.parents ? ` Cría de ${state.parents.join(' y ')}, generación ${state.gen}: +${Math.round(genBonus(state) * 100)}% resistente ✨.` : '';
    els.revealText.textContent = `${sp.icon} ${sp.label} ${GENDERS[state.gender].symbol}, color ${colorText(state)}.${family} ${speciesTrait(sp)}`;
  }
  els.setupTitle.textContent = preset ? '¡Nació el huevo del nido! 🪺'
    : state.setupDone ? `¡Elige cómo es ${state.name}! 🦖` : '¡Nació tu dinosaurio! 🦖';
  els.setupName.value = state.name && !['Pixi', 'Rex'].includes(state.name) ? state.name : pick(NAMES);
  buildSetupPickers();
  refreshSetup();
  els.setup.classList.remove('hidden');
}

els.genderBtns.forEach((b) => b.addEventListener('click', () => { chosen.gender = b.dataset.g; refreshSetup(); }));
els.setupDice.addEventListener('click', () => { els.setupName.value = pick(NAMES); });
els.setupOk.addEventListener('click', () => {
  if (!(chosen.gender && chosen.species && chosen.color)) return;
  state.name = els.setupName.value.trim().slice(0, 10) || 'Rex';
  state.gender = chosen.gender;
  state.species = chosen.species;
  state.color = chosen.color;
  state.setupDone = true;
  els.setup.classList.add('hidden');
  fx('🎉');
  say(`¡Hola! Soy ${state.name}, ${SPECIES[state.species].label} ${GENDERS[state.gender].symbol} ¡Cuídame!`, 3500);
  render();
  save();
});

/* ---------- Eventos ---------- */
els.egg.addEventListener('click', () => {
  if (state.stage !== 'egg') return;
  state.eggTaps++;
  sfx('crack');
  els.egg.classList.remove('tap');
  void els.egg.offsetWidth;
  els.egg.classList.add('tap');
  if (state.eggTaps >= CONFIG.HATCH_TAPS) hatch();
  render();
  save();
});
els.egg.addEventListener('animationend', () => els.egg.classList.remove('tap'));

els.feed.addEventListener('click', () => {
  if (!canInteract()) return;
  if (state.asleep) return say('Zzz… está dormido 😴');
  openSheet('food');
});
els.play.addEventListener('click', () => {
  if (!canInteract()) return;
  if (state.asleep) return say('Shh… está durmiendo 🤫');
  openSheet('play');
});
els.cure.addEventListener('click', () => { if (canInteract()) openSheet('meds'); });
els.sleep.addEventListener('click', () => {
  if (!canInteract()) return;
  toggleSleep();
  render();
  save();
});

els.sheetClose.addEventListener('click', closeSheet);

// Botón de guardar 💾
els.market.addEventListener('click', () => openSheet('market'));
els.saveBtn.addEventListener('click', () => openSheet('backup'));

els.stage.addEventListener('click', () => {
  const t = tendencyText();
  if (t) say(t, 5000);
});
els.evolveOk.addEventListener('click', () => {
  state.evolvedSeen = true;
  render();
  save();
});

// Diálogo propio (confirm/prompt no funcionan dentro de una página de Claude)
function ask(text, { ok = 'Sí', no = 'No', input = null, single = false } = {}) {
  const box = document.getElementById('ask');
  const inp = document.getElementById('ask-input');
  const bOk = document.getElementById('ask-ok');
  const bNo = document.getElementById('ask-no');
  document.getElementById('ask-text').textContent = text;
  bOk.textContent = ok; bNo.textContent = no;
  bNo.classList.toggle('hidden', single);
  inp.classList.toggle('hidden', input == null);
  if (input != null) inp.value = input;
  box.classList.remove('hidden');
  if (input != null) setTimeout(() => { inp.focus(); inp.select(); }, 50);
  return new Promise((resolve) => {
    const done = (yes) => {
      box.classList.add('hidden');
      bOk.onclick = bNo.onclick = inp.onkeydown = null;
      resolve(input != null ? (yes ? inp.value : null) : yes);
    };
    bOk.onclick = () => done(true);
    bNo.onclick = () => done(false);
    inp.onkeydown = (e) => { if (e.key === 'Enter') done(true); };
  });
}
els.sheet.addEventListener('click', (e) => { if (e.target === els.sheet) closeSheet(); });

els.callback.addEventListener('click', async () => {
  if (!state.away) return;
  const d = state;
  if (await ask('¿Llamarlo de vuelta? Volverá sin monedas.') && d === state && state.away) {
    finishAway(false);
    render();
    save();
  }
});

els.name.addEventListener('click', async () => {
  if (state.dead || !state.setupDone) return;
  const d = state;
  const n = await ask('¿Cómo se llama tu dinosaurio?', { ok: 'Guardar', no: 'Cancelar', input: d.name });
  if (n && n.trim()) {
    d.name = n.trim().slice(0, 10);
    render();
    save();
  }
});

function restart() {
  // Empezar de cero: dino nuevo, monedas iniciales, nido vacío y sin desbloqueos
  // Tu código de amigo, tus amigos y tus logros se quedan (no son parte de la manada)
  const keep = { amigo: game.amigo, friends: game.friends, giftDay: game.giftDay, giftCount: game.giftCount, stats: game.stats, logros: game.logros, events: game.events };
  game = Object.assign(newGame(), keep);
  state = game.dinos[0];
  progress = newProgress();
  saveProgress();
  closeSheet();
  els.setup.classList.add('hidden');
  save();
  render();
}
els.reset.addEventListener('click', async () => {
  if (await ask('¿Empezar de cero? Perderás a TODOS tus dinos, el nido, tus monedas y los desbloqueos.', { ok: 'Borrar todo', no: 'Cancelar' })) restart();
});
// Despedirse de un fósil: sale del equipo y pasas a otro dino (o al nido)
function farewell() {
  if (isGameOver()) return restart();
  game.dinos.splice(game.active, 1);
  if (!game.dinos.length) {           // solo quedan huevos en el nido: abre el primero
    game.dinos.push(dinoFromEgg(game.nest.shift()));
  }
  const alive = game.dinos.findIndex((d) => !d.dead);
  switchTo(alive >= 0 ? alive : 0);
}
els.restart.addEventListener('click', farewell);

/* ---------- 🎄 Navidad ---------- */
// Para probarla antes de tiempo: abrir el juego con ?navidad=1 al final del link
function isXmas() {
  if (params.get('navidad') === '1') return true;
  const now = Date.now();
  return now >= new Date(CONFIG.XMAS_START).getTime() && now < new Date(CONFIG.XMAS_END).getTime();
}
const santaEl = document.getElementById('santa');
let santaTimer = null;
let xmasGreeted = false;
function flySanta() {
  santaTimer = null;
  if (!isXmas()) return;
  if (!document.hidden) {
    const w = els.screen.clientWidth;
    santaEl.style.setProperty('--santa-w', (w + 140) + 'px');
    santaEl.style.setProperty('--santa-top', (6 + Math.random() * 22).toFixed(0) + '%');
    santaEl.style.setProperty('--santa-time', (7 + Math.random() * 5).toFixed(1) + 's');
    santaEl.classList.remove('flying');
    void santaEl.offsetWidth; // reinicia la animación
    santaEl.classList.add('flying');
  }
  const [a, b] = CONFIG.SANTA_EVERY;
  santaTimer = setTimeout(flySanta, (a + Math.random() * (b - a)) * 1000);
}
santaEl.addEventListener('animationend', (e) => { if (e.target === santaEl) santaEl.classList.remove('flying'); });
santaEl.addEventListener('click', (e) => {
  e.stopPropagation();
  say(pick(['¡Jo, jo, jo! 🎅 ¡Feliz Navidad!', '🎅 ¡Jo, jo, jo! ¿Te portaste bien este año?', '🦌 ¡Rodolfo, más rápido! 🛷']), 3000);
});
function checkXmas() {
  const on = isXmas();
  els.screen.classList.toggle('xmas', on);
  if (on && !santaTimer) santaTimer = setTimeout(flySanta, (3 + Math.random() * 5) * 1000);
  if (on && !xmasGreeted && !silent) { xmasGreeted = true; setTimeout(() => say('🎄 ¡Feliz Navidad desde la selva! Mira el cielo… 🎅', 4000), 1200); }
  if (!on) santaEl.classList.remove('flying');
}
checkXmas();
setInterval(checkXmas, 60 * 1000);

/* ---------- Bucle principal ---------- */
let lastTick = Date.now();
let zzzCounter = 0;

function loop() {
  const now = Date.now();
  const real = (now - lastTick) / 1000;
  lastTick = now;

  // Si la pestaña estuvo en segundo plano mucho rato, se trata como "ausencia"
  if (real > 10) simulateAway(real);
  else if (document.hidden) {
    // Pestaña abierta pero sin mirarla: cuenta como "fuera" (desgaste lento, sin mensajes)
    silent = true;
    advance(real * SPEED, 10);
    silent = false;
  } else {
    offlineFor = 0; // volviste a mirar: se acaba la ausencia
    advance(real * SPEED);
  }

  if (state.asleep && !state.dead && ++zzzCounter % 4 === 0) fx('💤');
  render();
}

// Al abrir: calcular lo que pasó mientras estabas fuera
if (!state) farewell();  // partida sin dinos pero con huevos en el nido
const awaySeconds = (Date.now() - game.lastSaved) / 1000;
if (awaySeconds > 10) simulateAway(awaySeconds);

render();
save();
setInterval(loop, 500);
setInterval(save, 5000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { save(); cloudUpload({ keepalive: true }); }
  else cloudSync(); // al volver: ¿jugaste en otro aparato mientras tanto?
});
window.addEventListener('focus', () => cloudSync());
setInterval(() => { if (!cloud.code) cloudCreate(); }, 5000); // activa la nube cuando nace el primer dino
setInterval(() => { if (!document.hidden) cloudUpload(); }, CONFIG.CLOUD_EVERY * 1000);
setTimeout(cloudStart, 1500);
setTimeout(showNews, 3500);
refreshAdvent();
refreshInv();
setInterval(refreshAdvent, 60 * 1000);
// V2.3: logros, Año Nuevo y amigos
checkLogros();
setInterval(checkLogros, 5000);
refreshNewYear();
setInterval(refreshNewYear, 60 * 1000);
setInterval(nyTick, 500);
setTimeout(() => vitrinaUpdate(), 6000);               // después de revisar la nube
setInterval(() => { if (!document.hidden) vitrinaUpdate(); }, 3 * 60 * 1000); // revisa el buzón y actualiza tu vitrina
takeDailyBackup();
setInterval(takeDailyBackup, 30 * 60 * 1000); // por si la app queda abierta de un día para otro
// Pide al celular que no borre la partida para liberar espacio
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
window.addEventListener('pagehide', save);

// Service worker = permite instalarla como app y abrirla sin internet
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

/* ---------- 🔊 Botón de sonido ---------- */
const soundBtn = document.getElementById('btn-sound');
function paintSound() {
  const on = typeof sfxIsOn === 'function' && sfxIsOn();
  soundBtn.textContent = on ? '🔊' : '🔇';
  soundBtn.title = on ? 'Sonido: encendido' : 'Sonido: apagado';
  soundBtn.setAttribute('aria-label', soundBtn.title);
}
soundBtn.addEventListener('click', () => {
  if (typeof sfxSetOn !== 'function') return say('Este celular no puede reproducir sonidos 🔇');
  const on = sfxSetOn(!sfxIsOn());
  paintSound();
  if (on) { sfx('moneda'); say('🔊 ¡Sonidos encendidos!'); } else say('🔇 Silencio en la selva… shh');
});
paintSound();
