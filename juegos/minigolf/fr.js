Idioma.agregar({
  "Minigolf": "Minigolf",
  "Hoyo": "Trou", "hoyo": "trou", "Golpes": "Coups", "Par": "Par", "Récord": "Record", "Jugador": "Joueur", "Tú": "Toi",
  "Arrastra hacia atrás desde la bola y suelta para tirar": "Tire en arrière depuis la balle et relâche pour frapper",
  "Campo de minigolf": "Parcours de minigolf",
  "¿Cuántos jugáis?": "Combien de joueurs ?",
  "Con amigos, os pasáis el móvil: cada uno juega el hoyo entero y luego le toca al siguiente.": "Entre amis, passez-vous le téléphone : chacun joue le trou entier, puis c'est au suivant.",
  "Tarjeta": "Carte de score", "Nueva partida": "Nouvelle partie", "Cerrar": "Fermer",
  "Cuanto más estires, más fuerte. Cuidado con el agua (+1 golpe), la arena frena y las flechas empujan la bola.": "Plus tu tires, plus c'est fort. Attention à l'eau (+1 coup) ; le sable freine et les flèches poussent la balle.",
  "Máximo 8 golpes por hoyo. Dos campos de 9 hoyos, cada uno con su ranking.": "8 coups maximum par trou. Deux parcours de 9 trous, chacun avec son classement.",
  "💦 ¡Al agua! +1 golpe": "💦 À l'eau ! +1 coup",
  "¡HOYO EN UNO! 🏆": "TROU EN UN ! 🏆", "¡Eagle! 🦅": "Eagle ! 🦅", "¡Birdie! 🐦": "Birdie ! 🐦", "Par 👍": "Par 👍", "Bogey": "Bogey",
  "¡Nuevo récord! 🏆": "Nouveau record ! 🏆",
  "Minigolf online gratis": "Minigolf en ligne gratuit",
  "Arrastra hacia atrás desde la bola, como un tirachinas, y suelta para tirar: cuanto más estires, más fuerte. Mete la bola en el hoyo con los menos golpes posibles.": "Tire en arrière depuis la balle, comme un lance-pierre, et relâche pour frapper : plus tu tires, plus c'est fort. Mets la balle dans le trou en un minimum de coups.",
  "Hay 18 hoyos en dos campos: el Clásico, con molinos, agua, arena y rampas, y el Cósmico, con rebotadores y portales. Juega solo o con hasta 4 amigos pasándoos el móvil.": "Il y a 18 trous sur deux parcours : le Classique, avec moulins, eau, sable et pentes, et le Cosmique, avec bumpers et portails. Joue seul ou avec jusqu'à 4 amis en vous passant le téléphone.",
}, [
  [/^Máximo de golpes: te apuntas (\d+)$/, "Limite de coups : tu marques $1"],
  [/^(.+) · (\d+) golpes?$/, function (r, n) { return Idioma.t(r) + " · " + n + (n === "1" ? " coup" : " coups"); }],
  [/^(\d+) golpes \(par (\d+)\)(.*)$/, function (n, p, r) { return n + " coups (par " + p + ")" + (r ? "\n" + Idioma.t(r.trim()) : ""); }],
  [/^¡Empate! (\d+) golpes$/, "Égalité ! $1 coups"],
  [/^¡Gana el jugador (\d+)!$/, "Le joueur $1 gagne !"],
  [/^(\d+) golpes$/, "$1 coups"],
]);

// Dos campos, estrellas y consejos
Idioma.agregar({
  "Clásico": "Classique",
  "Cósmico": "Cosmique",
  "Elige campo y jugadores": "Choisis parcours et joueurs",
  "Arrastra atrás y suelta": "Tire en arrière et relâche",
  "Pasa el molino a tiempo": "Passe le moulin au bon moment",
  "El agua cuesta 1 golpe más": "L'eau coûte 1 coup de plus",
  "Las flechas empujan la bola": "Les flèches poussent la balle",
  "Espera a que se abra el hueco": "Attends que le passage s'ouvre",
  "Los rebotadores lanzan la bola": "Les bumpers relancent la balle",
  "El portal te lleva al otro lado": "Le portail mène de l'autre côté",
  "Flechas: apuntar · Espacio: tirar": "Flèches : viser · Espace : tirer",
  "¡Tienes todas las estrellas de este campo! ⭐": "Tu as toutes les étoiles de ce parcours ! ⭐"
}, [
  [/^Te faltan estrellas en: (.+)$/, "Il te manque des étoiles aux trous : $1"],
]);
