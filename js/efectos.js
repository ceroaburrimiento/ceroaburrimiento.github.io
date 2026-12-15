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
    confeti: confeti,
    chispas: chispas,
    sacudir: sacudir,
    vibrar: vibrar,
    ambiente: ambiente,
    alarma: alarma,
    movimientoReducido: movimientoReducido,
  };
})();
