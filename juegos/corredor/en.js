Idioma.agregar({
  "Corredor": "Runner",
  "Metros": "Metres",
  "Velocidad": "Speed",
  "Ciudad del Corredor": "Runner city",
  "Toca para correr": "Tap to run",
  "Toca para saltar (mantén para saltar más) · Desliza abajo para agacharte": "Tap to jump (hold to jump higher) · Swipe down to duck",
  "Ordenador: espacio / ↑ salta, ↓ agacha": "Computer: space / ↑ jump, ↓ duck",
  "Agacharse": "Duck", "Agachar": "Duck", "Saltar": "Jump",
  "¡Justo! +5 m": "Just made it! +5 m",
  "¡Plaf!": "Splat!",
  "¡Nuevo récord!": "New best!",
});

// Texto para Google (título y «Cómo se juega»)
Idioma.agregar({
  "Corredor · juego de saltar obstáculos gratis": "Runner · free endless jumping game",
});

// Corredor revivido (dic 2026): chispas, escudo y pantalla final
Idioma.agregar({
  "Tu corredor cruza solo una ciudad de noche. Salta los pinchos, las cajas y las barreras, y agáchate para pasar por debajo de los drones.": "Your runner crosses a city at night all by itself. Jump over the spikes, crates and barriers, and duck under the drones.",
  "Toca o pulsa espacio para saltar (mantén para saltar más alto) y desliza hacia abajo para agacharte. Con 20 chispas ganas un escudo que aguanta un golpe. Cada vez va más rápido.": "Tap or press space to jump (hold to jump higher) and swipe down to duck. Collect 20 sparks to get a shield that takes one hit. It keeps getting faster.",
  "Coge 20 chispas y ganas un escudo que aguanta un golpe.": "Collect 20 sparks to get a shield that takes one hit.",
  "¡Récord superado!": "Record beaten!",
  "¡Escudo!": "Shield!",
  "¡Uf! Sin escudo": "Phew! Shield gone",
  "Escudo listo": "Shield ready",
  "Chispas": "Sparks",
  "Saltos justos": "Last-second jumps",
  "Récord (m)": "Best (m)"
}, [
  [/^Escudo (\d+\/\d+)$/, "Shield $1"],
  [/^¡Casi! Te han faltado (\d+) m$/, "So close! Just $1 m short"],
]);
