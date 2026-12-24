/* =========================================================
   RANKING MUNDIAL
   - Las puntuaciones se envían a un formulario de Google y se leen
     de la hoja publicada (CSV). Gratis, sin servidor.
   - Solo apodos: se filtran palabrotas y nombres raros.
   - La hoja publicada tarda unos minutos en actualizarse: mientras,
     tu puntuación se enseña igual en tu ranking.
   - Dos listas: «Esta semana» (empieza de cero cada lunes, hora de
     España) y «Siempre». La semana sale de la fecha de cada fila.
   Uso: <section id="ranking"> en la página y Ranking.mostrar(juego, puntos)
   ========================================================= */
const Ranking = (function () {
  const FORM = "https://docs.google.com/forms/d/e/1FAIpQLSd6sy_0R5W6bcCzPa2NX39kFhUeoNkiTiqqHoaBbl5jjELsLw/formResponse";
  // En el servidor local (pruebas) no se envía nada a la hoja de verdad
  const LOCAL = /^(localhost|127\.|192\.168\.|10\.|\[::1\])/.test(location.hostname);
  function mandarAHoja(opciones) { return LOCAL ? Promise.resolve() : fetch(FORM, opciones); }
  const CAMPOS = { juego: "entry.474783488", nombre: "entry.1830180211", puntos: "entry.378339186" };
  const HOJA = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRZmbK9o9nBcwXrvQnkTWgOlTSgUE4FbmX_jvEPf835lVO8QOFOH66I6LmQfHMT1OtwOg9mEuHtqjY0/pub?output=csv";
  const MAXIMO = { "cuanto-cuesta": 1000, "adivina-bandera": 610, "mas-alto-mas-bajo": 200, "circulo-perfecto": 999, "un-minuto": 1000,
    snake: 397, esquiva: 50000, reflejos: 890, corredor: 50000, carriles: 50000, rompebloques: 500000, encaja: 1000000, minigolf: 191, "minigolf-cosmico": 191, "mayor-menor": 60, chispa: 200000, pausa: 30000 }; // más que esto es trampa
  // Rankings de un solo día (el reto de hoy de Chispa): «chispa-dia-20810»
  const deUnDia = function (j) { return /^(chispa|karts)-dia-\d+$/.test(j || ""); };
  // Karts guarda tiempos «al revés» (60000 menos las centésimas): menos tiempo, más puntos. Más rápido que esto es trampa
  const KARTS = { ciudad: 80, minigolf: 85, mesa: 72, espacio: 85 };
  function topeKarts(j) { const m = /^karts-([a-z]+)/.exec(j || ""); return m ? 60000 - (KARTS[m[1]] || 72) * 100 : 0; }
  const L = typeof Idioma !== "undefined" ? Idioma.codigo : "es";
  const T = {
    es: { titulo: "🏆 Ranking mundial", flota: "Sube tu récord al ranking", vacio: "Nadie todavía. ¡Sé el primero!", cargando: "Cargando…", error: "No se ha podido cargar el ranking", apodo: "Tu apodo", subir: "Subir mi puntuación", aviso: "Pon un apodo, no tu nombre real.", malo: "Ese apodo no vale. Prueba con otro.", espera: "Espera un momento antes de volver a subir.", enviado: "¡Subido! Aparecerá para todos en unos minutos.", tu: "tú", tus: "Tus puntos" },
    en: { titulo: "🏆 World ranking", flota: "Submit your best score", vacio: "Nobody yet. Be the first!", cargando: "Loading…", error: "Couldn't load the ranking", apodo: "Your nickname", subir: "Submit my score", aviso: "Use a nickname, not your real name.", malo: "That nickname isn't allowed. Try another.", espera: "Wait a moment before submitting again.", enviado: "Submitted! Everyone will see it in a few minutes.", tu: "you", tus: "Your score" },
    pt: { titulo: "🏆 Ranking mundial", flota: "Envie seu recorde", vacio: "Ninguém ainda. Seja o primeiro!", cargando: "Carregando…", error: "Não foi possível carregar o ranking", apodo: "Seu apelido", subir: "Enviar minha pontuação", aviso: "Use um apelido, não seu nome real.", malo: "Esse apelido não vale. Tente outro.", espera: "Espere um pouco antes de enviar de novo.", enviado: "Enviado! Todos vão ver em alguns minutos.", tu: "você", tus: "Seus pontos" },
    fr: { titulo: "🏆 Classement mondial", flota: "Envoie ton record", vacio: "Personne pour l'instant. Sois le premier !", cargando: "Chargement…", error: "Impossible de charger le classement", apodo: "Ton pseudo", subir: "Envoyer mon score", aviso: "Mets un pseudo, pas ton vrai nom.", malo: "Ce pseudo n'est pas accepté. Essaie un autre.", espera: "Attends un peu avant de renvoyer.", enviado: "Envoyé ! Tout le monde le verra dans quelques minutes.", tu: "toi", tus: "Ton score" },
  }[L] || null;
  const tx = T || {};
  const S = {
    es: { sem: "Esta semana", siempre: "Siempre", vacio: "Nadie esta semana. ¡El nº 1 está libre!", batir: "Marca a batir esta semana:", primero: "¡Vas primero esta semana! 🔥", quedan: "Empieza de cero en $1 días", manana: "Último día: mañana empieza de cero", pasada: "Campeón de la semana pasada:", campeones: "🏆 Campeones de la semana", libre: "Nº 1 libre", record: "Récord:", batirHoy: "Marca a batir hoy:", primeroHoy: "¡Vas primero hoy! 🔥", otroHoy: "Mañana sale otro reto y empieza de cero" },
    en: { sem: "This week", siempre: "All time", vacio: "Nobody this week. The top spot is open!", batir: "Score to beat this week:", primero: "You're first this week! 🔥", quedan: "Resets in $1 days", manana: "Last day: it resets tomorrow", pasada: "Last week's champion:", campeones: "🏆 Champions of the week", libre: "Top spot open", record: "Record:", batirHoy: "Score to beat today:", primeroHoy: "You're first today! 🔥", otroHoy: "Tomorrow there's a new challenge and it resets" },
    pt: { sem: "Esta semana", siempre: "Sempre", vacio: "Ninguém esta semana. O 1º lugar está livre!", batir: "Marca a bater esta semana:", primero: "Você está em primeiro esta semana! 🔥", quedan: "Recomeça em $1 dias", manana: "Último dia: amanhã recomeça", pasada: "Campeão da semana passada:", campeones: "🏆 Campeões da semana", libre: "1º lugar livre", record: "Recorde:", batirHoy: "Marca a bater hoje:", primeroHoy: "Você está em primeiro hoje! 🔥", otroHoy: "Amanhã tem outro desafio e recomeça do zero" },
    fr: { sem: "Cette semaine", siempre: "Toujours", vacio: "Personne cette semaine. La 1re place est libre !", batir: "Score à battre cette semaine :", primero: "Tu es en tête cette semaine ! 🔥", quedan: "Remise à zéro dans $1 jours", manana: "Dernier jour : remise à zéro demain", pasada: "Champion de la semaine dernière :", campeones: "🏆 Champions de la semaine", libre: "1re place libre", record: "Record :", batirHoy: "Score à battre aujourd'hui :", primeroHoy: "Tu es en tête aujourd'hui ! 🔥", otroHoy: "Demain, nouveau défi et remise à zéro" },
  }[L] || {};
  // Semanas: cada una se llama por su lunes. La hoja usa la hora de España.
  const DIA = 864e5;
  function lunes(a, m, d) { const t = Date.UTC(a, m - 1, d); return t - ((new Date(t).getUTCDay() + 6) % 7) * DIA; }
  function hoy() {
    try {
      const f = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()).split("-").map(Number);
      if (f.length === 3 && f[0] > 2000) return f;
    } catch (e) {}
    const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()];
  }
  function estaSemana() { const h = hoy(); return lunes(h[0], h[1], h[2]); }
  function diasQuedan() { const h = hoy(); return 7 - Math.round((Date.UTC(h[0], h[1] - 1, h[2]) - estaSemana()) / DIA); }
  // «21/12/2026 2:21:16» → el lunes de esa semana
  function semanaDe(texto) { const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(texto || ""); return m ? lunes(+m[3], +m[2], +m[1]) : 0; }
  // Cómo se enseñan los puntos de cada juego (el círculo guarda décimas: 943 = 94,3%)
  const FORMATO = {
    "circulo-perfecto": function (p) { return (p / 10).toLocaleString(L === "en" ? "en-GB" : L, { minimumFractionDigits: 1 }) + "%"; },
    // un minuto: 1000 = clavado; cada punto menos es una centésima de error
    "un-minuto": function (p) { return "±" + ((1000 - p) / 100).toLocaleString(L === "en" ? "en-GB" : L, { minimumFractionDigits: 2 }) + " s"; },
  };
  const num = function (x, dec) { return x.toLocaleString(L === "en" ? "en-GB" : L, { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 }); };
  const GOLPES = { es: " golpes", en: " strokes", pt: " tacadas", fr: " coups" }[L] || "";
  // En estos dos gana el número más bajo: se guardan «al revés» para que el más alto sea el mejor
  FORMATO.reflejos = function (p) { return (1000 - p) + " ms"; };
  FORMATO.minigolf = function (p) { return (200 - p) + GOLPES; };
  FORMATO["minigolf-cosmico"] = FORMATO.minigolf;
  FORMATO.carriles = function (p) { return num(p / 100, 2) + " km"; };
  FORMATO.corredor = function (p) { return num(p) + " m"; };
  // En los juegos de reintentar rápido no se mueve la pantalla: sale un botón arriba
  const RAPIDOS = ["snake", "esquiva", "reflejos", "corredor", "carriles", "rompebloques", "encaja", "minigolf", "minigolf-cosmico", "mayor-menor", "chispa", "pausa"];
  const ver = function (j, p) {
    if (/^karts-/.test(j)) { const c = 60000 - p; return Math.floor(c / 6000) + ":" + (c % 6000 / 100).toFixed(2).padStart(5, "0"); }
    return FORMATO[j] ? FORMATO[j](p) : p;
  };
  // RIVALES DE LA CASA: tres personajes de la web para que la tabla no salga vacía.
  // Van marcados con 🤖 y no gastan puesto: el nº 1 es siempre de una persona. No se
  // envían a la hoja ni salen en la portada, y se van solos cuando hay gente (5 personas).
  const CASA = { // puntos del difícil, el medio y el fácil
    "cuanto-cuesta": [800, 600, 350], "adivina-bandera": [300, 160, 60], "mas-alto-mas-bajo": [15, 8, 3], "circulo-perfecto": [960, 900, 800], "un-minuto": [920, 700, 200],
    snake: [100, 50, 20], esquiva: [900, 500, 200], reflejos: [770, 710, 620], corredor: [1500, 700, 250], carriles: [400, 200, 80], rompebloques: [4000, 1800, 600],
    encaja: [6000, 2500, 700], minigolf: [174, 167, 158], "minigolf-cosmico": [172, 164, 155], "mayor-menor": [12, 7, 3], chispa: [4000, 1800, 700], pausa: [2500, 1100, 400],
  };
  const TC = {
    es: { n: ["Chispa", "El Aburrimiento", "Un bostezo"], nota: "🤖 Rivales de la casa: no son personas.", libre: "¡El nº 1 está libre!", gana: "¡Has ganado a $1! 🎉" },
    en: { n: ["Spark", "Boredom", "A yawn"], nota: "🤖 House rivals: not real people.", libre: "The top spot is open!", gana: "You beat $1! 🎉" },
    pt: { n: ["Faísca", "O Tédio", "Um bocejo"], nota: "🤖 Rivais da casa: não são pessoas.", libre: "O 1º lugar está livre!", gana: "Você venceu $1! 🎉" },
    fr: { n: ["Étincelle", "L'Ennui", "Un bâillement"], nota: "🤖 Rivaux maison : pas de vraies personnes.", libre: "La 1re place est libre !", gana: "Tu as battu $1 ! 🎉" },
  }[L] || null;
  const TIEMPOS = { ciudad: [93, 97, 103], minigolf: [102, 107, 114], mesa: [87, 91, 96], espacio: [103, 110, 118] }; // karts: los de las medallas de contrarreloj (oro, plata, bronce)
  function rivales(juego) {
    const m = /^karts-([a-z]+)/.exec(juego), p = CASA[juego] || (/^chispa-dia-/.test(juego) ? [1800, 1200, 600] : m && TIEMPOS[m[1]] ? TIEMPOS[m[1]].map(function (t) { return 60000 - Math.round(t * 100); }) : null);
    return p && TC ? p.map(function (x, i) { return { n: TC.n[i], p: x, casa: true }; }) : [];
  }
  // Palabras que no se aceptan en un apodo (sin tildes; también con números: p0ll4).
  // DENTRO: no valen ni pegadas a otras. ENTERAS: cortas, solo si van sueltas (Penélope, Conor o Dickens sí valen).
  const DENTRO = ["puta", "puto", "mierda", "polla", "cabron", "maricon", "follar", "joder", "zorra", "hitler", "fuck", "bitch", "nigga", "nigger", "faggot", "dickhead", "pussy", "porno", "bullshit", "shithead", "motherf", "caralho", "buceta", "connard", "salope", "encule", "retrasad", "subnormal", "gilipoll", "idiota", "imbecil", "kkk", "pedofil", "violador", "violacion"];
  const ENTERAS = ["pene", "cono", "marica", "folla", "nazi", "neonazi", "shit", "shitty", "cunt", "fag", "dick", "cock", "porn", "sex", "sexo", "sexy", "rape", "rapist", "violar", "porra", "merda", "merde", "pute", "bite", "mongol", "mongolo", "mongolico", "mongolica", "pedo"];
  // Palabras normales que llevan un taco dentro
  const NORMALES = /^((com|dis|im|am)put[ao]|(re|di|de)puta(?=(do|dos|da|das|cion|ciones)$))/;
  const sinAdornos = function (s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };
  const letras = function (s) { return sinAdornos(s).replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e").replace(/4|@/g, "a").replace(/5|\$/g, "s").replace(/7/g, "t").replace(/[^a-z]/g, ""); };
  function limpio(nombre) {
    const partes = nombre.split(/[ _.\-]+/).filter(Boolean);
    // Cada palabra: tal cual, sin los números de los lados (sexo69), separada por mayúsculas (SoySexy) y todo junto (s e x o)
    const sueltas = [nombre].concat(partes, partes.map(function (p) { return p.replace(/^\d+|\d+$/g, ""); }), nombre.replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2").split(/[ _.\-\d]+/)).map(letras);
    if (sueltas.some(function (p) { return ENTERAS.indexOf(p) >= 0 || (p !== "porras" && ENTERAS.indexOf(p.replace(/s$/, "")) >= 0); })) return false;
    const junto = partes.map(function (p) { return letras(p).replace(NORMALES, "-"); }).join("");
    return !DENTRO.some(function (p) { return junto.indexOf(p) >= 0; });
  }
  function valido(nombre) { return /^[\p{L}\p{N}][\p{L}\p{N} _.\-]{1,13}$/u.test(nombre) && limpio(nombre); }

  // CSV sencillo (con comillas)
  function filas(csv) {
    const out = []; let fila = [], campo = "", comillas = false;
    for (let i = 0; i < csv.length; i++) {
      const c = csv[i];
      if (comillas) { if (c === '"' && csv[i + 1] === '"') { campo += '"'; i++; } else if (c === '"') comillas = false; else campo += c; }
      else if (c === '"') comillas = true;
      else if (c === ",") { fila.push(campo); campo = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && csv[i + 1] === "\n") i++; fila.push(campo); out.push(fila); fila = []; campo = ""; }
      else campo += c;
    }
    if (campo || fila.length) { fila.push(campo); out.push(fila); }
    return out;
  }
  // Mejor puntuación de cada apodo, de mayor a menor (con «semana», solo las de esa semana)
  function mejores(datos, juego, semana) {
    const max = topeKarts(juego) || (deUnDia(juego) ? 2750 : MAXIMO[juego] || 1e9), porNombre = {};
    datos.slice(1).forEach(function (f) {
      if (f[1] !== juego || (semana && semanaDe(f[0]) !== semana)) return;
      const nombre = (f[2] || "").trim(), p = Math.floor(Number(f[3]));
      if (!valido(nombre) || !(p >= 0) || p > max) return;
      const k = nombre.toLowerCase();
      if (!porNombre[k] || porNombre[k].p < p) porNombre[k] = { n: nombre, p: p };
    });
    return Object.keys(porNombre).map(function (k) { return porNombre[k]; }).sort(function (a, b) { return b.p - a.p; });
  }

  const caja = document.getElementById("ranking");
  let lista = null, listaSemana = null, campeonPasado = null, juegoActual = null, vista = "sem", etiqueta = "";
  const guardado = function (j) { try { return JSON.parse(localStorage.getItem("ranking-mio-" + j)) || null; } catch (e) { return null; } };
  // Lo mejor que has subido esta semana (el lunes deja de contar)
  const guardadoSemana = function (j) { try { const g = JSON.parse(localStorage.getItem("ranking-sem-" + j)); return g && g.s === estaSemana() ? g : null; } catch (e) { return null; } };

  function pintar(juego, extra) {
    if (!caja) return;
    const diario = deUnDia(juego), semanal = vista === "sem" && !diario;
    let datos = ((semanal ? listaSemana : lista) || []).slice();
    const mio = semanal ? guardadoSemana(juego) : guardado(juego);
    // Lo que acabas de subir todavía no está en la hoja publicada: se añade aquí
    if (mio && !datos.some(function (d) { return d.n.toLowerCase() === mio.n.toLowerCase() && d.p >= mio.p; })) {
      datos = datos.filter(function (d) { return d.n.toLowerCase() !== mio.n.toLowerCase(); }).concat([mio]).sort(function (a, b) { return b.p - a.p; });
    }
    const top = datos.slice(0, 10);
    // Con 5 personas ya no hacen falta; con menos, solo los que falten hasta 5
    const casa = lista ? rivales(juego).slice(0, Math.max(0, 5 - datos.length)) : [];
    const tabla = top.concat(casa).sort(function (a, b) { return b.p - a.p; });
    let puesto = -1;
    const ol = tabla.length
      ? "<ol>" + tabla.map(function (d) {
          if (d.casa) return '<li class="casa"><span class="pos">🤖</span><span class="nom" translate="no"></span><b>' + ver(juego, d.p) + "</b></li>";
          const i = ++puesto, yo = mio && d.n.toLowerCase() === mio.n.toLowerCase();
          return '<li class="' + (yo ? "yo" : "") + '"><span class="pos">' + (i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1) + '</span><span class="nom" translate="no"></span><b>' + ver(juego, d.p) + "</b></li>";
        }).join("") + "</ol>"
      : '<p class="vacio">' + (lista ? (semanal ? S.vacio : tx.vacio) : lista === false ? tx.error : tx.cargando) + "</p>";
    // Pestañas, marca a batir, campeón de la semana pasada y días que quedan
    const pestanas = diario ? "" : '<div class="ranking-vistas">' + [["sem", S.sem], ["todo", S.siempre]].map(function (v) {
      return '<button type="button" data-vista="' + v[0] + '" aria-pressed="' + (vista === v[0]) + '">' + v[1] + "</button>";
    }).join("") + "</div>";
    let pie = "";
    const ganado = casa.find(function (c) { return puntosPendientes >= c.p; }); // el más difícil al que has ganado en esta partida
    const avisoCasa = casa.length ? (ganado && puntosPendientes ? '<p class="ranking-ganado"></p>' : !top.length ? '<p class="ranking-batir">' + TC.libre + "</p>" : "") + '<p class="ranking-quedan">' + TC.nota + "</p>" : "";
    if (semanal && lista) {
      const voyPrimero = mio && top.length && top[0].n.toLowerCase() === mio.n.toLowerCase();
      if (top.length) pie += '<p class="ranking-batir">' + (voyPrimero ? S.primero : S.batir + " <b>" + ver(juego, top[0].p) + "</b>") + "</p>";
      if (campeonPasado) pie += '<p class="ranking-pasada">👑 ' + S.pasada + " <b translate=\"no\"></b></p>";
      const q = diasQuedan();
      pie += '<p class="ranking-quedan">' + (q > 1 ? S.quedan.replace("$1", q) : S.manana) + "</p>";
    }
    if (diario && lista) pie = (top.length ? '<p class="ranking-batir">' + (mio && top[0].n.toLowerCase() === mio.n.toLowerCase() ? S.primeroHoy : S.batirHoy + " <b>" + ver(juego, top[0].p) + "</b>") + "</p>" : "") + '<p class="ranking-quedan">' + S.otroHoy + "</p>";
    caja.innerHTML = "<h2>" + tx.titulo + (etiqueta ? " · " + etiqueta : "") + "</h2>" + pestanas + ol + avisoCasa + pie + (extra || "");
    if (caja.querySelector(".ranking-ganado")) caja.querySelector(".ranking-ganado").textContent = TC.gana.replace("$1", ganado.n).replace(" a El ", " al ");
    const pasada = caja.querySelector(".ranking-pasada b");
    if (pasada) pasada.textContent = campeonPasado.n;
    caja.querySelectorAll("[data-vista]").forEach(function (b) {
      b.addEventListener("click", function () {
        vista = b.dataset.vista;
        pintar(juego, extra);
        caja.querySelector('[data-vista="' + vista + '"]').focus({ preventScroll: true });
      });
    });
    // Los apodos se ponen como texto (nunca como HTML)
    caja.querySelectorAll("li .nom").forEach(function (el, i) { el.textContent = tabla[i].n + (!tabla[i].casa && mio && tabla[i].n.toLowerCase() === mio.n.toLowerCase() ? " (" + tx.tu + ")" : ""); });
    const f = caja.querySelector("form");
    if (f) {
      f.apodo.value = escrito || localStorage.getItem("ranking-apodo") || "";
      f.apodo.addEventListener("input", function () { escrito = f.apodo.value; });
      f.addEventListener("submit", enviar);
    }
  }
  let escrito = "";
  function cargar(juego) {
    juegoActual = juego;
    pintar(juego);
    fetch(HOJA + "&t=" + Math.floor(Date.now() / 60000), { cache: "no-store" })
      .then(function (r) { return r.text(); })
      .then(function (csv) {
        if (juego !== juegoActual) return; // mientras cargaba se ha elegido otro ranking
        const datos = filas(csv);
        lista = mejores(datos, juego);
        listaSemana = mejores(datos, juego, estaSemana());
        campeonPasado = mejores(datos, juego, estaSemana() - 7 * DIA)[0] || null;
        pintar(juego, formulario);
      })
      .catch(function () { if (juego !== juegoActual) return; lista = false; pintar(juego, formulario); });
  }
  // Juegos con más de un ranking (los dos campos de Minigolf): cambia el que se enseña
  function elegir(juego, nombre) {
    if (!caja || !T) return;
    etiqueta = nombre || "";
    if (juego === juegoActual) { if (lista !== null) pintar(juego, formulario); return; }
    lista = listaSemana = campeonPasado = puntosPendientes = null;
    formulario = "";
    quitarAviso();
    cargar(juego);
  }

  let formulario = "", puntosPendientes = null;
  function mostrar(juego, puntos, callado) { // callado: solo el formulario, sin aviso ni mover la página
    if (!caja || !T) return;
    puntosPendientes = puntos;
    // Se puede subir si mejora lo tuyo de esta semana, aunque no sea tu récord de siempre
    const mio = guardadoSemana(juego);
    formulario = puntos > 0 && (!mio || puntos > mio.p)
      ? '<form class="subir-ranking"><p class="tus">' + tx.tus + ": <b>" + ver(juego, puntos) + '</b></p><div class="fila-ranking"><input name="apodo" maxlength="14" autocomplete="nickname" placeholder="' + tx.apodo + '" required><button class="boton">' + tx.subir + '</button></div><small class="aviso-ranking">' + tx.aviso + "</small></form>"
      : "";
    pintar(juego, formulario);
    if (callado) return;
    if (deUnDia(juego) || RAPIDOS.indexOf(juego) >= 0) { if (formulario) avisar(juego, puntos); return; }
    caja.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  // Botón flotante «Sube tu récord»: se quita solo al volver a jugar
  let flotante = null;
  function quitarAviso() { if (flotante) { flotante.remove(); flotante = null; } }
  function avisar(juego, puntos) {
    quitarAviso();
    flotante = document.createElement("button");
    flotante.type = "button";
    flotante.className = "boton ranking-flotante";
    flotante.textContent = "🏆 " + tx.flota + " (" + ver(juego, puntos) + ")";
    const este = flotante;
    este.addEventListener("click", function () {
      quitarAviso();
      caja.scrollIntoView({ behavior: "smooth", block: "center" });
      const campo = caja.querySelector("input");
      if (campo) campo.focus({ preventScroll: true });
    });
    document.body.appendChild(este);
    setTimeout(function () { if (flotante === este) quitarAviso(); }, 12000);
  }
  // Al tocar el juego otra vez, el aviso se quita: no tapa el marcador
  document.addEventListener("pointerdown", function (e) {
    if (flotante && e.target.closest && e.target.closest(".cartel, .aviso, .zona-lienzo, .zona-juego, .botones-tactiles, .cruceta, main button") && !e.target.closest("#ranking")) quitarAviso();
  });
  document.addEventListener("keydown", function (e) { if (flotante && (e.key === " " || e.key === "Enter" || e.key.indexOf("Arrow") === 0) && e.target !== flotante) quitarAviso(); });
  // Al escribir el apodo, las teclas no deben mover el juego
  if (caja) ["keydown", "keyup"].forEach(function (e) { caja.addEventListener(e, function (ev) { ev.stopPropagation(); }); });
  function enviar(e) {
    e.preventDefault();
    const f = e.target, aviso = f.querySelector(".aviso-ranking");
    const nombre = f.apodo.value.trim().replace(/\s+/g, " ");
    if (!valido(nombre)) { aviso.textContent = tx.malo; return; }
    const ahora = Date.now(), antes = Number(localStorage.getItem("ranking-ultimo")) || 0;
    if (ahora - antes < 20000) { aviso.textContent = tx.espera; return; }
    localStorage.setItem("ranking-ultimo", ahora);
    localStorage.setItem("ranking-apodo", nombre);
    const datos = new URLSearchParams();
    datos.append(CAMPOS.juego, juegoActual);
    datos.append(CAMPOS.nombre, nombre);
    datos.append(CAMPOS.puntos, String(puntosPendientes));
    mandarAHoja({ method: "POST", mode: "no-cors", body: datos }).catch(function () {});
    const siempre = guardado(juegoActual);
    if (!siempre || puntosPendientes > siempre.p) localStorage.setItem("ranking-mio-" + juegoActual, JSON.stringify({ n: nombre, p: puntosPendientes }));
    localStorage.setItem("ranking-sem-" + juegoActual, JSON.stringify({ n: nombre, p: puntosPendientes, s: estaSemana() }));
    vista = "sem";
    if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "ranking-" + juegoActual, event: true });
    formulario = '<p class="aviso-ranking ok">' + tx.enviado + "</p>";
    pintar(juegoActual, formulario);
    if (typeof Efectos !== "undefined") Efectos.sonido("poder");
  }

  // Al abrir la página ya se ve el ranking
  const carpeta = (location.pathname.split("/juegos/")[1] || "").split("/")[0];
  if (caja && T && MAXIMO[carpeta] && carpeta !== "chispa") cargar(carpeta);

  // Ranking de países: cuántas partidas ha dado cada país (sin apodos)
  const TP = { es: "🌍 Países que más juegan", en: "🌍 Countries playing the most", pt: "🌍 Países que mais jogam", fr: "🌍 Pays qui jouent le plus" }[L] || "🌍";
  const TPART = { es: " partidas", en: " games", pt: " partidas", fr: " parties" }[L] || "";
  let cuentas = null;
  function pintarPaises(juego, nombres, mio) {
    if (!caja) return;
    const c = Object.assign({}, cuentas || {});
    const extra = JSON.parse(localStorage.getItem("paises-mio-" + juego) || "null");
    // Tu partida tarda unos minutos en salir en la hoja: se suma aquí mientras
    if (extra && Date.now() - extra.t < 10 * 60000 && ((cuentas || {})[extra.k] || 0) === extra.antes) c[extra.k] = (c[extra.k] || 0) + 1;
    const top = Object.keys(c).filter(function (k) { return nombres[k]; }).sort(function (a, b) { return c[b] - c[a]; }).slice(0, 10);
    caja.innerHTML = "<h2>" + TP + "</h2>" + (top.length ? "<ol>" + top.map(function (k, i) {
      return '<li class="' + (k === mio ? "yo" : "") + '"><span class="pos">' + (i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1) + '</span><span class="nom">' + nombres[k][0] + " " + nombres[k][1] + "</span><b>" + c[k] + TPART + "</b></li>";
    }).join("") + "</ol>" : '<p class="vacio">' + (cuentas ? tx.vacio : cuentas === false ? tx.error : tx.cargando) + "</p>");
  }
  function paises(juego, nombres, mio) {
    if (!caja || !T) return;
    if (mio) {
      const ahora = Date.now(), antes = Number(localStorage.getItem("paises-ultimo")) || 0;
      if (ahora - antes > 20000) {
        localStorage.setItem("paises-ultimo", ahora);
        const datos = new URLSearchParams();
        datos.append(CAMPOS.juego, juego); datos.append(CAMPOS.nombre, mio); datos.append(CAMPOS.puntos, "1");
        mandarAHoja({ method: "POST", mode: "no-cors", body: datos }).catch(function () {});
        localStorage.setItem("paises-mio-" + juego, JSON.stringify({ k: mio, t: ahora, antes: (cuentas || {})[mio] || 0 }));
      }
      return pintarPaises(juego, nombres, mio);
    }
    pintarPaises(juego, nombres);
    fetch(HOJA + "&t=" + Math.floor(Date.now() / 60000), { cache: "no-store" })
      .then(function (r) { return r.text(); })
      .then(function (csv) {
        cuentas = {};
        filas(csv).slice(1).forEach(function (f) { if (f[1] === juego && nombres[f[2]] && f[3] === "1") cuentas[f[2]] = (cuentas[f[2]] || 0) + 1; });
        pintarPaises(juego, nombres);
      })
      .catch(function () { cuentas = false; pintarPaises(juego, nombres); });
  }

  // Votos sin apodo (¿Qué prefieres?): votar(juego, clave) y contar(juego, cb) → { clave: votos }
  function votar(juego, clave) {
    const datos = new URLSearchParams();
    datos.append(CAMPOS.juego, juego); datos.append(CAMPOS.nombre, clave); datos.append(CAMPOS.puntos, "1");
    mandarAHoja({ method: "POST", mode: "no-cors", body: datos }).catch(function () {});
  }
  function contar(juego, cb) {
    fetch(HOJA + "&t=" + Math.floor(Date.now() / 60000), { cache: "no-store" })
      .then(function (r) { return r.text(); })
      .then(function (csv) {
        const c = {};
        filas(csv).slice(1).forEach(function (f) { if (f[1] === juego && f[3] === "1" && /^[a-z0-9-]{1,40}$/.test(f[2])) c[f[2]] = (c[f[2]] || 0) + 1; });
        cb(c);
      })
      .catch(function () { cb(null); });
  }

  // Tira de la portada: el nº 1 de esta semana en cada juego (o el récord a batir)
  function campeones() {
    const zona = document.getElementById("campeones");
    if (!zona || !T || typeof JUEGOS === "undefined") return;
    const orden = ["karts-ciudad", "chispa", "pausa", "snake", "reflejos", "circulo-perfecto", "adivina-bandera", "minigolf", "un-minuto", "esquiva", "encaja", "rompebloques", "corredor", "carriles", "cuanto-cuesta", "mas-alto-mas-bajo", "mayor-menor"];
    function poner(datos) {
      const filasDe = orden.map(function (id) {
        const j = JUEGOS.find(function (x) { return x.enlace.indexOf("juegos/" + id.replace(/^karts-.*/, "karts") + "/") === 0; });
        return j ? { id: id, j: j, uno: mejores(datos, id, estaSemana())[0], record: mejores(datos, id)[0] } : null;
      }).filter(Boolean).sort(function (x, y) { return (y.uno ? 2 : y.record ? 1 : 0) - (x.uno ? 2 : x.record ? 1 : 0); }); // primero los que ya tienen campeón
      zona.innerHTML = '<h2></h2><p class="campeones-quedan"></p><div class="campeones-tira"></div>';
      zona.querySelector("h2").textContent = S.campeones;
      const q = diasQuedan();
      zona.querySelector("p").textContent = q > 1 ? S.quedan.replace("$1", q) : S.manana;
      const tira = zona.querySelector(".campeones-tira");
      filasDe.forEach(function (f) {
        const a = document.createElement("a");
        a.href = f.j.enlace;
        const n = document.createElement("b"), q = document.createElement("span"), m = document.createElement("small");
        n.textContent = typeof Idioma !== "undefined" ? Idioma.t(f.j.nombre) : f.j.nombre;
        q.setAttribute("translate", "no");
        q.textContent = f.uno ? "🥇 " + f.uno.n : "👑 " + S.libre;
        m.textContent = f.uno ? ver(f.id, f.uno.p) : f.record ? S.record + " " + ver(f.id, f.record.p) : "";
        if (!f.uno) a.className = "libre";
        a.append(n, q);
        if (m.textContent) a.append(m);
        tira.appendChild(a);
      });
      zona.hidden = false;
    }
    fetch(HOJA + "&t=" + Math.floor(Date.now() / 60000), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (csv) { poner(filas(csv)); })
      .catch(function () {}); // sin internet no se enseña
  }
  if (document.getElementById("campeones")) window.addEventListener("load", campeones);

  return { hoy: hoy, mostrar: mostrar, elegir: elegir, valido: valido, paises: paises, votar: votar, contar: contar };
})();
