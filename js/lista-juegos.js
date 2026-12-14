/* =========================================================
   LISTA DE JUEGOS
   Para añadir un juego nuevo:
   1. Crea una carpeta en /juegos/nombre-del-juego/ con su index.html
   2. Añade aquí un bloque nuevo { ... } copiando uno de los de abajo.
   El menú se construye solo a partir de esta lista.

   - icono: un dibujo SVG de 64x64 hecho con líneas (stroke)
   - record: función que devuelve el texto del récord, o null si no hay
   ========================================================= */

const JUEGOS = [
  {
    nombre: "Tres en raya",
    descripcion: "Gana a la máquina… si puedes. En Imposible, aguanta.",
    color: "var(--rosa)",
    enlace: "juegos/tres-en-raya/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><path d="M23 7v50M41 7v50M7 23h50M7 41h50" opacity=".4"/>' +
      '<path d="M10 10l8 8M18 10l-8 8"/><circle cx="32" cy="32" r="5"/><path d="M46 46l8 8M54 46l-8 8"/></svg>',
    record: function () {
      const r = Number(localStorage.getItem("tres-en-raya-record-imposible"));
      return r ? r + (r === 1 ? " empate" : " empates") + " seguidos en Imposible" : null;
    },
  },
  {
    nombre: "Memoria",
    descripcion: "Encuentra las parejas antes de que se acabe el tiempo.",
    color: "var(--cian)",
    enlace: "juegos/memoria/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><rect x="8" y="15" width="26" height="36" rx="5" transform="rotate(-12 21 33)" opacity=".45"/>' +
      '<rect x="28" y="11" width="26" height="36" rx="5" transform="rotate(8 41 29)"/>' +
      '<path d="M41 20l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>',
    record: function () {
      const r = localStorage.getItem("memoria-record-8");
      return r ? r + " movimientos (Normal)" : null;
    },
  },
  {
    nombre: "Snake",
    descripcion: "Come, crece y acelera. ¿Hasta dónde llegas?",
    color: "var(--verde)",
    enlace: "juegos/snake/index.html",
    disponible: true,
    icono:
      '<svg viewBox="0 0 64 64"><path d="M8 48h14a8 8 0 0 0 0-16h-4a8 8 0 0 1 0-16h22" stroke-width="7"/>' +
      '<circle cx="48" cy="16" r="5" stroke-width="3"/><path d="M48 11c0-3 2-5 4-5"/></svg>',
    record: function () {
      const r = Number(localStorage.getItem("snake-record"));
      return r ? r + " puntos" : null;
    },
  },
];
