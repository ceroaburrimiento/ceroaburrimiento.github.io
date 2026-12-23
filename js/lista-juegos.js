/* =========================================================
   LISTA DE JUEGOS
   Para añadir un juego nuevo:
   1. Crea una carpeta en /juegos/nombre-del-juego/ con su index.html
   2. Añade aquí un bloque nuevo { ... } copiando uno de los de abajo.
   El menú se construye solo a partir de esta lista.

   - categoria: una de las de CATEGORIAS (sirve para el filtro)
   - icono: un dibujo SVG de 64x64 hecho con líneas (stroke)
   - record: función que devuelve el texto del récord, o null si no hay
   - nuevo: true para poner la etiqueta «Nuevo» (quítala pasado un tiempo)
   ========================================================= */

// Categorías del filtro del menú (en este orden)
const CATEGORIAS = {
  arcade: "Arcade",
  pensar: "Pensar",
  mesa: "Cartas y mesa",
  casino: "Casino",
  futbol: "Fútbol",
};

// Lee un récord numérico guardado en el navegador (0 si no hay)
function leerRecord(clave) {
  return Number(localStorage.getItem(clave)) || 0;
}

// Tests: cuántos resultados distintos te han salido ya («3/6»)
function leerVistos(clave, total) {
  const v = (localStorage.getItem(clave) || "").split(",").filter(Boolean).length;
  return v ? v + "/" + total : null;
}

const JUEGOS = [
  {
    nombre: "Chispa Karts",
    descripcion: "Carreras en 3D con derrapes y objetos: 10 pilotos, 4 circuitos y copas.",
    categoria: "arcade",
    color: "var(--rosa)",
    enlace: "juegos/karts/index.html",
    disponible: true,
    nuevo: true,
    icono: '<svg viewBox="0 0 64 64"><path d="M8 40h10l6-14h14l5 9 13 3v7H8z"/><circle cx="18" cy="46" r="7"/><circle cx="47" cy="46" r="7"/><path d="M31 6l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8zM4 32h9M3 25h8"/></svg>',
    record: function () {
      const r = leerRecord("karts-victorias");
      return r ? r + (r === 1 ? " victoria" : " victorias") : null;
    },
  },
  {
    nombre: "Chispa contra el Aburrimiento",
    descripcion: "Pruebas locas de 5 segundos. Despierta al Aburrimiento y devuelve el color.",
    categoria: "arcade",
    color: "var(--ambar)",
    enlace: "juegos/chispa/index.html",
    disponible: true,
    nuevo: true,
    icono: '<svg viewBox="0 0 64 64"><path d="M32 4l7 14 15-4-5 15 11 9-14 5 1 15-15-8-15 8 1-15-14-5 11-9-5-15 15 4z"/><circle cx="26" cy="31" r="2.5"/><circle cx="38" cy="31" r="2.5"/><path d="M25 39c4 5 10 5 14 0"/></svg>',
    record: function () {
      const r = leerRecord("chispa-record");
      return r ? r + " puntos" : null;
    },
  },
  {
    nombre: "Tres en raya",
    descripcion: "Gana a la máquina… si puedes. En Imposible, aguanta.",
    categoria: "pensar",
    color: "var(--rosa)",
    enlace: "juegos/tres-en-raya/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><path d="M23 7v50M41 7v50M7 23h50M7 41h50" opacity=".4"/>' +
      '<path d="M10 10l8 8M18 10l-8 8"/><circle cx="32" cy="32" r="5"/><path d="M46 46l8 8M54 46l-8 8"/></svg>',
    record: function () {
      const r = leerRecord("tres-en-raya-record-imposible");
      return r ? r + (r === 1 ? " empate" : " empates") + " seguidos en Imposible" : null;
    },
  },
  {
    nombre: "Memoria",
    descripcion: "Encuentra las parejas antes de que se acabe el tiempo.",
    categoria: "pensar",
    color: "var(--cian)",
    enlace: "juegos/memoria/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><rect x="8" y="15" width="26" height="36" rx="5" transform="rotate(-12 21 33)" opacity=".45"/>' +
      '<rect x="28" y="11" width="26" height="36" rx="5" transform="rotate(8 41 29)"/>' +
      '<path d="M41 20l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>',
    record: function () {
      const r = leerRecord("memoria-record-8");
      return r ? r + " movimientos (Normal)" : null;
    },
  },
  {
    nombre: "Snake",
    descripcion: "Come, crece y acelera. ¿Hasta dónde llegas?",
    categoria: "arcade",
    color: "var(--verde)",
    enlace: "juegos/snake/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><path d="M8 48h14a8 8 0 0 0 0-16h-4a8 8 0 0 1 0-16h22" stroke-width="7"/>' +
      '<circle cx="48" cy="16" r="5" stroke-width="3"/><path d="M48 11c0-3 2-5 4-5"/></svg>',
    record: function () {
      const r = leerRecord("snake-record");
      return r ? r + " puntos" : null;
    },
  },
  {
    nombre: "Esquiva",
    descripcion: "Pilota la nave entre una lluvia de meteoros. Una sola vida.",
    categoria: "arcade",
    color: "var(--morado)",
    enlace: "juegos/esquiva/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><path d="M32 36l10 18-10-5-10 5z"/>' +
      '<circle cx="16" cy="14" r="6"/><circle cx="46" cy="20" r="4"/>' +
      '<path d="M16 2v4M46 10v3" opacity=".5"/></svg>',
    record: function () {
      const r = leerRecord("esquiva-record");
      return r ? r + " puntos" : null;
    },
  },
  {
    nombre: "Reflejos",
    descripcion: "Toca en cuanto se ponga verde. ¿Eres tortuga o rayo?",
    categoria: "arcade",
    color: "var(--ambar)",
    enlace: "juegos/reflejos/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><circle cx="32" cy="36" r="20"/><path d="M32 16V9M26 9h12M47 21l4-4"/>' +
      '<path d="M34 24l-7 13h9l-3 11" stroke-width="3"/></svg>',
    record: function () {
      const r = leerRecord("reflejos-record-normal");
      return r ? "media de " + r + " ms" : null;
    },
  },
  {
    nombre: "Carriles",
    descripcion: "Cambia de carril y esquiva el tráfico sin frenar.",
    categoria: "arcade",
    color: "var(--azul)",
    enlace: "juegos/carriles/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><path d="M10 4v56M54 4v56"/><path d="M25 6v8M25 24v8M25 42v8M39 6v8M39 24v8M39 42v8" opacity=".45"/>' +
      '<rect x="27" y="36" width="10" height="17" rx="3"/><rect x="41" y="10" width="10" height="17" rx="3" opacity=".6"/></svg>',
    record: function () {
      const r = leerRecord("carriles-record");
      return r ? r.toFixed(2) + " km" : null;
    },
  },
  {
    nombre: "Corredor",
    descripcion: "Salta y agáchate por una ciudad de neón cada vez más rápida.",
    categoria: "arcade",
    color: "#ff8a3d",
    enlace: "juegos/corredor/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><path d="M4 52h56"/><rect x="12" y="22" width="15" height="15" rx="2" transform="rotate(14 19 29)"/>' +
      '<path d="M38 52l6-12 6 12z"/><path d="M4 30h5M2 38h6" opacity=".5"/></svg>',
    record: function () {
      const r = leerRecord("corredor-record");
      return r ? r + " m" : null;
    },
  },
  {
    nombre: "Rompebloques",
    descripcion: "Ábrete paso a través de un muro de ladrillos de neón.",
    categoria: "arcade",
    color: "var(--cian)",
    enlace: "juegos/rompebloques/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><path d="M8 10h48M8 17h48M8 24h20M38 24h18M8 31h14M44 31h12" stroke-dasharray="0.1 7" stroke-width="4.5"/>' +
      '<circle cx="33" cy="40" r="3.5"/><path d="M33 40l-5-10" opacity=".4"/><path d="M22 54h22" stroke-width="5"/></svg>',
    record: function () {
      const r = leerRecord("rompebloques-record");
      return r ? r + " puntos (nivel " + (leerRecord("rompebloques-nivel") || 1) + ")" : null;
    },
  },
  {
    nombre: "Mini fútbol",
    descripcion: "Uno contra uno: contra la máquina o contra un amigo.",
    categoria: "futbol",
    color: "var(--verde)",
    enlace: "juegos/mini-futbol/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><rect x="6" y="10" width="52" height="44" rx="4"/><path d="M32 10v44" opacity=".5"/>' +
      '<circle cx="32" cy="32" r="8" opacity=".5"/><path d="M6 24h6v16H6M58 24h-6v16h6" opacity=".5"/><circle cx="40" cy="30" r="3.5"/></svg>',
    record: function () {
      const r = leerRecord("mini-futbol-victorias");
      return r ? r + (r === 1 ? " victoria" : " victorias") + " contra la máquina" : null;
    },
  },
  {
    nombre: "Mayor o menor",
    descripcion: "¿La siguiente carta será mayor o menor? Encadena aciertos.",
    categoria: "mesa",
    color: "var(--rosa)",
    enlace: "juegos/mayor-menor/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><rect x="8" y="12" width="26" height="38" rx="4"/><path d="M21 24l5 7-5 7-5-7z"/>' +
      '<rect x="32" y="16" width="24" height="36" rx="4" opacity=".45" transform="rotate(10 44 34)"/><path d="M46 6l4 5h-8zM46 62l4-5h-8z"/></svg>',
    record: function () {
      const r = leerRecord("mayor-menor-record");
      return r ? "racha de " + r : null;
    },
  },
  {
    nombre: "Piedra, papel o tijera",
    descripcion: "La máquina aprende cómo juegas. ¿Podrás despistarla?",
    categoria: "pensar",
    color: "var(--ambar)",
    enlace: "juegos/piedra-papel-tijera/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><path d="M10 40c0-8 4-12 10-12s10 4 10 12-4 10-10 10-10-2-10-10z"/>' +
      '<path d="M38 50V22l6-6 6 6v28z" opacity=".5"/><path d="M40 10l12 20M52 10L40 30" /><circle cx="40" cy="34" r="3"/><circle cx="52" cy="34" r="3"/></svg>',
    record: function () {
      const r = leerRecord("ppt-record");
      return r ? r + (r === 1 ? " victoria" : " victorias") + " seguidas" : null;
    },
  },
  {
    nombre: "Buscaminas",
    descripcion: "Destapa todo el campo sin pisar ninguna mina.",
    categoria: "pensar",
    color: "var(--rojo)",
    enlace: "juegos/buscaminas/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><circle cx="30" cy="36" r="14"/><path d="M30 14v8M30 50v8M8 36h8M44 36h8M15 21l5 5M40 46l5 5M45 21l-5 5M20 46l-5 5"/>' +
      '<path d="M44 8v20" opacity=".6"/><path d="M44 8l12 5-12 5" opacity=".6"/></svg>',
    record: function () {
      const r = leerRecord("buscaminas-record-facil");
      return r ? r + " s en Fácil" : null;
    },
  },
  {
    nombre: "Ahorcado",
    descripcion: "Adivina la palabra letra a letra antes de que sea tarde.",
    categoria: "pensar",
    color: "var(--morado)",
    enlace: "juegos/ahorcado/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><path d="M10 58h26M18 58V8h26v8"/><circle cx="44" cy="22" r="6"/><path d="M44 28v14M44 32l-7 6M44 32l7 6M44 42l-6 9M44 42l6 9" opacity=".7"/></svg>',
    record: function () {
      const r = leerRecord("ahorcado-record");
      return r ? r + (r === 1 ? " palabra" : " palabras") + " seguidas" : null;
    },
  },
  {
    nombre: "Sudoku",
    descripcion: "Del 1 al 9 sin repetir. Con notas, pistas y tres niveles.",
    categoria: "pensar",
    color: "var(--azul)",
    enlace: "juegos/sudoku/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><rect x="8" y="8" width="48" height="48" rx="4"/><path d="M24 8v48M40 8v48M8 24h48M8 40h48" opacity=".5"/>' +
      '<path d="M14 13l3-2v10M45 29h6l-6 8h4a3 3 0 1 1-3 4M29 45a3 3 0 1 1 5 2l-5 6h6" stroke-width="2.5"/></svg>',
    record: function () {
      const r = leerRecord("sudoku-record-facil");
      return r ? Math.floor(r / 60) + ":" + String(r % 60).padStart(2, "0") + " en Fácil" : null;
    },
  },
  {
    nombre: "Puzle deslizante",
    descripcion: "Ordena los números deslizando las fichas por el hueco.",
    categoria: "pensar",
    color: "var(--verde)",
    enlace: "juegos/puzle-deslizante/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><rect x="8" y="8" width="22" height="22" rx="4"/><rect x="34" y="8" width="22" height="22" rx="4"/>' +
      '<rect x="8" y="34" width="22" height="22" rx="4"/><rect x="34" y="34" width="22" height="22" rx="4" stroke-dasharray="4 4" opacity=".4"/>' +
      '<path d="M41 45h9M46 41l4 4-4 4" opacity=".7"/></svg>',
    record: function () {
      const r = leerRecord("puzle-record-movs-3");
      return r ? r + " movimientos (3×3)" : null;
    },
  },
  {
    nombre: "Hundir la flota",
    descripcion: "Coloca tus barcos y hunde los de la máquina antes que ella.",
    categoria: "mesa",
    color: "var(--cian)",
    enlace: "juegos/hundir-la-flota/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><path d="M8 38h48l-7 12H15z"/><path d="M20 38V28h18v10M28 28V18h6v10"/><path d="M6 56c4 0 4-2 8-2s4 2 8 2 4-2 8-2 4 2 8 2 4-2 8-2 4 2 8 2" opacity=".5"/>' +
      '<circle cx="50" cy="16" r="5" opacity=".7"/><path d="M50 8v3M50 21v3M42 16h3M55 16h3" opacity=".7"/></svg>',
    record: function () {
      const r = leerRecord("flota-record");
      return r ? "ganaste en " + r + " disparos" : null;
    },
  },
  {
    nombre: "Solitario",
    descripcion: "El clásico de siete columnas. Ordena la baraja de As a Rey.",
    categoria: "mesa",
    color: "var(--verde)",
    enlace: "juegos/solitario/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><rect x="6" y="14" width="22" height="32" rx="4" opacity=".45"/><rect x="21" y="10" width="22" height="32" rx="4" opacity=".7"/>' +
      '<rect x="36" y="18" width="22" height="32" rx="4"/><path d="M47 27c-3 3-6 5-6 8a3 3 0 0 0 6 1 3 3 0 0 0 6-1c0-3-3-5-6-8zM47 37v5"/></svg>',
    record: function () {
      const r = leerRecord("solitario-record-tiempo-1");
      return r ? "ganado en " + Math.floor(r / 60) + ":" + String(r % 60).padStart(2, "0") : null;
    },
  },
  {
    nombre: "Ajedrez",
    descripcion: "Todas las reglas. Contra la máquina o contra un amigo.",
    categoria: "pensar",
    color: "var(--ambar)",
    enlace: "juegos/ajedrez/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><path d="M20 56h24M23 50h18l-2-8H25zM26 42l-2-14h16l-2 14M24 28c-4-3-4-9 0-12 2-2 5-3 8-3s6 1 8 3c4 3 4 9 0 12"/>' +
      '<path d="M32 13V6M28 9h8"/></svg>',
    record: function () {
      const r = leerRecord("ajedrez-victorias");
      return r ? r + (r === 1 ? " victoria" : " victorias") + " contra la máquina" : null;
    },
  },
  {
    nombre: "Parchís",
    descripcion: "Come, cuenta veinte y llega a casa. Contra la máquina o con amigos.",
    categoria: "mesa",
    color: "var(--rosa)",
    enlace: "juegos/parchis/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><rect x="8" y="8" width="48" height="48" rx="6"/><path d="M26 8v48M38 8v48M8 26h48M8 38h48" opacity=".4"/>' +
      '<circle cx="17" cy="17" r="4"/><circle cx="47" cy="47" r="4" opacity=".7"/><rect x="27" y="27" width="10" height="10" rx="2"/></svg>',
    record: function () {
      const r = leerRecord("parchis-victorias");
      return r ? r + (r === 1 ? " victoria" : " victorias") : null;
    },
  },
  {
    nombre: "¡Última!",
    descripcion: "Cartas de colores: empareja color o número y quédate sin cartas. Y no olvides gritar ¡Última!",
    categoria: "mesa",
    color: "var(--morado)",
    enlace: "juegos/ultima/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><rect x="7" y="14" width="24" height="36" rx="5" transform="rotate(-14 19 32)" opacity=".45"/>' +
      '<rect x="21" y="10" width="24" height="36" rx="5" opacity=".7"/><rect x="33" y="16" width="24" height="36" rx="5" transform="rotate(12 45 34)"/>' +
      '<path d="M46 25v10M46 41v1" transform="rotate(12 45 34)"/></svg>',
    record: function () {
      const r = leerRecord("ultima-victorias");
      return r ? r + (r === 1 ? " victoria" : " victorias") : null;
    },
  },
  {
    nombre: "Dominó",
    descripcion: "Fichas del doble 6: a 2 con pozo o a 4 por parejas. ¡Cierra la partida y gana!",
    categoria: "mesa",
    color: "var(--verde)",
    enlace: "juegos/domino/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><rect x="10" y="20" width="44" height="24" rx="5"/><path d="M32 20v24"/>' +
      '<circle cx="19" cy="27" r="2.2"/><circle cx="25" cy="37" r="2.2"/><circle cx="40" cy="27" r="2.2"/><circle cx="43" cy="32" r="2.2"/><circle cx="46" cy="37" r="2.2"/></svg>',
    record: function () {
      const r = leerRecord("domino-victorias");
      return r ? r + (r === 1 ? " victoria" : " victorias") : null;
    },
  },
  {
    nombre: "Palabra del día",
    descripcion: "Adivina la palabra de 5 letras en 6 intentos. Una nueva cada día, la misma para todos.",
    categoria: "pensar",
    color: "var(--verde)",
    enlace: "juegos/palabra/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><rect x="6" y="22" width="15" height="15" rx="3"/><rect x="24.5" y="22" width="15" height="15" rx="3" opacity=".55"/>' +
      '<rect x="43" y="22" width="15" height="15" rx="3"/><path d="M10 47h44" opacity=".4"/><path d="M11 33l3-7 3 7M48 26h5l-5 7h5"/></svg>',
    record: function () {
      const r = leerRecord("palabra-record");
      return r ? "Mejor racha: " + r + (r === 1 ? " día" : " días") : null;
    },
  },
  {
    nombre: "Encaja",
    descripcion: "Bloques que caen: gíralos, completa filas y aguanta cuando todo va más rápido.",
    categoria: "arcade",
    color: "var(--cian)",
    enlace: "juegos/encaja/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><rect x="24" y="6" width="10" height="10" rx="2"/><rect x="24" y="16" width="10" height="10" rx="2"/><rect x="34" y="16" width="10" height="10" rx="2"/>' +
      '<path d="M8 58V38h10v-8h10v8h10v-8h10v8h8v20z" opacity=".55"/></svg>',
    record: function () {
      const r = leerRecord("encaja-record");
      return r ? r + " puntos" : null;
    },
  },
  {
    nombre: "Blackjack",
    descripcion: "Acércate a 21 sin pasarte y gánale a la banca. Fichas de mentira, emoción de verdad.",
    categoria: "casino",
    color: "var(--verde)",
    enlace: "juegos/blackjack/index.html",
    disponible: true,
    nuevo: true,
    icono:
      '<svg viewBox="0 0 64 64"><rect x="8" y="12" width="28" height="40" rx="5" transform="rotate(-10 22 32)" opacity=".5"/>' +
      '<rect x="26" y="10" width="28" height="40" rx="5" transform="rotate(8 40 30)"/>' +
      '<text x="40" y="36" text-anchor="middle" font-size="14" font-weight="900" fill="currentColor" stroke="none" transform="rotate(8 40 30)">21</text></svg>',
    record: function () {
      const r = leerRecord("blackjack-record");
      return r > 1000 ? r + " fichas" : null;
    },
  },
  {
    nombre: "Ruleta",
    descripcion: "Apuesta a tu número, color o docena y gira la rueda. Con fichas de mentira.",
    categoria: "casino",
    color: "var(--ambar)",
    enlace: "juegos/ruleta/index.html",
    disponible: true,
    nuevo: true,
    icono:
      '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="24"/><circle cx="32" cy="32" r="12" opacity=".6"/>' +
      '<path d="M32 8v12M32 44v12M8 32h12M44 32h12M15 15l8 8M41 41l8 8M49 15l-8 8M23 41l-8 8" opacity=".5"/><circle cx="32" cy="14" r="3"/></svg>',
    record: function () {
      const r = leerRecord("casino-record");
      return r > 1000 ? r + " fichas" : null;
    },
  },
  {
    nombre: "Póker",
    descripcion: "Cinco cartas: guarda las buenas, cambia el resto y busca la escalera real.",
    categoria: "casino",
    color: "var(--morado)",
    enlace: "juegos/poker/index.html",
    disponible: true,
    nuevo: true,
    icono:
      '<svg viewBox="0 0 64 64"><rect x="6" y="16" width="22" height="32" rx="4" transform="rotate(-12 17 32)" opacity=".45"/>' +
      '<rect x="21" y="12" width="22" height="32" rx="4" opacity=".7"/><rect x="36" y="16" width="22" height="32" rx="4" transform="rotate(12 47 32)"/>' +
      '<text x="47" y="36" text-anchor="middle" font-size="12" font-weight="900" fill="currentColor" stroke="none" transform="rotate(12 47 32)">A</text></svg>',
    record: function () {
      const r = leerRecord("casino-record");
      return r > 1000 ? r + " fichas" : null;
    },
  },
  {
    nombre: "Tragaperras",
    descripcion: "Tira y saca tres iguales. Con tres 7, premio gordo. Con fichas de mentira.",
    categoria: "casino",
    color: "var(--rosa)",
    enlace: "juegos/tragaperras/index.html",
    disponible: true,
    nuevo: true,
    icono:
      '<svg viewBox="0 0 64 64"><rect x="8" y="12" width="42" height="40" rx="7"/><path d="M15 22h28v20H15z" opacity=".55"/>' +
      '<path d="M24.3 22v20M33.7 22v20" opacity=".55"/><path d="M50 22h4v14" /><circle cx="54" cy="18" r="3"/>' +
      '<text x="29" y="37" text-anchor="middle" font-size="11" font-weight="900" fill="currentColor" stroke="none">777</text></svg>',
    record: function () {
      const r = leerRecord("casino-record");
      return r > 1000 ? r + " fichas" : null;
    },
  },
  {
    nombre: "Paletas neón",
    descripcion: "Dos paletas y una bola que no para de acelerar. Contra la máquina o contra un amigo.",
    categoria: "arcade",
    color: "var(--rosa)",
    enlace: "juegos/paletas/index.html",
    disponible: true,
    nuevo: true,
    icono:
      '<svg viewBox="0 0 64 64"><path d="M22 10h20M22 54h20"/><circle cx="36" cy="30" r="4"/><path d="M20 44l12-11" opacity=".45" stroke-dasharray="3 5"/>' +
      '<path d="M6 32h52" opacity=".25" stroke-dasharray="4 6"/></svg>',
    record: function () {
      const r = leerRecord("paletas-victorias");
      return r ? r + (r === 1 ? " victoria" : " victorias") + " contra la máquina" : null;
    },
  },
  {
    nombre: "Fábrica de chispas",
    descripcion: "Toca, fabrica y compra máquinas que trabajan por ti… incluso con la web cerrada.",
    categoria: "arcade",
    color: "var(--ambar)",
    enlace: "juegos/clicker/index.html",
    disponible: true,
    nuevo: true,
    icono:
      '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" stroke-dasharray="8 6" opacity=".5"/><circle cx="32" cy="32" r="14"/>' +
      '<path d="M35 22l-7 11h5l-2 9 8-12h-5z"/></svg>',
    record: function () {
      const r = leerRecord("clicker-total");
      return r ? new Intl.NumberFormat(typeof Idioma !== "undefined" ? Idioma.codigo : "es", { notation: "compact", maximumFractionDigits: 1 }).format(r) + " chispas fabricadas" : null;
    },
  },
  {
    nombre: "Minigolf",
    descripcion: "18 hoyos con molinos, agua y portales. Solo o con amigos pasando el móvil.",
    categoria: "arcade",
    color: "var(--verde)",
    enlace: "juegos/minigolf/index.html",
    disponible: true,
    nuevo: true,
    icono:
      '<svg viewBox="0 0 64 64"><path d="M40 46V10l14 6-14 6"/><ellipse cx="40" cy="48" rx="10" ry="4" opacity=".5"/>' +
      '<circle cx="16" cy="50" r="5"/><path d="M20 44c6-8 10-10 16-10" opacity=".45" stroke-dasharray="3 5"/></svg>',
    record: function () {
      const r = leerRecord("minigolf-record");
      return r ? r + " golpes en 9 hoyos" : null;
    },
  },
  {
    nombre: "¿Cuánto cuesta?",
    descripcion: "Adivina el precio de cosas reales, del pan a un avión. ¿Cuánto te acercas?",
    categoria: "pensar",
    color: "var(--ambar)",
    enlace: "juegos/cuanto-cuesta/index.html",
    disponible: true,
    nuevo: true,
    icono:
      '<svg viewBox="0 0 64 64"><path d="M30 8h22v22L28 54 6 32z"/><circle cx="43" cy="17" r="4"/>' +
      '<text x="27" y="39" text-anchor="middle" font-size="16" font-weight="900" fill="currentColor" stroke="none" transform="rotate(-45 27 34)">€?</text></svg>',
    record: function () {
      const r = leerRecord("cuanto-cuesta-record");
      return r ? r + " puntos" : null;
    },
  },
  {
    nombre: "Adivina la bandera",
    descripcion: "¿A qué país pertenece? Empieza fácil y cada vez cuesta más. ¡Tienes 3 vidas!",
    categoria: "pensar",
    color: "var(--cian)",
    enlace: "juegos/adivina-bandera/index.html",
    disponible: true,
    nuevo: true,
    icono:
      '<svg viewBox="0 0 64 64"><path d="M14 58V8"/><path d="M14 10c8-5 14 5 22 0s12-3 14 0v22c-2-3-6-5-14 0s-14-5-22 0z"/>' +
      '<path d="M25 11v22M38 10v21" opacity=".45"/></svg>',
    record: function () {
      const r = leerRecord("adivina-bandera-record");
      return r ? r + " puntos" : null;
    },
  },
  {
    nombre: "Más alto o más bajo",
    descripcion: "¿Qué país tiene más gente? ¿Qué animal corre más? Haz la racha más larga.",
    categoria: "pensar",
    color: "var(--verde)",
    enlace: "juegos/mas-alto-mas-bajo/index.html",
    disponible: true,
    nuevo: true,
    icono:
      '<svg viewBox="0 0 64 64"><rect x="6" y="14" width="22" height="36" rx="5"/><rect x="36" y="14" width="22" height="36" rx="5"/>' +
      '<path d="M47 24v16M41 30l6-6 6 6M17 28v12M11 34l6 6 6-6"/></svg>',
    record: function () {
      const r = leerRecord("mas-alto-record");
      return r ? "Racha de " + r : null;
    },
  },
  {
    nombre: "¿De dónde eres?",
    descripcion: "Dinos cómo dices las cosas y adivinamos de qué país eres.",
    categoria: "pensar",
    color: "var(--rosa)",
    enlace: "juegos/de-donde-eres/index.html",
    disponible: true,
    nuevo: true,
    icono:
      '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22"/><path d="M10 32h44M32 10c-8 8-8 36 0 44M32 10c8 8 8 36 0 44"/></svg>',
    record: function () { return null; },
  },
  {
    nombre: "Círculo perfecto",
    descripcion: "Dibuja un círculo a mano. ¿Cómo de perfecto te sale?",
    categoria: "arcade",
    color: "var(--cian)",
    enlace: "juegos/circulo-perfecto/index.html",
    disponible: true,
    nuevo: true,
    icono:
      '<svg viewBox="0 0 64 64"><path d="M32 10a22 22 0 1 1-20 12" stroke-dasharray="4 0"/><circle cx="32" cy="32" r="3"/><path d="M8 18l4 5 6-3"/></svg>',
    record: function () {
      const r = leerRecord("circulo-record");
      return r ? r + "%" : null;
    },
  },
  {
    nombre: "¿Qué edad tienes?",
    descripcion: "Adivinamos tu edad por las cosas que recuerdas.",
    categoria: "pensar",
    color: "var(--ambar)",
    enlace: "juegos/que-edad-tienes/index.html",
    disponible: true,
    nuevo: true,
    icono: '<svg viewBox="0 0 64 64"><rect x="8" y="18" width="48" height="30" rx="6"/><circle cx="22" cy="33" r="6"/><circle cx="42" cy="33" r="6"/><path d="M22 27h20"/></svg>',
    record: function () { return null; },
  },
  {
    nombre: "Edad mental",
    descripcion: "5 pruebas rápidas: ¿cuántos años tiene tu cerebro?",
    categoria: "pensar",
    color: "var(--verde)",
    enlace: "juegos/edad-mental/index.html",
    disponible: true,
    nuevo: true,
    icono: '<svg viewBox="0 0 64 64"><path d="M24 12c-8 0-14 6-14 13 0 3 1 5 2 7-2 2-3 4-3 7 0 7 6 12 13 12h4V12z"/><path d="M40 12c8 0 14 6 14 13 0 3-1 5-2 7 2 2 3 4 3 7 0 7-6 12-13 12h-4V12z"/></svg>',
    record: function () {
      const r = leerRecord("edad-mental-record");
      return r ? r + " años" : null;
    },
  },
  {
    nombre: "¿Qué prefieres?",
    descripcion: "Dilemas imposibles y lo que ha votado el resto del mundo.",
    categoria: "pensar",
    color: "var(--rosa)",
    enlace: "juegos/que-prefieres/index.html",
    disponible: true,
    nuevo: true,
    icono: '<svg viewBox="0 0 64 64"><rect x="6" y="16" width="22" height="32" rx="6"/><rect x="36" y="16" width="22" height="32" rx="6"/><path d="M17 26v6M17 38v1M47 26c0-3 6-3 6 1s-4 3-4 6M49 39v1" transform="translate(-2 0)"/></svg>',
    record: function () { return null; },
  },
  {
    nombre: "¿Cuánto durarías?",
    descripcion: "Zombis, isla desierta o Edad Media: ¿cuántos días sobrevivirías?",
    categoria: "pensar",
    color: "var(--verde)",
    enlace: "juegos/cuanto-durarias/index.html",
    disponible: true,
    nuevo: true,
    icono: '<svg viewBox="0 0 64 64"><circle cx="32" cy="26" r="16"/><circle cx="26" cy="24" r="3"/><circle cx="38" cy="24" r="3"/><path d="M24 42v10M32 42v10M40 42v10M26 33h12"/></svg>',
    record: function () { return null; },
  },
  {
    nombre: "¿Qué personaje de terror eres?",
    descripcion: "¿El que muere primero o el listo que sobrevive? Descúbrelo.",
    categoria: "pensar",
    color: "var(--rosa)",
    enlace: "juegos/personaje-de-terror/index.html",
    disponible: true,
    nuevo: true,
    icono: '<svg viewBox="0 0 64 64"><path d="M14 54V28a18 18 0 0 1 36 0v26l-6-5-6 5-6-5-6 5-6-5z"/><circle cx="26" cy="28" r="3"/><circle cx="38" cy="28" r="3"/></svg>',
    record: function () { return leerVistos("terror-vistos", 6); },
  },
  {
    nombre: "¿Cuánto es un minuto?",
    descripcion: "Pulsa cuando creas que ha pasado un minuto, sin reloj.",
    categoria: "arcade",
    color: "var(--cian)",
    enlace: "juegos/un-minuto/index.html",
    disponible: true,
    nuevo: true,
    icono: '<svg viewBox="0 0 64 64"><circle cx="32" cy="36" r="20"/><path d="M32 36V24M28 8h8M32 8v8M48 18l4-4"/></svg>',
    record: function () {
      const r = leerRecord("un-minuto-record");
      return r ? "±" + ((1000 - r) / 100).toFixed(2) + " s" : null;
    },
  },
  {
    nombre: "¿Qué famoso eres?",
    descripcion: "¿Qué futbolista o cantante eres según tu forma de ser?",
    categoria: "pensar",
    color: "var(--ambar)",
    enlace: "juegos/que-famoso-eres/index.html",
    disponible: true,
    nuevo: true,
    icono: '<svg viewBox="0 0 64 64"><path d="M32 6l7 15 16 2-12 11 3 16-14-8-14 8 3-16L9 23l16-2z"/></svg>',
    record: function () { return leerVistos("famoso-vistos", 19); },
  },
  {
    nombre: "Pausa la bola",
    descripcion: "Toca justo cuando la bola pase por el hoyo. Cada vez más rápido.",
    categoria: "arcade",
    color: "var(--cian)",
    enlace: "juegos/pausa/index.html",
    disponible: true,
    nuevo: true,
    icono: '<svg viewBox="0 0 64 64"><circle cx="42" cy="32" r="16"/><path d="M38 26v12M46 26v12"/><circle cx="8" cy="32" r="5"/><path d="M17 32h6" stroke-dasharray="3 4" opacity=".5"/></svg>',
    record: function () {
      const r = leerRecord("pausa-record");
      return r ? r + " puntos (nivel " + (leerRecord("pausa-nivel") || 1) + ")" : null;
    },
  },
];
