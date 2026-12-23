/* =========================================================
   EFECTOS compartidos por todos los juegos
   Uso desde cualquier juego:
     Efectos.sonido("ganar")          → reproduce un sonido
     Efectos.confeti()                → lluvia de partículas
     Efectos.chispas(x, y, color)     → explosión pequeña en un punto
     Efectos.sacudir()                → sacude la pantalla
     Efectos.vibrar(100)              → vibra el móvil (si se puede)
     Efectos.ambiente(color, tension) → cambia la luz y la tensión
     Efectos.alarma(true/false)       → bordes rojos latiendo
   Los sonidos se fabrican con código (Web Audio), sin archivos.
   ========================================================= */

const Efectos = (function () {
  const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let silencio = localStorage.getItem("silencio") === "1";
  let audio = null;

  /* ---------- Sonido ---------- */

  function contextoAudio() {
    if (!audio) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audio = new AC();
    }
    if (audio.state === "suspended") audio.resume();
    return audio;
  }

  // Un "pitido" sintetizado: frecuencia, duración y opciones
  function tono(frecuencia, duracion, opciones) {
    if (silencio) return;
    const a = contextoAudio();
    if (!a) return;
    const o = Object.assign({ tipo: "sine", volumen: 0.12, hasta: null, retraso: 0 }, opciones);
    const t = a.currentTime + o.retraso;
    const osc = a.createOscillator();
    const vol = a.createGain();
    osc.type = o.tipo;
    osc.frequency.setValueAtTime(frecuencia, t);
    if (o.hasta) osc.frequency.exponentialRampToValueAtTime(o.hasta, t + duracion);
    vol.gain.setValueAtTime(0.0001, t);
    vol.gain.exponentialRampToValueAtTime(o.volumen, t + 0.01);
    vol.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
    osc.connect(vol).connect(a.destination);
    osc.start(t);
    osc.stop(t + duracion + 0.05);
  }

  function arpegio(notas, separacion, opciones) {
    notas.forEach(function (n, i) {
      tono(n, 0.16, Object.assign({ tipo: "triangle", volumen: 0.1, retraso: i * separacion }, opciones));
    });
  }

  const SONIDOS = {
    clic: function () { tono(700, 0.05, { tipo: "triangle", volumen: 0.05 }); },
    tuyo: function () { tono(520, 0.12, { tipo: "triangle", hasta: 780 }); },
    maquina: function () { tono(320, 0.14, { tipo: "square", volumen: 0.05, hasta: 230 }); },
    ganar: function () { arpegio([523, 659, 784, 1047], 0.09); },
    perder: function () { tono(330, 0.6, { tipo: "sawtooth", volumen: 0.06, hasta: 90 }); },
    empate: function () {
      tono(440, 0.14, { tipo: "triangle", volumen: 0.08 });
      tono(392, 0.25, { tipo: "triangle", volumen: 0.08, retraso: 0.14 });
    },
    record: function () { arpegio([784, 988, 1175, 1568, 1976], 0.07, { volumen: 0.09 }); },
    carta: function () { tono(900, 0.05, { tipo: "triangle", volumen: 0.05, hasta: 1200 }); },
    pareja: function () {
      tono(660, 0.1, { tipo: "triangle" });
      tono(990, 0.16, { tipo: "triangle", retraso: 0.08 });
    },
    fallo: function () { tono(210, 0.16, { tipo: "square", volumen: 0.04, hasta: 150 }); },
    combo: function (n) { arpegio([660 + n * 60, 880 + n * 60, 1100 + n * 60], 0.06, { volumen: 0.08 }); },
    tic: function () { tono(1300, 0.03, { tipo: "square", volumen: 0.03 }); },
    latido: function () {
      tono(75, 0.14, { volumen: 0.35, hasta: 45 });
      tono(68, 0.14, { volumen: 0.25, hasta: 40, retraso: 0.2 });
    },
    comer: function (n) {
      const base = 420 + Math.min(n, 40) * 14; // cada manzana suena un poco más aguda
      tono(base, 0.09, { tipo: "square", volumen: 0.05, hasta: base * 1.8 });
    },
    peligro: function () { tono(950, 0.05, { tipo: "sawtooth", volumen: 0.03 }); },
    salto: function () { tono(380, 0.12, { tipo: "square", volumen: 0.04, hasta: 760 }); },
    agachar: function () { tono(320, 0.08, { tipo: "triangle", volumen: 0.05, hasta: 170 }); },
    rozar: function () {
      tono(1400, 0.1, { tipo: "sine", volumen: 0.06, hasta: 700 });
      tono(1800, 0.12, { tipo: "triangle", volumen: 0.05, retraso: 0.06 });
    },
    estrella: function () { arpegio([988, 1319, 1760], 0.045, { volumen: 0.07 }); },
    ya: function () { tono(880, 0.1, { tipo: "square", volumen: 0.06 }); },
    carril: function () { tono(500, 0.06, { tipo: "triangle", volumen: 0.04, hasta: 620 }); },
    choque: function () {
      tono(180, 0.55, { tipo: "sawtooth", volumen: 0.09, hasta: 35 });
      tono(95, 0.45, { tipo: "square", volumen: 0.06, hasta: 40, retraso: 0.03 });
    },
    // Rompebloques: el ladrillo suena más agudo cuantos menos quedan (n = 0…1)
    paleta: function (f) { tono(300 + (f || 0) * 340, 0.07, { tipo: "square", volumen: 0.05, hasta: 220 + (f || 0) * 240 }); },
    rebote: function () { tono(330, 0.05, { tipo: "square", volumen: 0.04 }); },
    ladrillo: function (n) {
      const f = 520 + (n || 0) * 700;
      tono(f, 0.07, { tipo: "square", volumen: 0.045, hasta: f * 1.25 });
    },
    duro: function () { tono(240, 0.06, { tipo: "triangle", volumen: 0.07 }); },
    poder: function () { arpegio([523, 784, 1047, 1568], 0.05, { tipo: "square", volumen: 0.05 }); },
    vida: function () { tono(400, 0.5, { tipo: "triangle", volumen: 0.09, hasta: 120 }); },
    // Fútbol
    golpe: function (fuerza) {
      tono(160 + (fuerza || 0) * 220, 0.08, { tipo: "triangle", volumen: 0.07 + (fuerza || 0) * 0.05, hasta: 90 });
    },
    poste: function () { tono(1250, 0.2, { tipo: "sine", volumen: 0.06, hasta: 1100 }); },
    silbato: function () {
      tono(2100, 0.18, { tipo: "sine", volumen: 0.06 });
      tono(2100, 0.35, { tipo: "sine", volumen: 0.06, retraso: 0.24 });
    },
    gol: function () {
      arpegio([392, 523, 659, 784, 1047], 0.08, { tipo: "square", volumen: 0.06 });
      tono(180, 0.8, { tipo: "sawtooth", volumen: 0.03, hasta: 260, retraso: 0.1 });
    },
    // Tanda 3
    bandera: function () { tono(660, 0.07, { tipo: "triangle", volumen: 0.06, hasta: 990 }); },
    destapar: function (n) { tono(500 + (n || 0) * 40, 0.04, { tipo: "triangle", volumen: 0.04 }); },
    letra: function () { tono(760, 0.04, { tipo: "triangle", volumen: 0.05 }); },
    deslizar: function () { tono(240, 0.05, { tipo: "sine", volumen: 0.08, hasta: 330 }); },
    nota: function () { tono(1050, 0.03, { tipo: "sine", volumen: 0.04 }); },
    agua: function () {
      tono(900, 0.25, { tipo: "sine", volumen: 0.05, hasta: 200 });
      tono(300, 0.3, { tipo: "triangle", volumen: 0.04, hasta: 120, retraso: 0.05 });
    },
    tocado: function () {
      tono(150, 0.3, { tipo: "sawtooth", volumen: 0.08, hasta: 50 });
      tono(600, 0.08, { tipo: "square", volumen: 0.04, hasta: 200 });
    },
    // Tanda 4
    dado: function () {
      for (let k = 0; k < 5; k++) tono(180 + Math.random() * 260, 0.035, { tipo: "square", volumen: 0.035, retraso: k * 0.055 });
    },
    pieza: function () { tono(420, 0.06, { tipo: "triangle", volumen: 0.09, hasta: 300 }); },
    captura: function () {
      tono(260, 0.12, { tipo: "square", volumen: 0.06, hasta: 120 });
      tono(900, 0.05, { tipo: "triangle", volumen: 0.05 });
    },
    jaque: function () { arpegio([880, 660], 0.09, { tipo: "square", volumen: 0.06 }); },
    // Piedra, papel o tijera: golpe de tambor
    tambor: function () {
      tono(140, 0.16, { volumen: 0.3, hasta: 55 });
      tono(2000, 0.03, { tipo: "square", volumen: 0.015 });
    },
  };

  function sonido(nombre, valor) {
    if (SONIDOS[nombre]) SONIDOS[nombre](valor);
  }

  /* ---------- Botón de silencio (se añade solo a la barra) ---------- */

  const ICONO_SONIDO =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" fill-opacity=".25"/>' +
    '<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  const ICONO_SILENCIO =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" fill-opacity=".25"/>' +
    '<path d="M17 9l5 6M22 9l-5 6"/></svg>';

  function crearBotonSonido() {
    const sitio = document.querySelector(".barra-juego, .barra-menu");
    if (!sitio) return;
    const boton = document.createElement("button");
    boton.className = "boton-sonido";
    function pintar() {
      boton.innerHTML = silencio ? ICONO_SILENCIO : ICONO_SONIDO;
      boton.setAttribute("aria-label", silencio ? "Activar sonido" : "Silenciar");
    }
    boton.addEventListener("click", function () {
      silencio = !silencio;
      localStorage.setItem("silencio", silencio ? "1" : "0");
      pintar();
      sonido("clic");
    });
    pintar();
    sitio.appendChild(boton);
  }

  /* ---------- Partículas (confeti y chispas) ---------- */

  let lienzo = null;
  let ctx = null;
  let particulas = [];
  let animando = false;

  function prepararLienzo() {
    if (lienzo) return;
    lienzo = document.createElement("canvas");
    lienzo.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50";
    document.body.appendChild(lienzo);
    ctx = lienzo.getContext("2d");
    ajustarLienzo();
    window.addEventListener("resize", ajustarLienzo);
  }

  function ajustarLienzo() {
    const escala = window.devicePixelRatio || 1;
    lienzo.width = innerWidth * escala;
    lienzo.height = innerHeight * escala;
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
  }

  const COLORES = ["#ff3d8b", "#33f0ff", "#2dfc9b", "#ffb020", "#a35cff"];

  function lanzar(x, y, cantidad, colores, fuerza, gravedad) {
    if (movimientoReducido) return;
    prepararLienzo();
    for (let i = 0; i < cantidad; i++) {
      const angulo = Math.random() * Math.PI * 2;
      const velocidad = fuerza * (0.4 + Math.random() * 0.8);
      particulas.push({
        x: x, y: y,
        vx: Math.cos(angulo) * velocidad,
        vy: Math.sin(angulo) * velocidad - fuerza * 0.6,
        vida: 1,
        tam: 3 + Math.random() * 4,
        giro: Math.random() * Math.PI,
        color: colores[Math.floor(Math.random() * colores.length)],
        gravedad: gravedad,
      });
    }
    if (!animando) {
      animando = true;
      requestAnimationFrame(animar);
    }
  }

  function animar() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.globalCompositeOperation = "lighter";
    particulas.forEach(function (p) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravedad;
      p.vx *= 0.985;
      p.giro += 0.15;
      p.vida -= 0.012;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.vida);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.giro);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.tam / 2, -p.tam / 2, p.tam, p.tam * 0.6);
      ctx.restore();
    });
    particulas = particulas.filter(function (p) { return p.vida > 0 && p.y < innerHeight + 20; });
    if (particulas.length) {
      requestAnimationFrame(animar);
    } else {
      animando = false;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
    }
  }

  function confeti(cantidad) {
    lanzar(innerWidth / 2, innerHeight * 0.4, cantidad || 120, COLORES, 9, 0.22);
  }

  function chispas(x, y, color) {
    lanzar(x, y, 18, [color || "#ffffff"], 4, 0.08);
  }

  /* ---------- Otros efectos ---------- */

  function sacudir() {
    if (movimientoReducido) return;
    const el = document.querySelector(".contenedor");
    if (!el) return;
    el.classList.remove("sacudir");
    void el.offsetWidth; // reinicia la animación
    el.classList.add("sacudir");
  }

  function vibrar(patron) {
    // Solo si el móvil lo permite y la persona ya ha tocado la página
    const haTocado = !navigator.userActivation || navigator.userActivation.hasBeenActive;
    if (navigator.vibrate && haTocado) navigator.vibrate(patron);
  }

  function ambiente(color, tension) {
    const raiz = document.documentElement.style;
    if (color) raiz.setProperty("--ambiente", color);
    if (tension !== undefined) raiz.setProperty("--tension", Math.max(0, Math.min(1, tension)).toFixed(2));
  }

  function alarma(activa) {
    document.body.classList.toggle("alarma", !!activa);
  }

  crearBotonSonido();

  // Recuerda los últimos juegos abiertos (para «Sigue jugando» en el menú)
  const enJuego = location.pathname.match(/\/juegos\/([^/]+)\//);
  if (enJuego) {
    try {
      let ultimos = JSON.parse(localStorage.getItem("ultimos-juegos")) || [];
      ultimos = [enJuego[1]].concat(ultimos.filter(function (c) { return c !== enJuego[1]; })).slice(0, 5);
      localStorage.setItem("ultimos-juegos", JSON.stringify(ultimos));
    } catch (e) {}
  }

  // Para poder jugar sin internet (y poder instalar la web como una app)
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js").catch(function () {});
    });
  }

  return {
    sonido: sonido,
    nota: tono, // una nota suelta: (frecuencia, segundos, {tipo, volumen, hasta, retraso})
    confeti: confeti,
    chispas: chispas,
    sacudir: sacudir,
    vibrar: vibrar,
    ambiente: ambiente,
    alarma: alarma,
    movimientoReducido: movimientoReducido,
  };
})();

/* =========================================================
   AMBIENTES: cada tema tiene su escenario de fondo
   (casino, estadio, tapete de cartas, mesa de madera, océano,
   recreativa y pizarra). Solo decoración: no se puede tocar.
   ========================================================= */
(function () {
  const POR_JUEGO = {
    blackjack: "casino", ruleta: "casino", poker: "casino", tragaperras: "casino",
    "cuanto-cuesta": "pizarra", "adivina-bandera": "pizarra", "mas-alto-mas-bajo": "pizarra", "de-donde-eres": "pizarra", "circulo-perfecto": "arcade", "que-edad-tienes": "pizarra", "edad-mental": "pizarra", "que-prefieres": "pizarra", "cuanto-durarias": "pizarra", "personaje-de-terror": "pizarra", "un-minuto": "arcade", "que-famoso-eres": "pizarra",
    "mini-futbol": "estadio", minigolf: "estadio",
    "mayor-menor": "cartas", solitario: "cartas", ultima: "cartas", memoria: "cartas",
    parchis: "madera", domino: "madera", ajedrez: "madera", "tres-en-raya": "madera",
    "hundir-la-flota": "oceano",
    snake: "arcade", esquiva: "arcade", reflejos: "arcade", carriles: "arcade", corredor: "arcade",
    rompebloques: "arcade", encaja: "arcade", paletas: "arcade", clicker: "arcade", chispa: "arcade", pausa: "arcade",
    "piedra-papel-tijera": "pizarra", buscaminas: "pizarra", ahorcado: "pizarra", sudoku: "pizarra",
    "puzle-deslizante": "pizarra", palabra: "pizarra",
  };
  const POR_PAGINA = {
    "juegos-de-casino": "casino", "juegos-de-deportes": "estadio", "juegos-de-cartas": "cartas",
    "juegos-de-mesa": "madera", "juegos-arcade": "arcade", "juegos-de-logica": "pizarra",
  };
  const ruta = location.pathname;
  const j = ruta.match(/\/juegos\/([^/]+)\//);
  const p = ruta.match(/\/(juegos-[a-z-]+)\//);
  // El menú principal (/, /en/, /pt/, /fr/) tiene su propia escena: una ciudad de neón
  const esMenu = /^\/((en|pt|fr)\/)?(index\.html)?$/.test(ruta);
  const tema = j ? POR_JUEGO[j[1]] : p ? POR_PAGINA[p[1]] : esMenu ? "ciudad" : null;
  if (!tema) return;

  // Números "al azar" pero siempre iguales (así no cambia el fondo al recargar)
  let semilla = 7;
  function azar(min, max) { semilla = (semilla * 9301 + 49297) % 233280; return min + (semilla / 233280) * (max - min); }
  function n(x) { return Math.round(x * 100) / 100; }
  function varios(cuantos, fn) { let s = ""; for (let i = 0; i < cuantos; i++) s += fn(i); return s; }
  // A los lados, para no tapar el juego
  function lado(i) { return i % 2 ? azar(78, 97) : azar(1, 20); }

  function ficha(color) {
    return '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="' + color + '"/>' +
      '<circle cx="50" cy="50" r="43" fill="none" stroke="#fff" stroke-width="10" stroke-dasharray="14 19.8"/>' +
      '<circle cx="50" cy="50" r="31" fill="' + color + '" stroke="rgba(255,255,255,.6)" stroke-width="2" stroke-dasharray="3 3"/>' +
      '<circle cx="50" cy="50" r="22" fill="rgba(0,0,0,.18)"/>' +
      '<ellipse cx="38" cy="30" rx="18" ry="9" fill="rgba(255,255,255,.25)"/></svg>';
  }

  const ESCENAS = {
    ciudad: function () {
      const colores = ["#ff3d8b", "#33f0ff", "#a35cff", "#ffb020", "#2dfc9b"];
      let x = -2;
      let edificios = "";
      // Dos filas de edificios: la de atrás más baja y oscura
      [0, 1].forEach(function (fila) {
        x = -2;
        while (x < 100) {
          const ancho = azar(5, 11);
          const alto = fila ? azar(18, 36) : azar(10, 28);
          const neon = azar(0, 1) < 0.35 ? colores[Math.floor(azar(0, colores.length))] : "";
          edificios += '<div class="edificio f' + fila + '" style="left:' + n(x) + '%;width:' + n(ancho) + '%;height:' + n(alto) + 'vh;--neon:' + (neon || "transparent") +
            ';--ventanas:' + n(azar(0.12, 0.45)) + ';background-position:' + Math.floor(azar(0, 40)) + 'px 0">' +
            (azar(0, 1) < 0.3 ? '<i class="antena"></i>' : "") + "</div>";
          x += ancho + azar(0, 1.5);
        }
      });
      return '<div class="luna"></div>' +
        varios(40, function () {
          return '<i class="estrella" style="left:' + n(azar(0, 100)) + '%;top:' + n(azar(0, 30)) + '%;--t:' + n(azar(2, 5)) + 's;--d:-' + n(azar(0, 5)) + 's;--s:' + n(azar(1, 2.2)) + 'px"></i>';
        }) +
        '<div class="skyline">' + edificios + '</div><div class="escena"><div class="suelo"></div></div>';
    },
    casino: function () {
      const colores = ["#e8173f", "#1a1a1a", "#1f6fe8", "#13a35b", "#ffb020", "#7b2ff7"];
      return '<div class="foco foco-i"></div><div class="foco foco-d"></div>' +
        '<div class="escena"><div class="suelo"></div></div>' +
        varios(9, function (i) {
          const s = azar(34, 74);
          return '<div class="ficha-flota" style="--x:' + n(lado(i)) + '%;--s:' + n(s) + 'px;--t:' + n(azar(16, 28)) + 's;--d:-' + n(azar(0, 28)) + 's;--b:' + (s < 46 ? 2 : 0) + 'px">' + ficha(colores[i % colores.length]) + "</div>";
        }) +
        '<div class="bombillas arriba"></div><div class="bombillas izq"></div><div class="bombillas der"></div>';
    },
    estadio: function () {
      return '<div class="cielo-estadio"></div><div class="gradas"></div>' +
        varios(46, function () {
          return '<i class="flash" style="left:' + n(azar(0, 100)) + '%;top:' + n(azar(31, 47)) + 'vh;--t:' + n(azar(2.5, 7)) + 's;--d:-' + n(azar(0, 7)) + 's"></i>';
        }) +
        '<div class="haz haz-i"></div><div class="haz haz-d"></div>' +
        '<div class="torre torre-i"></div><div class="torre torre-d"></div>' +
        '<div class="escena"><div class="suelo"></div></div>';
    },
    cartas: function () {
      const palos = ["♠", "♥", "♦", "♣"];
      return '<div class="lampara-verde"></div>' +
        varios(6, function (i) {
          return '<span class="palo' + (i % 4 === 1 || i % 4 === 2 ? " rojo" : "") + '" style="--x:' + n(lado(i)) + '%;--y:' + n(azar(10, 80)) + '%;--s:' + n(azar(70, 150)) + 'px;--t:' + n(azar(14, 24)) + 's;--d:-' + n(azar(0, 20)) + 's">' + palos[i % 4] + "</span>";
        }) +
        varios(4, function (i) {
          return '<div class="naipe" style="--x:' + n(lado(i + 1)) + '%;--y:' + n(azar(12, 75)) + '%;--t:' + n(azar(10, 16)) + 's;--d:-' + n(azar(0, 16)) + 's;--g:' + n(azar(-25, 25)) + 'deg"><b class="frente">' + palos[i] + '</b><b class="dorso"></b></div>';
        });
    },
    madera: function () {
      return '<div class="escena"><div class="suelo"></div></div><div class="cono-luz"></div><div class="lampara"></div>' +
        varios(22, function () {
          return '<i class="mota" style="left:' + n(azar(30, 70)) + '%;top:' + n(azar(8, 70)) + '%;--t:' + n(azar(9, 18)) + 's;--d:-' + n(azar(0, 18)) + 's;--m:' + n(azar(-40, 40)) + 'px"></i>';
        });
    },
    oceano: function () {
      return '<div class="radar"><i></i></div><div class="escena"><div class="suelo"></div></div>' +
        varios(16, function (i) {
          const s = azar(6, 18);
          return '<i class="burbuja" style="left:' + n(lado(i)) + '%;--s:' + n(s) + 'px;--t:' + n(azar(9, 17)) + 's;--d:-' + n(azar(0, 17)) + 's"></i>';
        });
    },
    arcade: function () {
      return varios(60, function () {
        return '<i class="estrella" style="left:' + n(azar(0, 100)) + '%;top:' + n(azar(0, 48)) + '%;--t:' + n(azar(2, 5)) + 's;--d:-' + n(azar(0, 5)) + 's;--s:' + n(azar(1, 2.6)) + 'px"></i>';
      }) + '<div class="sol-brillo"></div><div class="sol"></div><div class="montes"><i></i></div>' +
        '<div class="escena"><div class="suelo"></div></div><div class="scan"></div>';
    },
    pizarra: function () {
      const signos = ["π", "√", "∑", "?", "x²", "∞", "≠", "÷", "%", "Δ"];
      return '<div class="papel"></div>' +
        varios(2, function (i) {
          return '<div class="cubo" style="--x:' + (i ? 88 : 9) + '%;--y:' + (i ? 70 : 24) + '%;--s:' + (i ? 70 : 96) + 'px;--t:' + (i ? 26 : 34) + 's"><i></i><i></i><i></i><i></i><i></i><i></i></div>';
        }) +
        '<div class="orbita" style="--x:90%;--y:22%"><i></i><i></i></div><div class="orbita o2" style="--x:8%;--y:74%"><i></i><i></i></div>' +
        varios(10, function (i) {
          return '<span class="signo" style="--x:' + n(lado(i)) + '%;--y:' + n(azar(6, 90)) + '%;--s:' + n(azar(22, 46)) + 'px;--t:' + n(azar(12, 22)) + 's;--d:-' + n(azar(0, 22)) + 's">' + signos[i] + "</span>";
        });
    },
  };

  let actual = null;
  // Pone una escena; si ya había otra, se funden una en otra
  function poner(nuevo) {
    if (!ESCENAS[nuevo] || nuevo === actual) return;
    actual = nuevo;
    document.documentElement.classList.add("amb");
    const vieja = document.querySelector(".decor:not(.saliendo)");
    const d = document.createElement("div");
    d.className = "decor amb-" + nuevo + (vieja ? " entrando" : "");
    d.setAttribute("aria-hidden", "true");
    d.innerHTML = ESCENAS[nuevo]();
    document.body.insertBefore(d, document.body.firstChild);
    if (vieja) {
      vieja.classList.add("saliendo");
      requestAnimationFrame(function () { requestAnimationFrame(function () { d.classList.remove("entrando"); }); });
      setTimeout(function () { vieja.remove(); }, 700);
    }
  }
  window.Ambiente = {
    poner: poner,
    // Para el filtro del menú: categoría → escena
    porCategoria: function (c) {
      poner({ casino: "casino", futbol: "estadio", mesa: "madera", arcade: "arcade", pensar: "pizarra" }[c] || "ciudad");
    },
  };
  if (document.body) poner(tema);
  else document.addEventListener("DOMContentLoaded", function () { poner(tema); });
})();

/* Las teclas que pulsas en la opinión, el ranking o la barra de arriba son para
   escribir o pulsar botones: que no le lleguen también al juego. */
window.addEventListener("keydown", function (e) {
  const t = e.target;
  if (e.key === "Escape" || !t || !t.closest) return;
  if (t.closest(".opinion-fondo, #ranking, .reto-amigo, .barra-juego, .barra-menu")) e.stopImmediatePropagation();
}, true);

/* ---------- Detalles comunes: títulos que no caben y marcadores que saltan ---------- */
(function () {
  function colocarTitulo() {
    const barra = document.querySelector(".barra-juego");
    const h1 = barra && barra.querySelector("h1");
    if (!h1) return;
    barra.classList.remove("titulo-abajo");
    if (window.innerWidth > 480) return;
    h1.style.hyphens = "manual";
    const renglon = parseFloat(getComputedStyle(h1).fontSize) * 1.5;
    if (h1.scrollWidth > h1.clientWidth + 1 || h1.offsetHeight > renglon * 1.7) barra.classList.add("titulo-abajo");
  }
  function empezar() {
    colocarTitulo();
    if (document.fonts) document.fonts.ready.then(colocarTitulo);
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", colocarTitulo); // la letra puede llegar tarde
    window.addEventListener("resize", colocarTitulo);

    // El número del marcador da un salto cuando cambia (si cambia sin parar, no)
    if (typeof MutationObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.querySelectorAll(".dato strong").forEach(function (n) {
      if (!n.animate || /tiempo|reloj/.test(n.id)) return;
      let ultima = 0;
      new MutationObserver(function () {
        const ahora = performance.now();
        const seguido = ahora - ultima < 350;
        ultima = ahora;
        if (seguido || document.documentElement.classList.contains("comodo")) return;
        n.animate([{ transform: "scale(1)" }, { transform: "scale(1.28)", offset: 0.35 }, { transform: "scale(1)" }], { duration: 320, easing: "ease-out" });
      }).observe(n, { childList: true, characterData: true, subtree: true });
    });
  }
  // El botón de idiomas y el de sonido se crean al cargar: se mide después
  if (document.readyState === "complete") empezar();
  else window.addEventListener("load", empezar);
})();
