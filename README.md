# Cero Aburrimiento

Minijuegos gratis para matar el aburrimiento (30 juegos, en español e inglés).
Hecho solo con HTML, CSS y JavaScript. Funciona en móvil y ordenador.

## Cómo añadir un juego nuevo
1. Crea una carpeta en `juegos/nombre-del-juego/` con su `index.html`, `estilo.css` y `juego.js`.
2. Añade un bloque en `js/lista-juegos.js`. El menú crea la tarjeta solo.

## Idiomas (español / inglés)
- La web está escrita en español. `js/idioma.js` la traduce al inglés si la persona lo elige (botón ES/EN arriba).
- Cada juego tiene su archivo `en.js` con las frases en inglés. Si añades un texto nuevo a un juego, añade su traducción ahí.
- Para ver qué falta por traducir: abre el juego en inglés y escribe `Idioma.faltan` en la consola.

## Otras cosas
- `manifest.webmanifest` + `sw.js`: se puede instalar como app y jugar sin internet.
- `404.html`: página para enlaces rotos.
- `img/portada.jpg`: imagen que sale al compartir el enlace (WhatsApp, redes…).
- `js/logros.js` + `logros/`: medallas y récords. Para añadir un logro, mete una línea en `LISTA` (y su traducción abajo).

## Recursos gratis usados
- Iconos de los botones del menú: [Lucide](https://lucide.dev) (licencia ISC), copiados como SVG en `js/menu.js` (`LUCIDE`).
- Letra de los textos: Satoshi, de [Fontshare](https://www.fontshare.com) (gratis, también para uso comercial).
- Efectos inspirados en [Magic UI](https://magicui.design) (luz que recorre el borde de los juegos nuevos, números que cuentan en Logros) y [React Bits](https://reactbits.dev) (brillo del lema). Hechos a mano con CSS y JS, sin librerías.
