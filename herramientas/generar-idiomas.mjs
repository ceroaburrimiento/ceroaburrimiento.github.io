// =========================================================
// GENERAR LAS PÁGINAS DE CADA IDIOMA (/en/, /pt/, /fr/…)
// Uso (con la web abierta en http://localhost:8765 y Google Chrome instalado):
//   node herramientas/generar-idiomas.mjs en pt fr
// Abre cada página en Chrome con ese idioma, traduce el HTML original con los
// mismos diccionarios que usa la web (Idioma.t) y guarda una copia ya traducida
// en /en/…, /pt/… para que Google la vea. También pone en todas las páginas
// los enlaces «hreflang» y rehace sitemap.xml.
// Vuelve a ejecutarlo cada vez que cambies textos o añadas páginas.
// =========================================================
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const WEB = "https://ceroaburrimiento.github.io";
const LOCAL = "http://localhost:8765";
const LENGUAS = process.argv.slice(2);
if (!LENGUAS.length) { console.log("Di los idiomas: node herramientas/generar-idiomas.mjs en pt"); process.exit(1); }
const TODAS = ["es", ...LENGUAS];

// Páginas que se traducen
// Sin la web abierta no se puede traducir: se avisa antes de tocar nada
try { if (!(await fetch(LOCAL + "/index.html")).ok) throw 0; } catch { console.log("No encuentro la web en " + LOCAL + ". Ábrela y vuelve a probar (no se ha cambiado nada)."); process.exit(1); }

const paginas = ["index.html", "logros/index.html"];
for (const d of readdirSync(join(RAIZ, "juegos")).sort()) if (existsSync(join(RAIZ, "juegos", d, "index.html"))) paginas.push(`juegos/${d}/index.html`);
for (const d of readdirSync(RAIZ).sort()) if (d.startsWith("juegos-") && existsSync(join(RAIZ, d, "index.html"))) paginas.push(`${d}/index.html`);

const carpeta = (p) => "/" + p.replace(/index\.html$/, ""); // "juegos/snake/index.html" → "/juegos/snake/"

// 1) Enlaces hreflang escritos en las páginas en español
function bloqueIdiomas(p) {
  const c = carpeta(p);
  return "<!-- idiomas -->" + TODAS.map((l) => `<link rel="alternate" hreflang="${l}" href="${WEB}${l === "es" ? "" : "/" + l}${c}">`).join("") +
    `<link rel="alternate" hreflang="x-default" href="${WEB}${c}"><!-- /idiomas -->`;
}
for (const p of paginas) {
  const f = join(RAIZ, p);
  let h = readFileSync(f, "utf8").replace(/\n?\s*<!-- idiomas -->[\s\S]*?<!-- \/idiomas -->/, "");
  if (/<link rel="canonical"[^>]*>/.test(h)) h = h.replace(/(<link rel="canonical"[^>]*>)/, `$1\n  ${bloqueIdiomas(p)}`);
  writeFileSync(f, h);
}

// 2) Chrome sin ventana (uno por idioma, los tres a la vez)
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
async function abrirChrome(puerto) {
const perfil = join(tmpdir(), "perfil-generar-idiomas-" + puerto);
rmSync(perfil, { recursive: true, force: true });
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--remote-debugging-port=" + puerto, "--user-data-dir=" + perfil, "--no-first-run", "--mute-audio", "about:blank"], { stdio: "ignore" });
let info; for (let i = 0; i < 50 && !info; i++) { await esperar(200); try { info = await (await fetch(`http://127.0.0.1:${puerto}/json/list`)).json(); } catch {} }
const ws = new WebSocket(info.find((x) => x.type === "page").webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener("open", r));
let n = 0; const pend = new Map();
ws.addEventListener("message", (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d.result || d.error); pend.delete(d.id); } });
const cdp = (method, params = {}) => new Promise((ok) => { const id = ++n; pend.set(id, ok); ws.send(JSON.stringify({ id, method, params })); });
await cdp("Runtime.enable"); await cdp("Page.enable");
return { cdp, cerrar: () => { ws.close(); chrome.kill(); } };
}

// Lo que se ejecuta dentro de la página (ya cargada en el idioma L)
const DESCRIPCIONES = JSON.parse(readFileSync(join(RAIZ, "herramientas", "descripciones.json"), "utf8"));
const traductor = (L, P, WEB) => `(async () => {
  const L = ${JSON.stringify(L)}, P = ${JSON.stringify(P)}, WEB = ${JSON.stringify(WEB)};
  const DESC = ${JSON.stringify(DESCRIPCIONES)};
  const t = (v) => (DESC[v] && DESC[v][L]) || Idioma.t(v);
  const titulo = (v) => { const x = t(v); if (x !== v || v.indexOf(" · ") < 0) return x; return v.split(" · ").map(t).join(" · "); };
  const fuente = await (await fetch("/" + P, { cache: "no-store" })).text();
  const doc = new DOMParser().parseFromString(fuente, "text/html");
  const ATR = ["aria-label", "title", "placeholder", "alt"];
  (function recorrer(nodo) {
    if (nodo.nodeType === 3) { const x = t(nodo.data); if (x !== nodo.data) nodo.data = x; return; }
    if (nodo.nodeType !== 1 || nodo.nodeName === "SCRIPT" || nodo.nodeName === "STYLE") return;
    ATR.forEach((a) => { const v = nodo.getAttribute(a); if (v) nodo.setAttribute(a, t(v)); });
    for (let h = nodo.firstChild; h; h = h.nextSibling) recorrer(h);
  })(doc.body);
  const carpeta = "/" + P.replace(/index\\.html$/, "");
  const aqui = WEB + "/" + L + carpeta;
  doc.documentElement.lang = L;
  // el título sale del archivo: algunos juegos cambian document.title al arrancar
  const original0 = doc.title, traducido = titulo(original0);
  doc.title = traducido !== original0 ? traducido : document.title;
  doc.querySelectorAll('meta[name="description"], meta[property="og:description"]').forEach((m) => m.content = t(m.content));
  doc.querySelectorAll('meta[property="og:title"]').forEach((m) => m.content = doc.title);
  doc.querySelectorAll('meta[property="og:url"], link[rel="canonical"]').forEach((m) => m[m.tagName === "META" ? "content" : "href"] = aqui);
  // <base>: los archivos (css, js, imágenes) se siguen cogiendo de la página original
  const base = doc.createElement("base"); base.href = carpeta;
  const charset = doc.querySelector("meta[charset]");
  charset ? charset.after(base) : doc.head.prepend(base);
  // Enlaces escritos en la página → a la versión en este idioma
  const original = new URL(WEB + "/" + P);
  doc.querySelectorAll("a[href]").forEach((a) => {
    const h = a.getAttribute("href");
    if (/^(#|[a-z]+:)/i.test(h)) return;
    const u = new URL(h, original);
    if (/(\\/|\\.html)$/.test(u.pathname)) a.setAttribute("href", "/" + L + u.pathname + u.search + u.hash);
  });
  // Datos para Google (JSON-LD)
  doc.querySelectorAll('script[type="application/ld+json"]').forEach((s) => {
    const cambiar = (o) => {
      if (Array.isArray(o)) return o.forEach(cambiar);
      if (!o || typeof o !== "object") return;
      for (const k in o) {
        if ((k === "name" || k === "description" || k === "alternateName") && typeof o[k] === "string") o[k] = titulo(o[k]);
        else if ((k === "url" || k === "item") && typeof o[k] === "string" && o[k].startsWith(WEB + "/") && !/\\.(jpg|png|svg)$/.test(o[k])) o[k] = WEB + "/" + L + o[k].slice(WEB.length);
        else if (k === "inLanguage" && typeof o[k] === "string") o[k] = L;
        else cambiar(o[k]);
      }
    };
    const d = JSON.parse(s.textContent); cambiar(d); s.textContent = JSON.stringify(d);
  });
  doc.querySelectorAll('script[type="speculationrules"]').forEach((s) => s.textContent = s.textContent.replace('"/juegos/*"', '"/' + L + '/juegos/*"'));
  return "<!DOCTYPE html>\\n" + doc.documentElement.outerHTML + "\\n";
})()`;

let hechas = 0;
await Promise.all(LENGUAS.map(async (L, k) => {
  const { cdp, cerrar } = await abrirChrome(9341 + k);
  rmSync(join(RAIZ, L), { recursive: true, force: true });
  for (const P of paginas) {
    await cdp("Page.navigate", { url: `${LOCAL}/${P}?idioma=${L}` });
    await esperar(1300);
    const r = await cdp("Runtime.evaluate", { expression: traductor(L, P, WEB), awaitPromise: true, returnByValue: true });
    if (!r.result || typeof r.result.value !== "string") { console.log("ERROR en", L, P, JSON.stringify(r).slice(0, 300)); continue; }
    const destino = join(RAIZ, L, P);
    mkdirSync(dirname(destino), { recursive: true });
    writeFileSync(destino, r.result.value);
    hechas++;
  }
  console.log(`${L}: ${paginas.length} páginas`);
  cerrar();
}));

// 3) sitemap.xml con todas las páginas en todos los idiomas (menos Logros, que no se indexa)
const enMapa = paginas.filter((p) => !p.startsWith("logros/"));
let mapa = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n';
for (const l of TODAS) for (const p of enMapa) {
  const c = carpeta(p);
  mapa += `  <url><loc>${WEB}${l === "es" ? "" : "/" + l}${c}</loc>` +
    TODAS.map((o) => `<xhtml:link rel="alternate" hreflang="${o}" href="${WEB}${o === "es" ? "" : "/" + o}${c}"/>`).join("") + "</url>\n";
}
writeFileSync(join(RAIZ, "sitemap.xml"), mapa + "</urlset>\n");
// Lo mismo en lista simple: Google no conseguía leer el .xml (dic 2026) y así tiene otra vía
writeFileSync(join(RAIZ, "sitemap.txt"), [...mapa.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]).join("\n") + "\n");
console.log(`Hecho: ${hechas} páginas traducidas y sitemap con ${enMapa.length * TODAS.length} direcciones.`);
