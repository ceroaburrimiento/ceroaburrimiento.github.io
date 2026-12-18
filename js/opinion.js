/* =========================================================
   BUZÓN DE OPINIONES
   Botón «💬 Opina» (en el pie del menú y debajo de «Reta a un amigo»
   en cada juego). Abre una ventanita: nota del 1 al 5 + texto opcional.
   Se envía a un Formulario de Google del dueño de la web.
   - Lo escrito nunca se muestra en la web (solo llega al formulario).
   - Como mucho 1 envío por minuto y 500 letras.
   ========================================================= */
(function () {
  if (window.Opinion) return;
  const FORM = "https://docs.google.com/forms/d/e/1FAIpQLSdk4unnpIqMr9wf-NrL8WJvGPPRjQRIaKOW8ZME3Y1jX_2XgQ/formResponse";
  const CAMPO_NOTA = "entry.878469338";
  const CAMPO_TEXTO = "entry.1779042006";
  const CAMPO_PAGINA = "entry.1532067255";
  const ESPERA = 60 * 1000;
  const MAX = 500;
  const CLAVE = "opinion-ultima";

  const TEXTOS = {
    es: ["💬 Opina", "¿Te gusta la web?", "¿Qué mejorarías o qué juego añadirías? (opcional)", "Enviar", "Cerrar", "¡Gracias! Lo leeremos 💜", "Espera un minuto antes de enviar otra 🙂", "Elige una carita primero", "No se ha podido enviar. Prueba más tarde."],
    en: ["💬 Feedback", "Do you like the site?", "What would you improve or which game would you add? (optional)", "Send", "Close", "Thanks! We'll read it 💜", "Wait a minute before sending another 🙂", "Pick a face first", "Couldn't send it. Try again later."],
    pt: ["💬 Opine", "Você gosta do site?", "O que você melhoraria ou que jogo adicionaria? (opcional)", "Enviar", "Fechar", "Obrigado! Vamos ler 💜", "Espere um minuto antes de enviar outra 🙂", "Escolha uma carinha primeiro", "Não foi possível enviar. Tente mais tarde."],
    fr: ["💬 Ton avis", "Tu aimes le site ?", "Qu'améliorerais-tu ou quel jeu ajouterais-tu ? (facultatif)", "Envoyer", "Fermer", "Merci ! On va le lire 💜", "Attends une minute avant d'en envoyer un autre 🙂", "Choisis d'abord un visage", "Envoi impossible. Réessaie plus tard."],
  };
  const lengua = typeof Idioma !== "undefined" && TEXTOS[Idioma.codigo] ? Idioma.codigo : "es";
  const T = TEXTOS[lengua];
  const CARAS = ["😕", "😐", "🙂", "😃", "😍"];

  const estilo = document.createElement("style");
  estilo.textContent =
    ".opinion-fondo{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:16px;background:rgba(5,5,15,.75);backdrop-filter:blur(4px)}" +
    ".opinion-caja{width:min(380px,100%);background:var(--fondo,#0a0a18);border:1px solid var(--cian,#33f0ff);border-radius:16px;padding:18px;box-shadow:0 0 30px rgba(51,240,255,.25);color:var(--texto,#eef0ff);font:inherit}" +
    ".opinion-caja h2{margin:0 0 12px;font-size:1.15rem;text-align:center}" +
    ".opinion-caras{display:flex;justify-content:space-between;gap:6px;margin-bottom:12px}" +
    ".opinion-caras button{flex:1;font-size:1.8rem;padding:6px 0;background:var(--panel,rgba(255,255,255,.05));border:2px solid transparent;border-radius:12px;cursor:pointer;filter:grayscale(.6);transition:transform .15s,filter .15s}" +
    ".opinion-caras button[aria-pressed=true]{border-color:var(--rosa,#ff3d8b);filter:none;transform:scale(1.1)}" +
    ".opinion-caja textarea{width:100%;box-sizing:border-box;min-height:90px;resize:vertical;background:var(--panel,rgba(255,255,255,.05));color:inherit;border:1px solid var(--borde,rgba(255,255,255,.1));border-radius:10px;padding:10px;font:inherit}" +
    ".opinion-pie{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}" +
    ".opinion-aviso{min-height:1.3em;margin:8px 0 0;font-size:.9rem;color:var(--texto-suave,#9aa0c8);text-align:center}" +
    ".boton-opinion{margin-top:8px}";
  document.head.appendChild(estilo);

  function abrir() {
    let nota = 0;
    const fondo = document.createElement("div");
    fondo.className = "opinion-fondo";
    const caja = document.createElement("div");
    caja.className = "opinion-caja";
    caja.setAttribute("role", "dialog");
    caja.setAttribute("aria-modal", "true");
    const titulo = document.createElement("h2");
    titulo.textContent = T[1];
    const caras = document.createElement("div");
    caras.className = "opinion-caras";
    CARAS.forEach(function (c, i) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = c;
      b.setAttribute("aria-label", String(i + 1) + "/5");
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () {
        nota = i + 1;
        caras.querySelectorAll("button").forEach(function (x, j) { x.setAttribute("aria-pressed", String(j === i)); });
      });
      caras.appendChild(b);
    });
    const texto = document.createElement("textarea");
    texto.maxLength = MAX;
    texto.placeholder = T[2];
    const aviso = document.createElement("p");
    aviso.className = "opinion-aviso";
    aviso.setAttribute("aria-live", "polite");
    const pie = document.createElement("div");
    pie.className = "opinion-pie";
    const cerrarB = document.createElement("button");
    cerrarB.type = "button";
    cerrarB.className = "boton secundario";
    cerrarB.textContent = T[4];
    const enviarB = document.createElement("button");
    enviarB.type = "button";
    enviarB.className = "boton";
    enviarB.textContent = T[3];
    pie.append(cerrarB, enviarB);
    caja.append(titulo, caras, texto, aviso, pie);
    fondo.appendChild(caja);
    document.body.appendChild(fondo);
    caras.querySelector("button").focus();

    function cerrar() { fondo.remove(); document.removeEventListener("keydown", tecla); }
    function tecla(e) { if (e.key === "Escape") cerrar(); }
    document.addEventListener("keydown", tecla);
    fondo.addEventListener("click", function (e) { if (e.target === fondo) cerrar(); });
    cerrarB.addEventListener("click", cerrar);

    enviarB.addEventListener("click", function () {
      if (!nota) { aviso.textContent = T[7]; return; }
      const ultima = Number(localStorage.getItem(CLAVE)) || 0;
      if (Date.now() - ultima < ESPERA) { aviso.textContent = T[6]; return; }
      const datos = new URLSearchParams();
      datos.set(CAMPO_NOTA, String(nota));
      datos.set(CAMPO_TEXTO, texto.value.trim().slice(0, MAX));
      datos.set(CAMPO_PAGINA, (location.pathname + " [" + lengua + "]").slice(0, 120));
      enviarB.disabled = true;
      fetch(FORM, { method: "POST", mode: "no-cors", body: datos })
        .then(function () {
          localStorage.setItem(CLAVE, String(Date.now()));
          if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: "opinion-" + nota, title: "Opinión " + nota + "/5", event: true });
          aviso.textContent = T[5];
          caras.remove(); texto.remove(); enviarB.remove();
          setTimeout(cerrar, 1800);
        })
        .catch(function () { aviso.textContent = T[8]; enviarB.disabled = false; });
    });
  }

  function boton(clase) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "boton secundario boton-opinion" + (clase ? " " + clase : "");
    b.textContent = T[0];
    b.addEventListener("click", abrir);
    return b;
  }

  // Dónde poner el botón: en el menú, tras «Pásale la web»; en un juego, tras «Reta a un amigo»
  function colocar() {
    const compartir = document.getElementById("compartir-web");
    const reto = document.querySelector(".reto-amigo");
    if (compartir) compartir.insertAdjacentElement("afterend", boton());
    else if (reto) reto.appendChild(boton());
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", colocar);
  else colocar();

  window.Opinion = { abrir: abrir };
})();
