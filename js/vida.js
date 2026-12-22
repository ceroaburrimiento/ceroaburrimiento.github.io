/* =========================================================
   VIDA: ayudas gráficas para los juegos «revividos»
   (texturas, luces, partículas, pausa y pantalla final).
   Todo hecho con canvas, sin imágenes ni librerías.
     Vida.lienzo(canvas, ancho, alto)     → ctx nítido también en ordenador
     Vida.dibujo(ancho, alto, fn)         → dibujo guardado: se pinta una vez y se copia muy rápido
     Vida.poner(ctx, dibujo, x, y, giro)  → lo copia centrado en x, y
     Vida.luz(ctx, x, y, radio, "r,g,b", fuerza) → resplandor (sin shadowBlur, que va lento)
     Vida.grano(ctx, ancho, alto, cuantos, …)    → motitas de textura
     Vida.particulas()                    → humo, chispas, trozos y luces
     Vida.textos()                        → «+50» que saltan y se van
     Vida.temblor()                       → sacudida de cámara
     Vida.botonPausa(fn)                  → botón ⏸ encima del tablero
     Vida.final(cartel, {…}) / Vida.quitarFinal(cartel) → resultado con datos y botón
     Vida.textura(ancho, alto, fn)        → dibujo listo para usar de fondo en CSS: url(…)
     Vida.estrellas(el, cuantas, total)   → ★★☆
     Vida.aLaVista(el)                    → baja la página si el resultado no se ve entero
     Vida.reloj(boton, cartel, cada)      → segundos con botón de pausa (tecla P)
   Necesita efectos.js antes. Estilos en css/vida.css.
   ========================================================= */

const Vida = (function () {
  const reducido = Efectos.movimientoReducido;
  const TAU = Math.PI * 2;

  /* ---------- Rendimiento: si el móvil va justo, se quitan adornos ---------- */
  let calidad = 1;       // 1 = todo; 0.5 = menos partículas y luces
  let lentos = 0;
  function medir(dt) {   // dt = 1 en un fotograma normal
    lentos = Math.max(0, lentos + (dt > 1.6 ? 1 : -0.6));
    if (lentos > 70) { calidad = 0.5; lentos = 0; }
  }

  function lienzo(canvas, ancho, alto) {
    canvas.width = ancho * 2;
    canvas.height = alto * 2;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    return ctx;
  }

  // Números «al azar» que siempre salen iguales (para texturas)
  function azar(semilla) {
    let s = semilla || 1;
    return function (min, max) {
      s = (s * 16807) % 2147483647;
      const f = s / 2147483647;
      return min === undefined ? f : min + f * (max - min);
    };
  }

  function dibujo(ancho, alto, fn, escala) {
    const e = escala || 2;
    const c = document.createElement("canvas");
    c.width = Math.ceil(ancho * e);
    c.height = Math.ceil(alto * e);
    const x = c.getContext("2d");
    x.scale(e, e);
    fn(x, ancho, alto);
    return { c: c, ancho: ancho, alto: alto };
  }

  function poner(ctx, d, x, y, giro, tam) {
    if (!giro && !tam) { ctx.drawImage(d.c, x - d.ancho / 2, y - d.alto / 2, d.ancho, d.alto); return; }
    ctx.save();
    ctx.translate(x, y);
    if (giro) ctx.rotate(giro);
    if (tam) ctx.scale(tam, tam);
    ctx.drawImage(d.c, -d.ancho / 2, -d.alto / 2, d.ancho, d.alto);
    ctx.restore();
  }

  /* ---------- Luces ---------- */
  const luces = {};
  function luz(ctx, x, y, radio, rgb, fuerza) {
    if (radio <= 0) return;
    let d = luces[rgb];
    if (!d) {
      d = luces[rgb] = dibujo(64, 64, function (c) {
        const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, "rgba(" + rgb + ",1)");
        g.addColorStop(0.25, "rgba(" + rgb + ",.55)");
        g.addColorStop(0.6, "rgba(" + rgb + ",.14)");
        g.addColorStop(1, "rgba(" + rgb + ",0)");
        c.fillStyle = g;
        c.fillRect(0, 0, 64, 64);
      }, 1);
    }
    const antes = ctx.globalCompositeOperation, alfa = ctx.globalAlpha;
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = Math.max(0, Math.min(1, fuerza === undefined ? 1 : fuerza)) * alfa;
    ctx.drawImage(d.c, x - radio, y - radio, radio * 2, radio * 2);
    ctx.globalAlpha = alfa;
    ctx.globalCompositeOperation = antes;
  }

  function grano(ctx, ancho, alto, cuantos, claro, oscuro, tam, semilla) {
    const r = azar(semilla || 77);
    for (let i = 0; i < cuantos; i++) {
      ctx.fillStyle = r() < 0.5 ? claro : oscuro;
      const s = r(0.4, tam || 1.4);
      ctx.fillRect(r(0, ancho), r(0, alto), s, s);
    }
  }

  function redondo(ctx, x, y, an, al, r) {
    r = Math.min(r, an / 2, al / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + an, y, x + an, y + al, r);
    ctx.arcTo(x + an, y + al, x, y + al, r);
    ctx.arcTo(x, y + al, x, y, r);
    ctx.arcTo(x, y, x + an, y, r);
    ctx.closePath();
  }

  // Aclara (f > 0) u oscurece (f < 0) un color [r,g,b]
  function tono(c, f) {
    return c.map(function (v) { return Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)); });
  }
  function css(c, a) { return a === undefined ? "rgb(" + c.join(",") + ")" : "rgba(" + c.join(",") + "," + a + ")"; }

  /* ---------- Partículas ---------- */
  function particulas(maximo) {
    const tope = maximo || 260;
    let lista = [];
    return {
      // tipo: "humo", "chispa", "trozo" o "luz". color: "r,g,b"
      lanzar: function (p) {
        const sobra = (calidad < 1 || reducido) && Math.random() < 0.55;
        if (sobra || lista.length >= tope) return;
        p.max = p.vida = p.vida || 30;
        p.vx = p.vx || 0; p.vy = p.vy || 0;
        p.tam = p.tam || 3; p.giro = Math.random() * TAU; p.vg = (Math.random() - 0.5) * 0.4;
        lista.push(p);
      },
      explotar: function (x, y, cuantas, rgb, fuerza, tipo, extra) {
        for (let i = 0; i < cuantas; i++) {
          const a = Math.random() * TAU, v = fuerza * (0.25 + Math.random() * 0.9);
          this.lanzar(Object.assign({ tipo: tipo || "chispa", x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, color: rgb, vida: 18 + Math.random() * 26, tam: 1.5 + Math.random() * 2.5, roce: 0.94 }, extra));
        }
      },
      actualizar: function (dt) {
        for (const p of lista) {
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.gravedad) p.vy += p.gravedad * dt;
          if (p.roce) { const k = Math.pow(p.roce, dt); p.vx *= k; p.vy *= k; }
          p.giro += p.vg * dt;
          p.vida -= dt;
        }
        if (lista.length) lista = lista.filter(function (p) { return p.vida > 0; });
      },
      dibujar: function (ctx) {
        ctx.save();
        for (const p of lista) {
          const f = p.vida / p.max;
          if (p.tipo === "humo") {
            ctx.globalAlpha = f * (p.alfa || 0.35);
            ctx.fillStyle = "rgb(" + p.color + ")";
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.tam * (1 + (1 - f) * 2.2), 0, TAU);
            ctx.fill();
          } else if (p.tipo === "trozo") {
            ctx.globalAlpha = Math.min(1, f * 2);
            ctx.fillStyle = "rgb(" + p.color + ")";
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.giro);
            ctx.fillRect(-p.tam / 2, -p.tam / 2, p.tam, p.tam * 0.7);
            ctx.restore();
          } else if (p.tipo === "luz") {
            ctx.globalAlpha = 1;
            luz(ctx, p.x, p.y, p.tam * (0.4 + f * 0.6), p.color, f);
          } else {
            ctx.globalAlpha = Math.min(1, f * 1.6);
            ctx.globalCompositeOperation = "lighter";
            ctx.strokeStyle = "rgb(" + p.color + ")";
            ctx.lineWidth = p.tam * (0.4 + f * 0.6);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - p.vx * 2.4, p.y - p.vy * 2.4);
            ctx.stroke();
            ctx.globalCompositeOperation = "source-over";
          }
        }
        ctx.restore();
      },
      vaciar: function () { lista = []; },
      cuantas: function () { return lista.length; },
    };
  }

  /* ---------- Textos que saltan ---------- */
  function textos() {
    let lista = [];
    return {
      decir: function (x, y, texto, color, tam) {
        lista.forEach(function (t) { if (Math.abs(t.y - y) < 20 && Math.abs(t.x - x) < 90) t.y -= Math.max(22, t.tam * 1.1); }); // que no se pisen
        lista.push({ x: x, y: y, texto: texto, color: color || "#ffb020", tam: tam || 17, t: 0 });
      },
      actualizar: function (dt) {
        for (const t of lista) { t.t += dt; t.y -= 0.55 * dt; }
        if (lista.length) lista = lista.filter(function (t) { return t.t < 62; });
      },
      dibujar: function (ctx, ancho) {
        if (!lista.length) return;
        ctx.save();
        ctx.textAlign = "center";
        ctx.lineJoin = "round";
        for (const t of lista) {
          const entra = Math.min(1, t.t / 9);
          const escala = reducido ? 1 : 0.5 + 0.5 * (1 + 2.7 * Math.pow(entra - 1, 3) + 1.7 * Math.pow(entra - 1, 2)); // con rebote
          ctx.font = "900 " + t.tam + "px 'Exo 2', sans-serif";
          const medio = ctx.measureText(t.texto).width / 2 + 6;
          const x = ancho ? Math.max(medio, Math.min(ancho - medio, t.x)) : t.x; // que no se corte en el borde
          ctx.save();
          ctx.globalAlpha = Math.min(1, (62 - t.t) / 18);
          ctx.translate(x, t.y);
          ctx.scale(escala, escala);
          ctx.strokeStyle = "rgba(6,5,20,.85)";
          ctx.lineWidth = 5;
          ctx.strokeText(t.texto, 0, 0);
          ctx.fillStyle = t.color;
          ctx.fillText(t.texto, 0, 0);
          ctx.restore();
        }
        ctx.restore();
      },
      vaciar: function () { lista = []; },
    };
  }

  /* ---------- Sacudida de cámara ---------- */
  function temblor() {
    let fuerza = 0;
    return {
      dar: function (f) { if (!reducido) fuerza = Math.max(fuerza, f); },
      aplicar: function (ctx, dt) {
        if (fuerza < 0.3) { fuerza = 0; return; }
        ctx.translate((Math.random() - 0.5) * fuerza, (Math.random() - 0.5) * fuerza);
        fuerza *= Math.pow(0.88, dt);
      },
    };
  }

  /* ---------- Botón de pausa encima del tablero ---------- */
  function botonPausa(alPulsar) {
    const zona = document.querySelector(".zona-lienzo");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "vida-pausa";
    b.setAttribute("aria-label", "Pausa");
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>';
    b.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
    b.addEventListener("click", function (e) { e.stopPropagation(); b.blur(); alPulsar(); });
    zona.appendChild(b);
    return b;
  }

  /* ---------- Pantalla final: resultado, datos y botón ---------- */
  function quitarFinal(cartel) {
    cartel.classList.remove("vida-final");
    cartel.querySelectorAll(".vida-datos, .vida-otra, .vida-nota").forEach(function (e) { e.remove(); });
  }
  // o = { datos: [["Metros", 120], …], nota: "Te faltan…", boton: "Jugar otra vez", alPulsar: fn }
  function final(cartel, o) {
    quitarFinal(cartel);
    cartel.classList.add("vida-final");
    const caja = document.createElement("div");
    caja.className = "vida-datos";
    (o.datos || []).forEach(function (d) {
      const c = document.createElement("div");
      const v = document.createElement("strong");
      const e = document.createElement("span");
      v.textContent = d[1];
      e.textContent = d[0];
      c.append(v, e);
      caja.appendChild(c);
    });
    if (o.datos && o.datos.length) cartel.appendChild(caja);
    if (o.nota) {
      const n = document.createElement("div");
      n.className = "vida-nota";
      n.textContent = o.nota;
      cartel.appendChild(n);
    }
    const b = document.createElement("button");
    b.type = "button";
    b.className = "vida-otra";
    b.textContent = o.boton || "Jugar otra vez";
    // El toque lo recoge el cartel entero; esto es para teclado y lectores de pantalla
    b.addEventListener("click", function (e) { e.stopPropagation(); if (o.alPulsar) o.alPulsar(); });
    cartel.appendChild(b);
  }

  function textura(ancho, alto, fn, escala) { return "url(" + dibujo(ancho, alto, fn, escala).c.toDataURL("image/png") + ")"; }

  function estrellas(el, cuantas, total) {
    el.classList.add("vida-estrellas");
    el.innerHTML = "";
    for (let i = 0; i < (total || 3); i++) {
      const e = document.createElement("i");
      e.textContent = "★";
      if (i < cuantas) e.className = "si";
      e.style.setProperty("--orden", i);
      el.appendChild(e);
    }
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", cuantas + "/" + (total || 3) + " ★");
  }

  // Si el resultado no cabe en la pantalla, se baja hasta él
  function aLaVista(el) {
    const c = el.getBoundingClientRect();
    if (c.bottom > innerHeight || c.top < 0) el.scrollIntoView({ block: "end", behavior: reducido ? "auto" : "smooth" });
  }

  /* ---------- Reloj con pausa ---------- */
  // Mientras está en pausa el cartel tapa el tablero (así no se puede pensar con el reloj parado)
  function reloj(boton, cartel, cada) {
    let id = null, pausado = false;
    cartel.classList.add("cartel", "vida-parado", "oculto");
    cartel.innerHTML = "<p>Pausa</p><small>Toca para seguir</small>";
    function pintar() {
      boton.disabled = id === null && !pausado;
      boton.setAttribute("aria-pressed", pausado);
      cartel.classList.toggle("oculto", !pausado);
    }
    function parar() { clearInterval(id); id = null; }
    function andar() { parar(); id = setInterval(function () { if (!document.hidden) cada(); }, 1000); } // si no miras, se para
    function cambiar() {
      if (pausado) { pausado = false; andar(); }
      else if (id !== null) { parar(); pausado = true; }
      else return;
      Efectos.sonido("clic");
      pintar();
    }
    boton.addEventListener("click", function () { boton.blur(); cambiar(); });
    cartel.addEventListener("click", cambiar);
    document.addEventListener("keydown", function (e) {
      if (e.key.toLowerCase() === "p" && !e.ctrlKey && !e.metaKey && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) cambiar();
    });
    pintar();
    return {
      empezar: function () { if (id === null && !pausado) { andar(); pintar(); } },
      parar: function () { parar(); pausado = false; pintar(); },
      get pausado() { return pausado; },
      get andando() { return id !== null; },
    };
  }

  return {
    textura: textura, estrellas: estrellas, aLaVista: aLaVista, reloj: reloj,
    lienzo: lienzo, dibujo: dibujo, poner: poner, luz: luz, grano: grano, azar: azar, redondo: redondo, tono: tono, css: css,
    particulas: particulas, textos: textos, temblor: temblor, botonPausa: botonPausa, final: final, quitarFinal: quitarFinal,
    medir: medir, reducido: reducido,
    get calidad() { return calidad; },
  };
})();
