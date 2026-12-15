/* =========================================================
   LISTA DE JUEGOS
   Para añadir un juego nuevo:
   1. Crea una carpeta en /juegos/nombre-del-juego/ con su index.html
   2. Añade aquí un bloque nuevo { ... } copiando uno de los de abajo.
   El menú se construye solo a partir de esta lista.

   - categoria: una de las de CATEGORIAS (sirve para el filtro)
   - icono: un dibujo SVG de 64x64 hecho con líneas (stroke)
   - record: función que devuelve el texto del récord, o null si no hay
   ========================================================= */

// Categorías del filtro del menú (en este orden)
const CATEGORIAS = {
  arcade: "Arcade",
  pensar: "Pensar",
  mesa: "Cartas y mesa",
  futbol: "Fútbol",
};

// Lee un récord numérico guardado en el navegador (0 si no hay)
function leerRecord(clave) {
  return Number(localStorage.getItem(clave)) || 0;
}

const JUEGOS = [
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
    descripcion: "Rompe todos los bloques con la bola. 8 niveles y poderes.",
    categoria: "arcade",
    color: "var(--cian)",
    enlace: "juegos/rompebloques/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><rect x="6" y="8" width="15" height="8" rx="2"/><rect x="25" y="8" width="15" height="8" rx="2"/>' +
      '<rect x="44" y="8" width="14" height="8" rx="2" opacity=".45"/><rect x="6" y="20" width="15" height="8" rx="2" opacity=".45"/>' +
      '<circle cx="36" cy="40" r="4"/><path d="M20 54h24" stroke-width="5"/></svg>',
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
];
