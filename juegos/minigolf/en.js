Idioma.agregar({
  "Minigolf": "Mini Golf",
  "Hoyo": "Hole", "hoyo": "hole", "Golpes": "Strokes", "Par": "Par", "Récord": "Best", "Jugador": "Player", "Tú": "You",
  "Arrastra hacia atrás desde la bola y suelta para tirar": "Drag back from the ball and release to shoot",
  "Campo de minigolf": "Mini golf course",
  "¿Cuántos jugáis?": "How many players?",
  "Con amigos, os pasáis el móvil: cada uno juega el hoyo entero y luego le toca al siguiente.": "With friends, pass the phone: each player plays the whole hole, then it's the next one's turn.",
  "Tarjeta": "Scorecard", "Nueva partida": "New game", "Cerrar": "Close",
  "Cuanto más estires, más fuerte. Cuidado con el agua (+1 golpe), la arena frena y las flechas empujan la bola.": "The further you pull, the harder the shot. Watch out for water (+1 stroke); sand slows you down and arrows push the ball.",
  "Máximo 8 golpes por hoyo. 9 hoyos, par 28.": "Max 8 strokes per hole. 9 holes, par 28.",
  "💦 ¡Al agua! +1 golpe": "💦 In the water! +1 stroke",
  "¡HOYO EN UNO! 🏆": "HOLE IN ONE! 🏆", "¡Eagle! 🦅": "Eagle! 🦅", "¡Birdie! 🐦": "Birdie! 🐦", "Par 👍": "Par 👍", "Bogey": "Bogey",
  "¡Nuevo récord! 🏆": "New record! 🏆",
}, [
  [/^Máximo de golpes: te apuntas (\d+)$/, "Stroke limit: you score $1"],
  [/^(.+) · (\d+) golpes?$/, function (r, n) { return Idioma.t(r) + " · " + n + (n === "1" ? " stroke" : " strokes"); }],
  [/^(\d+) golpes \(par (\d+)\)(.*)$/, function (n, p, r) { return n + " strokes (par " + p + ")" + (r ? "\n" + Idioma.t(r.trim()) : ""); }],
  [/^¡Empate! (\d+) golpes$/, "It's a tie! $1 strokes"],
  [/^¡Gana el jugador (\d+)!$/, "Player $1 wins!"],
  [/^(\d+) golpes$/, "$1 strokes"],
  [/^Player (\d+): hole (\d+) · par (\d+)$/, "Player $1: hole $2 · par $3"],
]);

// Texto para Google (título y «Cómo se juega»)
Idioma.agregar({
  "Minigolf online gratis": "Free online Mini Golf",
  "Arrastra hacia atrás desde la bola, como un tirachinas, y suelta para tirar: cuanto más estires, más fuerte. Mete la bola en el hoyo con los menos golpes posibles.": "Drag back from the ball like a slingshot and let go to shoot: the further you pull, the harder the shot. Sink the ball in as few strokes as you can.",
  "Hay 9 hoyos con molinos, agua, arena, rampas y bloques que se mueven. Juega solo o con hasta 4 amigos pasándoos el móvil.": "There are 9 holes with windmills, water, sand, slopes and moving blocks. Play solo or with up to 4 friends passing the phone."
});
