Idioma.agregar({
  "Velocidad": "Vitesse",
  "Tablero de Snake": "Plateau de Snake",
  "Pulsa para empezar": "Touche pour commencer",
  "Ordenador: flechas o WASD · Móvil: desliza el dedo": "Ordinateur : flèches ou WASD · Mobile : glisse ton doigt",
  "Controles": "Commandes", "Arriba": "Haut", "Izquierda": "Gauche", "Pausa": "Pause", "Derecha": "Droite", "Abajo": "Bas",
  "¡Has llenado el tablero! 🏆": "Tu as rempli le plateau ! 🏆",
  "¡Fin!": "Fin !",
  "puntos": "points",
  "¡Nuevo récord!": "Nouveau record !",
  "Snake online gratis": "Snake en ligne gratuit (jeu du serpent)",
  "Se juega con las flechas o WASD, deslizando el dedo o con la cruceta de la pantalla. Si vas a chocar, la casilla brilla en rojo para avisarte.": "Se joue avec les flèches ou WASD, en glissant le doigt ou avec la croix à l'écran. Si tu vas te cogner, la case brille en rouge pour te prévenir.",
});

// Snake revivido (dic 2026): paisajes, frutas especiales y pantalla final
Idioma.agregar({
  "Guía a la serpiente para que coma manzanas. Cada manzana suma un punto, la hace más larga y un poco más rápida. La manzana de oro vale 3 y la mora te acorta la cola. Pierdes si chocas con la pared o con tu propia cola.": "Guide le serpent pour qu'il mange des pommes. Chaque pomme rapporte un point, l'allonge et l'accélère un peu. La pomme d'or vaut 3 points et la mûre raccourcit ta queue. Tu perds si tu touches le mur ou ta propre queue.",
  "Manzana de oro: +3 puntos · Mora: te acorta la cola": "Pomme d'or : +3 points · Mûre : raccourcit ta queue",
  "Jardín": "Jardin",
  "Desierto": "Désert",
  "Nieve": "Neige",
  "Volcán": "Volcan",
  "Espacio": "Espace",
  "¡Récord superado!": "Record battu !",
  "¡Oro! +3": "Or ! +3",
  "¡Más corta!": "Plus court !",
  "Frutas": "Fruits",
  "Largo": "Longueur"
}, [
  [/^¡Casi! Te han faltado (\d+) puntos$/, "Presque ! Il te manquait $1 points"],
  [/^Con (\d+) puntos llegas a: (.+)$/, "Prochain paysage à $1 points : $2"],
]);
