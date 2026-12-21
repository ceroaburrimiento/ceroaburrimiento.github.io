/* =========================================================
   ¿QUÉ FAMOSO ERES?
   - Eliges futbolistas, cantantes o todos, y 10 preguntas.
   - 5 rasgos: E energía/fiesta, L liderazgo, T trabajo/constancia,
     C creatividad/estilo, S calma/cercanía. Cada respuesta puntúa
     algunos rasgos de 0 a 3; tu perfil es la media de cada rasgo.
   - Te toca el famoso cuyo perfil está más cerca del tuyo.
   - Fotos de Wikimedia Commons con licencia libre (crédito abajo).
   ========================================================= */
const LENGUAS = ["es", "en", "pt", "fr"]; // en este orden van los textos de cada lista
const VERSION = typeof Idioma !== "undefined" && LENGUAS.includes(Idioma.codigo) ? Idioma.codigo : "es";
const I = LENGUAS.indexOf(VERSION);
const $ = (id) => document.getElementById(id);
const CREDITOS = {"lionelmessi": ["Bryan Berlin", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Leo_Messi_Argentina_v_Egypt_7_July_2026-1.jpg"], "cristianoronal": ["Bryan Berlin", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Cristiano_Ronaldo_Croatia_v_Portugal_2_July_2026-075_(cropped).jpg"], "kylianmbapp": ["Bryan Berlin", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Kylian_Mbappe_France_v_Senegal_16_June_2026-391_(cropped).jpg"], "vinciusjnior": ["Bryan Berlin", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Vin%C3%ADcius_J%C3%BAnior_Brazil_V_Morocco_13_June_2026-207_(cropped).jpg"], "lamineyamal": ["Bryan Berlin", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Lamine_Yamal_France_v_Spain_7.24.26-142.jpg"], "erlinghaaland": ["Jahrenvisuals", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:Erling_Braut_Haaland_Norway.jpg"], "pedri": ["Bryan Berlin", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Pedri_France_v_Spain_7.24.26-245.jpg"], "judebellingham": ["Bryan Berlin", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Jude_Bellingham_England_v_Ghana_23_June_2026-061_(cropped).jpg"], "neymar": ["Bryan Berlin", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Neymar_Junior_Brazil_V_Morocco_13_June_2026-40.jpg"], "lukamodri": ["Bryan Berlin", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Luka_Modric_Croatia_v_Portugal_2_July_2026-055.jpg"], "badbunny": ["Toglenn", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Bad_Bunny_2019_by_Glenn_Francis_(cropped).jpg"], "shakira": ["Junta de Andalucía", "CC BY-SA 2.0", "https://commons.wikimedia.org/wiki/File:2023-11-16_Gala_de_los_Latin_Grammy,_03_(cropped)02.jpg"], "rosala": ["Jorge Jaramillo", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:27th_Latin_GRAMMY_Awards_-_Red_Carpet_0275_-_Rosal%C3%ADa_Vila_Tobella_(cropped_2).jpg"], "karolg": ["Junta de Andalucía", "CC BY-SA 2.0", "https://commons.wikimedia.org/wiki/File:2023-11-16_Gala_de_los_Latin_Grammy,_15.jpg"], "taylorswift": ["iHeartRadioCA", "CC BY 3.0", "https://commons.wikimedia.org/wiki/File:Taylor_Swift_at_the_2023_MTV_Video_Music_Awards_(3).png"], "dualipa": ["Harald Krichel", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Dua_Lipa-69798_(cropped).jpg"], "quevedo": ["Helly", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Quevedo2023hh.jpg"], "pesopluma": ["Villa Records México", "CC BY 3.0", "https://commons.wikimedia.org/wiki/File:Peso_Pluma,_performing_in_Monterrey_(2024-09-24)_(1).png"], "edsheeran": ["Number 10", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Ed_Sheeran_2022_(3x4_crop).jpg"]};

// id: [nombre, grupo, [E,L,T,C,S], [descripción es, en, pt, fr]]
const FAMOSOS = {
  lionelmessi: ["Lionel Messi", "futbol", [1, 1, 2, 3, 3], ["Genio tranquilo. No necesitas hacer ruido: hablas con lo que haces, y cuando te toca brillar, brillas.", "A quiet genius. You don't need to make noise: your actions speak, and when it's your moment, you shine.", "Gênio tranquilo. Você não precisa fazer barulho: fala com o que faz e, na hora de brilhar, brilha.", "Un génie tranquille. Pas besoin de faire du bruit : tes actes parlent, et quand c'est ton tour de briller, tu brilles."]],
  cristianoronal: ["Cristiano Ronaldo", "futbol", [2, 3, 3, 1, 1], ["Disciplina total. Te pones metas enormes y trabajas más que nadie hasta conseguirlas. ¡Siuuu!", "Total discipline. You set huge goals and outwork everyone until you get there.", "Disciplina total. Você cria metas enormes e trabalha mais que todos até conseguir. Siuuu!", "Discipline totale. Tu te fixes des buts énormes et tu travailles plus que tout le monde pour les atteindre. Siuuu !"]],
  kylianmbapp: ["Kylian Mbappé", "futbol", [2, 3, 2, 2, 1], ["Ambicioso y rapidísimo. Sabes lo que quieres y vas a por ello sin mirar atrás.", "Ambitious and lightning fast. You know what you want and go for it.", "Ambição e muita velocidade. Você sabe o que quer e vai atrás sem olhar para trás.", "De l'ambition et une vitesse folle. Tu sais ce que tu veux et tu fonces sans te retourner."]],
  vinciusjnior: ["Vinícius Júnior", "futbol", [3, 2, 1, 3, 1], ["Pura alegría. Juegas con pasión, celebras bailando y contagias energía a todo el mundo.", "Pure joy. You play with passion, celebrate dancing and give energy to everyone.", "Pura alegria. Você joga com paixão, comemora dançando e passa energia para todo mundo.", "Pure joie. Tu joues avec passion, tu fêtes tout en dansant et tu donnes de l'énergie à tout le monde."]],
  lamineyamal: ["Lamine Yamal", "futbol", [3, 1, 1, 3, 2], ["Talento descarado. Joven, creativo y sin miedo: haces cosas que a nadie más se le ocurren.", "Fearless talent. Young, creative and bold: you try things nobody else would.", "Talento ousado. Juventude, criatividade e nenhum medo: você faz coisas que ninguém mais imagina.", "Un talent culotté. Jeunesse, créativité et aucune peur : tu fais des choses auxquelles personne ne pense."]],
  erlinghaaland: ["Erling Haaland", "futbol", [2, 1, 3, 1, 2], ["Una máquina. Vas al grano, cumples siempre y, fuera del campo, eres de lo más sencillo.", "A machine. Straight to the point, always delivers, and super down-to-earth off the pitch.", "Uma máquina. Você vai direto ao ponto, sempre cumpre e, fora de campo, é pura simplicidade.", "Une machine. Tu vas droit au but, tu réponds toujours présent et, hors du terrain, tu restes simple."]],
  pedri: ["Pedri", "futbol", [1, 1, 2, 2, 3], ["Cerebro tranquilo. Piensas antes que nadie, nunca pierdes la calma y haces fácil lo difícil.", "A calm mind. You think one step ahead, never lose your cool and make the hard look easy.", "Mente tranquila. Você pensa antes de todos, nunca perde a calma e faz o difícil parecer fácil.", "Un esprit calme. Tu penses avant tout le monde, tu ne perds jamais ton sang-froid et tu rends simple ce qui est difficile."]],
  judebellingham: ["Jude Bellingham", "futbol", [2, 3, 2, 2, 2], ["Líder nato. Maduro, seguro de ti y con ganas de cargar con el equipo cuando hace falta.", "A born leader. Mature, confident and ready to carry the team when it matters.", "Liderança nata. Maturidade, confiança e vontade de carregar o time quando é preciso.", "Un leader-né. De la maturité, de l'assurance et l'envie de porter l'équipe quand il le faut."]],
  neymar: ["Neymar", "futbol", [3, 2, 0, 3, 1], ["Showman. Regates, fiestas y espectáculo: contigo nadie se aburre nunca.", "A showman. Tricks, parties and spectacle: nobody's ever bored around you.", "Showman. Dribles, festas e espetáculo: com você ninguém fica entediado.", "Le roi du show. Dribbles, fêtes et spectacle : avec toi, on ne s'ennuie jamais."]],
  lukamodri: ["Luka Modrić", "futbol", [1, 2, 3, 2, 3], ["Elegancia y constancia. El que nunca falla, el que todos respetan, año tras año.", "Elegance and consistency. The one who never fails, respected by everyone, year after year.", "Elegância e constância. Você nunca falha e todos respeitam isso, ano após ano.", "Élégance et constance. Tu ne déçois jamais et tout le monde te respecte, année après année."]],
  badbunny: ["Bad Bunny", "musica", [2, 2, 2, 3, 1], ["Rompes las reglas. Tienes un estilo propio y te da igual lo que digan: tú marcas la tendencia.", "You break the rules. Your own style, no matter what anyone says: you set the trend.", "Você quebra as regras. Tem estilo próprio e não liga para o que dizem: é você quem dita a moda.", "Tu casses les codes. Tu as ton propre style et tu te moques de ce qu'on dit : c'est toi qui lances la tendance."]],
  shakira: ["Shakira", "musica", [2, 2, 3, 2, 2], ["Luchadora incansable. Trabajas duro, te levantas siempre y lo conviertes todo en éxito.", "A tireless fighter. You work hard, always get back up and turn everything into a hit.", "Garra sem fim. Você trabalha duro, sempre se levanta e transforma tudo em sucesso.", "Une énergie inépuisable. Tu travailles dur, tu te relèves toujours et tu transformes tout en succès."]],
  rosala: ["Rosalía", "musica", [1, 2, 3, 3, 1], ["Artista perfeccionista. Mezclas cosas que nadie había mezclado y cuidas cada detalle.", "A perfectionist artist. You mix things nobody had mixed and care about every detail.", "Artista perfeccionista. Você mistura coisas que ninguém tinha misturado e cuida de cada detalhe.", "Artiste perfectionniste. Tu mélanges ce que personne n'avait mélangé et tu soignes chaque détail."]],
  karolg: ["Karol G", "musica", [3, 2, 2, 1, 3], ["Alegría y cercanía. Te encanta tu gente, la fiesta y que todo el mundo se sienta bien.", "Joy and warmth. You love your people, a good party and making everyone feel good.", "Alegria e carinho. Você ama a sua gente, a festa e que todo mundo se sinta bem.", "Joie et chaleur humaine. Tu adores tes proches, la fête et que tout le monde se sente bien."]],
  taylorswift: ["Taylor Swift", "musica", [1, 3, 3, 2, 3], ["Cerebro y corazón. Planificas cada paso, cuentas historias como nadie y cuidas a los tuyos.", "Brains and heart. You plan every step, tell stories like nobody else and care for your people.", "Cabeça e coração. Você planeja cada passo, conta histórias como ninguém e cuida dos seus.", "La tête et le cœur. Tu planifies chaque étape, tu racontes des histoires comme personne et tu prends soin des tiens."]],
  dualipa: ["Dua Lipa", "musica", [3, 2, 2, 1, 1], ["Elegancia en la pista de baile. Segura de ti, con estilo, y siempre lista para salir.", "Elegance on the dance floor. Confident, stylish and always ready to go out.", "Elegância na pista de dança. Confiança, estilo e vontade de sair a qualquer hora.", "L'élégance sur la piste de danse. De l'assurance, du style et toujours l'envie de sortir."]],
  quevedo: ["Quevedo", "musica", [1, 0, 2, 2, 2], ["Humilde y auténtico. No buscas ser el centro, pero cuando te escuchan, todo el mundo se queda.", "Humble and genuine. You don't seek the spotlight, but when people hear you, they stay.", "Humildade e autenticidade. Você não busca ser o centro, mas quando te ouvem, todo mundo fica.", "Humble et authentique. Tu ne cherches pas à être au centre, mais quand on t'écoute, tout le monde reste."]],
  pesopluma: ["Peso Pluma", "musica", [3, 2, 1, 2, 1], ["Atrevido y con flow. Llegas, lo revolucionas todo y te vas con estilo.", "Bold and with flow. You arrive, shake everything up and leave in style.", "Ousadia e flow. Você chega, revoluciona tudo e vai embora com estilo.", "De l'audace et du flow. Tu arrives, tu bouscules tout et tu repars avec style."]],
  edsheeran: ["Ed Sheeran", "musica", [1, 1, 2, 2, 3], ["Sencillo y cercano. Con una guitarra y buena gente ya eres feliz. Te quiere todo el mundo.", "Simple and warm. A guitar and good company is all you need. Everyone loves you.", "Simplicidade e carinho. Com um violão e gente boa você já é feliz. Todo mundo gosta de você.", "Simple et chaleureux. Une guitare et de bons amis suffisent à ton bonheur. Tout le monde t'aime."]],
};
// [emoji, [pregunta], [[[opción], {rasgo: valor}], ...]]
const PREGUNTAS = [
  ["🎉", ["Es viernes por la noche. ¿Qué haces?", "It's Friday night. What do you do?", "É sexta-feira à noite. O que você faz?", "C'est vendredi soir. Que fais-tu ?"], [[["Fiesta hasta que cierren", "Party till they close", "Festa até fechar", "La fête jusqu'à la fermeture"], { E: 3 }], [["Cena con los de siempre", "Dinner with my close friends", "Jantar com a turma de sempre", "Un dîner avec mes amis de toujours"], { E: 2, S: 3 }], [["Sofá, peli y manta", "Sofa, film and blanket", "Sofá, filme e cobertor", "Canapé, film et plaid"], { E: 0, S: 2 }], [["Entreno o trabajo en lo mío", "Train or work on my thing", "Treino ou trabalho nas minhas coisas", "Je m'entraîne ou je bosse sur mes projets"], { E: 1, T: 3 }]]],
  ["👥", ["En un trabajo en grupo, tú eres…", "In a group project, you're…", "Num trabalho em grupo, você é…", "Dans un travail de groupe, tu es…"], [[["El que manda y reparte", "The one in charge", "Quem manda e divide as tarefas", "Qui commande et répartit"], { L: 3 }], [["El de las ideas locas", "The one with crazy ideas", "Quem tem as ideias malucas", "Qui a les idées folles"], { C: 3, L: 1 }], [["El que lo hace todo bien y a tiempo", "The one who does it right and on time", "Quem faz tudo certo e no prazo", "Qui fait tout bien et à l'heure"], { T: 3, L: 1 }], [["El que mantiene la paz", "The peacekeeper", "Quem mantém a paz", "Qui maintient la paix"], { S: 3, L: 0 }]]],
  ["🏆", ["Ganas algo importante. ¿Cómo lo celebras?", "You win something big. How do you celebrate?", "Você ganha algo importante. Como comemora?", "Tu gagnes quelque chose d'important. Comment fêtes-tu ça ?"], [[["Bailando delante de todos", "Dancing in front of everyone", "Dançando na frente de todo mundo", "En dansant devant tout le monde"], { E: 3, C: 2 }], [["Gritando y sacando pecho", "Shouting and showing off", "Gritando e estufando o peito", "En criant et en bombant le torse"], { L: 3, E: 2 }], [["Una sonrisa y a por la siguiente", "A smile, then on to the next", "Um sorriso e vamos para a próxima", "Un sourire, et on passe à la suivante"], { T: 3, S: 2, E: 0 }], [["Abrazando a mi familia", "Hugging my family", "Abraçando minha família", "En serrant ma famille dans mes bras"], { S: 3 }]]],
  ["😤", ["Algo te sale mal. ¿Qué haces?", "Something goes wrong. What do you do?", "Algo dá errado. O que você faz?", "Quelque chose rate. Que fais-tu ?"], [[["Entreno el doble", "Train twice as hard", "Treino o dobro", "Je m'entraîne deux fois plus"], { T: 3, L: 2 }], [["Lo intento de otra forma", "Try a different way", "Tento de outro jeito", "J'essaie autrement"], { C: 3 }], [["Me enfado, pero se me pasa rápido", "Get angry, but it passes fast", "Fico com raiva, mas passa rápido", "Je m'énerve, mais ça passe vite"], { E: 3, S: 0 }], [["Lo hablo con alguien de confianza", "Talk it over with someone I trust", "Converso com alguém de confiança", "J'en parle à quelqu'un de confiance"], { S: 3 }]]],
  ["👕", ["Tu forma de vestir es…", "Your style is…", "Seu jeito de se vestir é…", "Ta façon de t'habiller est…"], [[["Llamativa: que me vean", "Loud: I want to be seen", "Chamativo: quero que me vejam", "Voyante : je veux qu'on me voie"], { C: 3, E: 3 }], [["Elegante siempre", "Always elegant", "Elegante sempre", "Toujours élégante"], { T: 2, L: 2, C: 1 }], [["Cómoda y sencilla", "Comfy and simple", "Confortável e simples", "Confortable et simple"], { C: 0, S: 3 }], [["Rara, me invento tendencias", "Weird, I invent trends", "Diferente, eu invento moda", "Bizarre, j'invente des tendances"], { C: 3, L: 1 }]]],
  ["📱", ["En redes sociales eres…", "On social media you're…", "Nas redes sociais…", "Sur les réseaux sociaux…"], [[["Subo de todo, todo el rato", "I post everything, all the time", "Posto de tudo, o tempo todo", "Je poste de tout, tout le temps"], { E: 3 }], [["Poco, pero cuidado al detalle", "Rarely, but perfectly curated", "Posto pouco, mas caprichado", "Je poste peu, mais très soigné"], { T: 3, C: 2 }], [["Solo miro, casi no subo", "I only watch, rarely post", "Só olho, quase não posto", "Je regarde, je poste à peine"], { E: 0, L: 0, S: 2 }], [["Contesto a todos mis seguidores", "I reply to all my followers", "Respondo a todos os seguidores", "Je réponds à tous mes abonnés"], { S: 3, L: 2 }]]],
  ["⏰", ["Tu despertador suena a las 7. Tú…", "Your alarm rings at 7. You…", "Seu despertador toca às 7. Você…", "Ton réveil sonne à 7 h. Toi…"], [[["Ya estaba despierto", "Was already awake", "Já tinha acordado", "J'avais déjà les yeux ouverts"], { T: 3 }], [["Cinco minutos más… (x6)", "Five more minutes… (x6)", "Mais cinco minutos… (x6)", "Encore cinq minutes… (x6)"], { T: 0, E: 1 }], [["Me levanto cantando", "Get up singing", "Levanto cantando", "Je me lève en chantant"], { E: 3, C: 2 }], [["Me levanto sin hablar con nadie", "Get up without talking to anyone", "Levanto sem falar com ninguém", "Je me lève sans parler à personne"], { E: 0, S: 1 }]]],
  ["✈️", ["Viaje soñado:", "Dream trip:", "Viagem dos sonhos:", "Le voyage de tes rêves :"], [[["Ibiza con amigos", "Ibiza with friends", "Ibiza com amigos", "Ibiza entre amis"], { E: 3 }], [["Una ciudad llena de arte y moda", "A city full of art and fashion", "Uma cidade cheia de arte e moda", "Une ville pleine d'art et de mode"], { C: 3, T: 1 }], [["Casa rural con mi gente", "A cottage with my people", "Casa no campo com a minha gente", "Un gîte à la campagne avec mes proches"], { S: 3, E: 0 }], [["Donde nadie me conozca", "Somewhere nobody knows me", "Onde ninguém me conheça", "Là où personne ne me connaît"], { L: 0, C: 2 }]]],
  ["🎤", ["Te piden un discurso sin avisar.", "You're asked to give a speech, no warning.", "Pedem um discurso sem avisar.", "On te demande un discours sans prévenir."], [[["Encantado, dame el micro", "Sure, give me the mic", "Claro, me dá o microfone", "Avec plaisir, donne-moi le micro"], { L: 3, E: 2 }], [["Hago reír a todo el mundo", "Make everyone laugh", "Faço todo mundo rir", "Je fais rire tout le monde"], { C: 3, E: 3 }], [["Digo algo corto y bonito", "Say something short and sweet", "Digo algo curto e bonito", "Je dis quelque chose de court et joli"], { S: 3, L: 1 }], [["Me pongo rojo y digo tres palabras", "Blush and say three words", "Fico com vergonha e digo três palavras", "Je rougis et je dis trois mots"], { L: 0, E: 0 }]]],
  ["⭐", ["¿Qué te gustaría que dijeran de ti?", "What would you like people to say about you?", "O que você gostaria que dissessem de você?", "Qu'aimerais-tu qu'on dise de toi ?"], [[["Que fui el mejor", "That I was the best", "Que ninguém foi melhor", "Que personne n'a fait mieux"], { L: 3, T: 3 }], [["Que fui diferente", "That I was different", "Que fui diferente", "Que j'étais différent des autres"], { C: 3 }], [["Que fui buena persona", "That I was a good person", "Que fui uma boa pessoa", "Que j'étais une bonne personne"], { S: 3 }], [["Que con él/ella siempre había fiesta", "That with me there was always a party", "Que comigo sempre tinha festa", "Qu'avec moi, c'était toujours la fête"], { E: 3 }]]],
];
const AJUSTE = {"lionelmessi":3.52,"cristianoronal":-4.31,"kylianmbapp":-4.32,"vinciusjnior":-4.45,"lamineyamal":-0.44,"erlinghaaland":0.96,"pedri":1.52,"judebellingham":-0.97,"neymar":-6.46,"lukamodri":3.6,"badbunny":-1.74,"shakira":1.53,"rosala":-0.18,"karolg":0.36,"taylorswift":2.12,"dualipa":-5.73,"quevedo":0.21,"pesopluma":-4.75,"edsheeran":2.09};
const GRUPOS_FAMOSOS = [["futbol", "⚽", ["Futbolistas", "Footballers", "Jogadores de futebol", "Footballeurs"]], ["musica", "🎤", ["Cantantes", "Singers", "Cantores", "Chanteurs"]], ["todos", "🌟", ["Sorpréndeme", "Surprise me", "Me surpreenda", "Surprends-moi"]]];
const TX = {
  es: { vistos: "Has descubierto $1 de $2 famosos", todos: "¡Los has descubierto todos! 🏆", elige: "¿Con quién quieres compararte?", pregunta: "Pregunta $1 de $2", eres: "Eres…", segundo: "También te pareces a $1", mismo: "Al $1% de la gente le salió lo mismo", foto: "Foto: $1 · $2 · Wikimedia Commons", aviso: "Test de broma, sin relación con los famosos.", comparte: "He hecho el test y soy $1 $2\n¿Qué famoso eres tú?", copiar: "Compartir resultado", copiado: "¡Copiado! Pégalo donde quieras" },
  en: { vistos: "You've found $1 of $2 celebrities", todos: "You found them all! 🏆", elige: "Who do you want to compare yourself with?", pregunta: "Question $1 of $2", eres: "You are…", segundo: "You're also a bit like $1", mismo: "$1% of people got the same", foto: "Photo: $1 · $2 · Wikimedia Commons", aviso: "Just for fun, not affiliated with the celebrities.", comparte: "I took the test and I'm $1 $2\nWhich celebrity are you?", copiar: "Share result", copiado: "Copied! Paste it anywhere" },
  pt: { vistos: "Você descobriu $1 de $2 famosos", todos: "Você descobriu todos! 🏆", elige: "Com quem você quer se comparar?", pregunta: "Pergunta $1 de $2", eres: "Você é…", segundo: "Você também parece com $1", mismo: "$1% das pessoas tiveram o mesmo resultado", foto: "Foto: $1 · $2 · Wikimedia Commons", aviso: "Teste de brincadeira, sem relação com os famosos.", comparte: "Fiz o teste e sou $1 $2\nQue famoso você é?", copiar: "Compartilhar resultado", copiado: "Copiado! Cole onde quiser" },
  fr: { vistos: "Tu as découvert $1 célébrités sur $2", todos: "Tu les as tous découverts ! 🏆", elige: "Avec qui veux-tu te comparer ?", pregunta: "Question $1 sur $2", eres: "Tu es…", segundo: "Tu ressembles aussi à $1", mismo: "$1 % des gens ont eu le même résultat", foto: "Photo : $1 · $2 · Wikimedia Commons", aviso: "Test pour rire, sans lien avec les célébrités.", comparte: "J'ai fait le test et je suis $1 $2\nQuelle célébrité es-tu ?", copiar: "Partager le résultat", copiado: "Copié ! Colle-le où tu veux" },
}[VERSION];
let grupo, paso, suma, cuenta, votos = null;
const mezclar = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

function inicio() {
  $("resultado").hidden = true; $("pregunta").hidden = true; $("relleno").style.width = "0";
  $("progreso").textContent = TX.elige; $("mundos").hidden = false;
  const caja = $("mundos"); caja.textContent = "";
  GRUPOS_FAMOSOS.forEach(([id, emoji, nombre]) => {
    const b = document.createElement("button"); b.className = "boton opcion-dde mundo-quiz";
    b.innerHTML = "<b></b><span></span>"; b.querySelector("b").textContent = emoji; b.querySelector("span").textContent = nombre[I];
    b.onclick = () => { Efectos.sonido("clic"); grupo = id; paso = 0; suma = {}; cuenta = {}; $("mundos").hidden = true; $("pregunta").hidden = false; pintar(); };
    caja.appendChild(b);
  });
}
// Marca la elegida un momento y bloquea el resto: un doble toque no contesta la siguiente
function marcar(boton, seguir) {
  Efectos.sonido("clic"); Efectos.vibrar(12);
  $("opciones").querySelectorAll("button").forEach((b) => (b.disabled = true));
  boton.classList.add("elegida");
  setTimeout(seguir, 320);
}
function pintar() {
  const [emoji, texto, opciones] = PREGUNTAS[paso];
  $("progreso").textContent = TX.pregunta.replace("$1", paso + 1).replace("$2", PREGUNTAS.length);
  $("relleno").style.width = (paso / PREGUNTAS.length) * 100 + "%";
  $("emoji").textContent = emoji; $("enunciado").textContent = texto[I];
  const caja = $("opciones"); caja.textContent = "";
  mezclar(opciones).forEach(([t, rasgos]) => {
    const b = document.createElement("button"); b.className = "boton opcion-dde"; b.textContent = t[I];
    b.onclick = () => marcar(b, () => {
      for (const k in rasgos) { suma[k] = (suma[k] || 0) + rasgos[k]; cuenta[k] = (cuenta[k] || 0) + 1; }
      paso++; paso < PREGUNTAS.length ? pintar() : final();
    });
    caja.appendChild(b);
  });
  const p = $("pregunta"); p.classList.remove("entra"); void p.offsetWidth; p.classList.add("entra");
}
const CLAVE = "famoso-vistos";
// Resultados distintos que ya te han salido: anima a repetir
function coleccion(id, total) {
  let vistos = (localStorage.getItem(CLAVE) || "").split(",").filter(Boolean);
  if (!vistos.includes(id)) { vistos.push(id); localStorage.setItem(CLAVE, vistos.join(",")); }
  let p = $("marca");
  if (!p) { p = document.createElement("p"); p.id = "marca"; p.className = "marca-quiz"; $("texto").after(p); }
  p.textContent = vistos.length >= total ? TX.todos : TX.vistos.replace("$1", vistos.length).replace("$2", total);
}
function final() {
  // se estira el perfil (las medias tiran al centro) y se suma un ajuste por famoso,
  // calculado simulando miles de partidas, para que todos salgan con frecuencia parecida
  const yo = ["E", "L", "T", "C", "S"].map((k) => 1.5 + ((cuenta[k] ? suma[k] / cuenta[k] : 1.5) - 1.5) * 2);
  const lista = Object.keys(FAMOSOS).filter((id) => grupo === "todos" || FAMOSOS[id][1] === grupo)
    .map((id) => [id, FAMOSOS[id][2].reduce((d, v, i) => d + (v - yo[i]) ** 2, 0) + AJUSTE[id] + Math.random() * 0.05])
    .sort((a, b) => a[1] - b[1]);
  const [id] = lista[0], f = FAMOSOS[id], cr = CREDITOS[id];
  $("relleno").style.width = "100%"; $("pregunta").hidden = true; $("resultado").hidden = false;
  $("progreso").textContent = TX.eres; $("sub").textContent = "";
  const foto = $("foto"); foto.src = "fotos/" + id + ".webp"; foto.alt = f[0];
  // la animación de entrada se repite cada partida
  const marco = foto.parentNode; marco.style.animation = "none"; void marco.offsetWidth; marco.style.animation = "";
  $("titulo").textContent = f[0]; $("texto").textContent = f[3][I]; coleccion(id, Object.keys(FAMOSOS).length);
  $("segundo").textContent = TX.segundo.replace("$1", FAMOSOS[lista[1][0]][0]);
  const c = $("credito"); c.textContent = "";
  const a = document.createElement("a"); a.href = cr[2]; a.target = "_blank"; a.rel = "noopener";
  a.textContent = TX.foto.replace("$1", cr[0]).replace("$2", cr[1]); c.append(a, document.createElement("br"), TX.aviso);
  Efectos.sonido("ganar"); Efectos.confeti(120);
  // % real de gente con el mismo resultado: solo si ya hay bastantes votos
  $("mismo").textContent = "";
  if (typeof Ranking !== "undefined") {
    Ranking.votar("famoso", id);
    if (votos) {
      let total = 0; Object.keys(FAMOSOS).forEach((k) => (total += votos[k] || 0));
      if (total >= 30) $("mismo").textContent = TX.mismo.replace("$1", Math.max(1, Math.round(((votos[id] || 0) / total) * 100)));
    }
  }
  $("compartir").textContent = TX.copiar;
  $("compartir").onclick = () => {
    const texto = TX.comparte.replace("$1", f[0]).replace("$2", grupo === "musica" ? "🎤" : grupo === "futbol" ? "⚽" : "🌟") + "\n" + location.href.split("?")[0] + (VERSION === "es" ? "" : "?idioma=" + VERSION);
    if (navigator.share) navigator.share({ text: texto }).catch(function () {});
    else navigator.clipboard.writeText(texto).then(() => ($("compartir").textContent = TX.copiado));
  };
  if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "famoso-" + id, event: true });
}
$("otra").onclick = inicio;
window.addEventListener("load", () => { if (typeof Ranking !== "undefined") Ranking.contar("famoso", (c) => (votos = c)); });
inicio();
