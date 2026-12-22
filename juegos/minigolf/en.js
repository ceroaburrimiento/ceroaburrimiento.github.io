Idioma.agregar({
  "Minigolf": "Mini Golf",
  "Hoyo": "Hole", "hoyo": "hole", "Golpes": "Strokes", "Par": "Par", "Récord": "Best", "Jugador": "Player", "Tú": "You",
  "Arrastra hacia atrás desde la bola y suelta para tirar": "Drag back from the ball and release to shoot",
  "Campo de minigolf": "Mini golf course",
  "¿Cuántos jugáis?": "How many players?",
  "Con amigos, os pasáis el móvil: cada uno juega el hoyo entero y luego le toca al siguiente.": "With friends, pass the phone: each player plays the whole hole, then it's the next one's turn.",
  "Tarjeta": "Scorecard", "Nueva partida": "New game", "Cerrar": "Close",
  "Cuanto más estires, más fuerte. Cuidado con el agua (+1 golpe), la arena frena y las flechas empujan la bola.": "The further you pull, the harder the shot. Watch out for water (+1 stroke); sand slows you down and arrows push the ball.",
  "Máximo 8 golpes por hoyo. Dos campos de 9 hoyos, cada uno con su ranking.": "Max 8 strokes per hole. Two 9-hole courses, each with its own ranking.",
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
  "Hay 18 hoyos en dos campos: el Clásico, con molinos, agua, arena y rampas, y el Cósmico, con rebotadores y portales. Juega solo o con hasta 4 amigos pasándoos el móvil.": "There are 18 holes on two courses: Classic, with windmills, water, sand and slopes, and Cosmic, with bumpers and portals. Play solo or with up to 4 friends passing the phone."
});

// Dos campos, estrellas y consejos
Idioma.agregar({
  "Clásico": "Classic",
  "Cósmico": "Cosmic",
  "Elige campo y jugadores": "Choose course and players",
  "Arrastra atrás y suelta": "Drag back and release",
  "Pasa el molino a tiempo": "Time it past the windmill",
  "El agua cuesta 1 golpe más": "Water costs 1 extra stroke",
  "Las flechas empujan la bola": "Arrows push the ball",
  "Espera a que se abra el hueco": "Wait for the gap",
  "Los rebotadores lanzan la bola": "Bumpers launch the ball",
  "El portal te lleva al otro lado": "The portal takes you across",
  "Flechas: apuntar · Espacio: tirar": "Arrows: aim · Space: shoot",
  "¡Tienes todas las estrellas de este campo! ⭐": "You have every star on this course! ⭐"
}, [
  [/^Te faltan estrellas en: (.+)$/, "You're missing stars on: $1"],
]);
