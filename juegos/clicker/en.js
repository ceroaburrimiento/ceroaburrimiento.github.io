Idioma.agregar({
  "Fábrica de chispas": "Spark Factory",
  "Chispas": "Sparks", "Por segundo": "Per second", "por segundo": "per second", "Por toque": "Per tap",
  "Toca el núcleo para fabricar chispas": "Tap the core to make sparks",
  "Núcleo: toca para fabricar chispas": "Core: tap to make sparks",
  "Estrella de bonus": "Bonus star",
  "Tienda": "Shop", "Cuántos comprar": "How many to buy",
  "Empezar de cero": "Start over",
  "Las chispas se siguen fabricando aunque cierres la web (hasta 8 horas).": "Sparks keep being made even if you close the site (up to 8 hours).",
  "De vez en cuando aparece una ⭐: tócala rápido para ganar un turbo. Teclado: Espacio para tocar": "Now and then a ⭐ appears: tap it fast for a turbo. Keyboard: Space to tap",
  "Dedo turbo": "Turbo finger", "Gato aburrido": "Bored cat", "Consola retro": "Retro console", "Robot ayudante": "Helper robot",
  "Taller de neón": "Neon workshop", "Cañón láser": "Laser cannon", "Satélite": "Satellite", "Portal cuántico": "Quantum portal",
  "Doble toque": "Double tap", "Cada toque vale el doble": "Each tap is worth double",
  "Dedos de acero": "Steel fingers", "Los dedos turbo fabrican el doble": "Turbo fingers make double",
  "Pescado premium": "Premium fish", "Los gatos fabrican el doble": "Cats make double",
  "Toque eléctrico": "Electric tap",
  "Cartucho dorado": "Golden cartridge", "Las consolas fabrican el doble": "Consoles make double",
  "Chispas brillantes": "Shiny sparks", "Todo fabrica un 50 % más": "Everything makes 50% more",
  "Pilas infinitas": "Endless batteries", "Los robots fabrican el doble": "Robots make double",
  "Mano de neón": "Neon hand", "Cada toque suma un 5 % de lo que fabricas por segundo": "Each tap adds 5% of your per-second production",
  "Neón de colores": "Coloured neon", "Los talleres fabrican el doble": "Workshops make double",
  "Chispas estelares": "Stellar sparks",
  "Lentes perfectas": "Perfect lenses", "Los cañones láser fabrican el doble": "Laser cannons make double",
  "Antena gigante": "Giant antenna", "Los satélites fabrican el doble": "Satellites make double",
  "⭐ ¡TURBO x5 durante 20 segundos!": "⭐ TURBO x5 for 20 seconds!",
  "¡Bienvenido de nuevo a la fábrica!": "Welcome back to the factory!",
  "Fábrica nueva. ¡A tocar!": "Brand new factory. Start tapping!",
  "¿Seguro que quieres empezar de cero? Perderás tus chispas y tus máquinas (el récord total se queda).": "Are you sure you want to start over? You'll lose your sparks and machines (your all-time record stays).",
}, [
  [/^⭐ ¡Estrella! \+(.+) chispas$/, "⭐ Star! +$1 sparks"],
  [/^⚡ TURBO x5 · (\d+) s$/, "⚡ TURBO x5 · $1 s"],
  [/^Mientras no estabas \((.+)\) tus máquinas fabricaron (.+) chispas 💤$/, "While you were away ($1) your machines made $2 sparks 💤"],
  [/^(.+) ⚡ · Fábrica de chispas$/, "$1 ⚡ · Spark Factory"],
  [/^✨ (.+): (.+)$/, function (a, b) { return "✨ " + Idioma.t(a) + ": " + Idioma.t(b); }],
  [/^(.+): (.+)$/, function (a, b) { return Idioma.t(a) + ": " + Idioma.t(b); }],
  [/^(.+) × (\d+)$/, function (a, n) { return Idioma.t(a) + " × " + n; }],
]);

// Texto para Google (título y «Cómo se juega»)
Idioma.agregar({
  "Fábrica de chispas · juego clicker gratis": "Spark Factory · free idle clicker game",
  "Toca el núcleo para fabricar chispas y gástalas en máquinas que fabrican solas: dedos turbo, gatos aburridos, robots y hasta portales cuánticos.": "Tap the core to make sparks and spend them on machines that make sparks for you: turbo fingers, bored cats, robots and even quantum portals.",
  "Tu fábrica sigue trabajando aunque cierres la web, hasta 8 horas. Si aparece una estrella, tócala para conseguir un turbo.": "Your factory keeps working even when the site is closed, for up to 8 hours. If a star appears, tap it for a turbo."
});

// Revivido (dic 2026)
Idioma.agregar({
  "Cada máquina que compras aparece en el taller. Al subir de nivel, el núcleo cambia de color. Y a veces salta un toque de suerte que vale por diez.": "Every machine you buy shows up in the workshop. When you level up, the core changes colour. And now and then a lucky tap is worth ten.",
}, [
  [/^Nivel (\d+) · faltan (.+) chispas para el nivel (\d+)$/, "Level $1 · $2 sparks to level $3"],
  [/^🏭 ¡Fábrica de nivel (\d+)! El núcleo cambia de color$/, "🏭 Level $1 factory! The core changes colour"],
]);
