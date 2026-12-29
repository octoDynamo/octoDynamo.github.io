import type { Text } from "@/lib/i18n";

/** The long read of each project page. Everything here was checked against the project's own source. */
export type Deep = {
  /** Short articles on how the interesting parts work. */
  deep?: { title: Text; text: Text }[];
  /** Each tool or part, and what it is there for. */
  tools?: { name: string; role: Text }[];
  sample?: { file: string; about: Text; code: string };
  lessons?: { happened: Text; lesson: Text }[];
};

const t = (en: string, fr: string): Text => ({ en, fr });

export const deep: Record<string, Deep> = {
  "grc-ai-analyzer": {
    deep: [
      {
        title: t("Six requests per report", "Six demandes par rapport"),
        text: t(
          "Each report costs six calls to Mistral: one to find risks, one for each of the three standards, then one for recommendations and one for the executive summary. The last two wait, because they build on the risks and scores found first.",
          "Chaque rapport demande six appels à Mistral : un pour les risques, un pour chacun des trois référentiels, puis un pour les recommandations et un pour le résumé exécutif. Les deux derniers attendent, car ils s'appuient sur les risques et les scores déjà trouvés.",
        ),
      },
      {
        title: t("The model suggests, the code decides", "Le modèle propose, le code décide"),
        text: t(
          "Mistral rates probability and impact from 1 to 5. Python keeps both in range, multiplies them and sets the severity with fixed limits. Risks the model is less than 30% sure of, and repeated ones, are dropped.",
          "Mistral note la probabilité et l'impact de 1 à 5. Python vérifie ces notes, les multiplie et fixe la gravité avec des seuils constants. Les risques dont le modèle est sûr à moins de 30 %, et les doublons, sont écartés.",
        ),
      },
      {
        title: t("Long reports are sampled evenly", "Les longs rapports sont échantillonnés"),
        text: t(
          "Above 20,000 characters, the risk search reads the beginning, the middle and the end instead of only the first pages. The chat still searches the whole text, cut into passages of 1,500 characters that overlap by 200.",
          "Au-delà de 20 000 caractères, la recherche de risques lit le début, le milieu et la fin, pas seulement les premières pages. Le chat, lui, cherche dans tout le texte, découpé en passages de 1 500 caractères qui se recouvrent de 200.",
        ),
      },
      {
        title: t("Ready for a refusal", "Prêt pour un refus"),
        text: t(
          "Calls wait in line, at least 1.5 seconds apart. If Mistral answers \"too many requests\", every waiting call shares the same pause: 30 seconds, then 60, then 90. A call gets five tries, and a whole analysis ten minutes.",
          "Les appels passent un par un, à 1,5 seconde d'écart au moins. Si Mistral répond « trop de requêtes », tous les appels en attente partagent la même pause : 30 secondes, puis 60, puis 90. Un appel a droit à cinq essais, une analyse à dix minutes.",
        ),
      },
      {
        title: t("One failure does not sink the report", "Une panne ne coule pas le rapport"),
        text: t(
          "The steps run side by side and each result is checked alone. If one standard or the search index fails, the rest of the analysis is still saved.",
          "Les étapes avancent côte à côte et chaque résultat est contrôlé séparément. Si un référentiel ou l'index de recherche échoue, le reste de l'analyse est quand même enregistré.",
        ),
      },
    ],
    tools: [
      { name: "Mistral Large", role: t("Reads the report, finds risks, writes recommendations", "Lit le rapport, trouve les risques, rédige les recommandations") },
      { name: "FastAPI", role: t("Serves the API and runs analyses in the background", "Fournit l'API et lance les analyses en arrière-plan") },
      { name: "sentence-transformers", role: t("Turns passages into vectors, on the server", "Transforme les passages en vecteurs, sur le serveur") },
      { name: "ChromaDB", role: t("Finds the passages closest to a question", "Retrouve les passages les plus proches d'une question") },
      { name: "PostgreSQL", role: t("Keeps users, risks, scores and action plans", "Conserve utilisateurs, risques, scores et plans d'action") },
      { name: "MinIO", role: t("Stores the original files", "Stocke les fichiers d'origine") },
      { name: "React + TypeScript", role: t("Dashboard, risk matrix, chat and administration", "Tableau de bord, matrice des risques, chat et administration") },
      { name: "Docker Compose", role: t("Starts the databases and storage with one command", "Démarre les bases et le stockage en une commande") },
    ],
    sample: {
      file: "backend/app/services/analysis_service.py",
      about: t("Severity is a rule anybody can check, not an opinion of the model.", "La gravité est une règle vérifiable, pas un avis du modèle."),
      code: `def compute_severity(score: float) -> str:
    if score >= 20:
        return "CRITIQUE"
    elif score >= 12:
        return "ELEVE"
    elif score >= 6:
        return "MOYEN"
    return "FAIBLE"`,
    },
  },

  "ra3d-browser": {
    deep: [
      {
        title: t("A zoom is mostly good timing", "Un zoom, c'est surtout de l'ordre"),
        text: t(
          "The page is photographed, the hidden map lays that picture over the right card and moves in until it fills the window. Only then do the two switch. You see a page replaced by a picture of itself, and then the camera pulls back.",
          "La page est photographiée, la carte cachée pose cette image sur la bonne fiche et s'en approche jusqu'à remplir la fenêtre. L'échange n'a lieu qu'après. On voit une page remplacée par sa propre photo, puis la caméra recule.",
        ),
      },
      {
        title: t("Everything moves on one spring", "Un seul ressort pour tout bouger"),
        text: t(
          "Usual animations know a start and an end, so interrupting one causes a jerk. A spring has a place and a speed: you can catch the map in mid-flight or throw it. The formula is exact, so it moves the same way on a 60 Hz and a 144 Hz screen.",
          "Une animation classique connaît un début et une fin : l'interrompre crée un à-coup. Un ressort a une position et une vitesse : on peut rattraper la carte en vol ou la lancer. La formule est exacte, donc le mouvement est le même à 60 Hz et à 144 Hz.",
        ),
      },
      {
        title: t("The order of results is the design", "L'ordre des résultats fait tout"),
        text: t(
          "Enter always takes the first row of the palette, so that row must be what you meant. Open pages come first, then pages you have visited, then the web. With nothing typed, the first row is the page you had just before.",
          "Entrée choisit toujours la première ligne de la palette : elle doit donc être la bonne. Les pages ouvertes d'abord, puis celles déjà visitées, puis le web. Sans rien taper, la première ligne est la page précédente.",
        ),
      },
      {
        title: t("Memory stays under control", "Une mémoire maîtrisée"),
        text: t(
          "Eight pages stay loaded by default. After that, the page used longest ago is put to sleep, and its card goes dark. Pages that are playing sound or pinned are never touched.",
          "Huit pages restent chargées par défaut. Ensuite, celle utilisée il y a le plus longtemps est mise en veille et sa carte s'assombrit. Les pages épinglées ou qui jouent du son ne sont jamais touchées.",
        ),
      },
      {
        title: t("Private by construction", "Privé par construction"),
        text: t(
          "The browser itself forbids the extension to contact the network, so even a mistake in the code cannot leak your history. Sites on your list are never photographed, and an address that cannot be read counts as sensitive.",
          "Le navigateur interdit lui-même à l'extension de contacter le réseau : même une erreur dans le code ne peut pas divulguer l'historique. Les sites de votre liste ne sont jamais photographiés, et une adresse illisible compte comme sensible.",
        ),
      },
    ],
    tools: [
      { name: "LibreWolf (Gecko)", role: t("The engine: draws pages, blocks trackers, isolates sites", "Le moteur : affiche les pages, bloque les traqueurs, isole les sites") },
      { name: "userChrome.css", role: t("Hides the tab bar and gives the window its colours", "Cache la barre d'onglets et colore la fenêtre") },
      { name: "Window script", role: t("Slides the toolbar, protects the hotkeys, notices a pinch", "Fait glisser la barre, protège les raccourcis, détecte le pincement") },
      { name: "Background script", role: t("Knows the open pages, photographs them, puts them to sleep", "Connaît les pages ouvertes, les photographie, les met en veille") },
      { name: "Map page", role: t("Draws the cards, the lines, the zoom and the palette", "Dessine les cartes, les lignes, le zoom et la palette") },
      { name: "PowerShell", role: t("Start menu, default browser and updates", "Menu Démarrer, navigateur par défaut et mises à jour") },
    ],
    sample: {
      file: "src/canvas/motion.js",
      about: t("Every movement in ra3d comes from these four lines.", "Tous les mouvements de ra3d viennent de ces quatre lignes."),
      code: `export function spring(place, speed, goal, w, ms) {
  const away = place - goal;
  const push = speed + w * away;
  const fade = Math.exp(-w * ms);
  return [goal + (away + push * ms) * fade, (speed - w * push * ms) * fade];
}`,
    },
    lessons: [
      { happened: t("The hotkey pressed \"Buy\" again.", "Le raccourci a appuyé une deuxième fois sur « Acheter »."), lesson: t("Ctrl+Shift+Space contains Space, and the page got it too. A key combination is also its single keys.", "Ctrl+Maj+Espace contient Espace, et la page le recevait aussi. Une combinaison, c'est aussi chacune de ses touches.") },
      { happened: t("The zoom vanished with 300 cards.", "Le zoom disparaissait avec 300 cartes."), lesson: t("Every picture was decoded again. Try realistic amounts of data.", "Chaque image était décodée à nouveau. Il faut tester avec des quantités réalistes.") },
      { happened: t("The map ignored quick clicks.", "La carte ignorait les clics rapides."), lesson: t("Clicks were off during the zoom. People are faster than animations.", "Les clics étaient coupés pendant le zoom. Les gens vont plus vite que les animations.") },
      { happened: t("Ctrl+K opened the address bar on an Arabic keyboard.", "Ctrl+K ouvrait la barre d'adresse sur un clavier arabe."), lesson: t("The code looked at the letter, not the key. Not everyone has your keyboard.", "Le code regardait la lettre, pas la touche. Tout le monde n'a pas votre clavier.") },
      { happened: t("One unreadable picture kept new pages off the map.", "Une image illisible empêchait les nouvelles pages d'apparaître."), lesson: t("The error stopped all the drawing. Decide what may be missing: a picture yes, a page no.", "L'erreur arrêtait tout l'affichage. Il faut décider ce qui peut manquer : une image oui, une page non.") },
    ],
  },

  mailwriter: {
    deep: [
      {
        title: t("Dates are calculated, not guessed", "Les dates sont calculées, pas devinées"),
        text: t(
          "Language models are poor at calendars. Before each draft, the app works out today's date, the next fourteen days and what \"next Monday\" means in the email received. The model only copies the right date.",
          "Les modèles de langage se perdent dans les calendriers. Avant chaque brouillon, l'application calcule la date du jour, les quatorze jours suivants et ce que veut dire « lundi prochain » dans l'e-mail reçu. Le modèle n'a plus qu'à recopier la bonne date.",
        ),
      },
      {
        title: t("It knows when you are free", "Il connaît vos disponibilités"),
        text: t(
          "Working hours, minus lunch, minus your events and absences, leaves free slots of at least 30 minutes. When somebody asks to meet, the draft can offer two or three of them, without revealing what fills the rest of your day.",
          "Les horaires de travail, moins le déjeuner, moins les rendez-vous et absences, donnent des créneaux libres d'au moins 30 minutes. Quand on vous demande un rendez-vous, le brouillon peut en proposer deux ou trois, sans dévoiler le reste de l'agenda.",
        ),
      },
      {
        title: t("Invented facts get caught", "Les faits inventés sont repérés"),
        text: t(
          "The model is told to write [À COMPLÉTER] when something is missing. In case it does not, every date, time and amount in the draft is compared with what you provided, and the unknown ones are flagged.",
          "Le modèle doit écrire [À COMPLÉTER] quand une information manque. S'il l'oublie, chaque date, heure et montant du brouillon est comparé à ce que vous avez fourni, et les inconnus sont signalés.",
        ),
      },
      {
        title: t("It writes like you", "Il écrit comme vous"),
        text: t(
          "A profile holds your signature, style, favourite phrases and things to avoid. When a draft is just right, one click adds it to your examples and rebuilds the local model with them.",
          "Un profil contient signature, style, expressions favorites et choses à éviter. Quand un brouillon est parfait, un clic l'ajoute à vos exemples et reconstruit le modèle local avec eux.",
        ),
      },
      {
        title: t("It recognises the conversation", "Il reconnaît la conversation"),
        text: t(
          "Paste a reply and MailWriter finds the thread it belongs to, by its subject or by lines it quotes. Lines found in several conversations, such as a signature, are ignored because they prove nothing.",
          "Collez une réponse et MailWriter retrouve son fil, grâce à l'objet ou aux lignes citées. Celles présentes dans plusieurs conversations, comme une signature, sont ignorées : elles ne prouvent rien.",
        ),
      },
      {
        title: t("Answers with their sources", "Des réponses avec leurs sources"),
        text: t(
          "Documents are cut into passages of 1,200 characters. A question brings back the eight closest, by meaning plus a small bonus for exact words and numbers. Each answer cites the page, slide or rows it came from.",
          "Les documents sont découpés en passages de 1 200 caractères. Une question ramène les huit plus proches, par le sens, avec un petit bonus pour les mots et nombres exacts. Chaque réponse cite la page, la diapositive ou les lignes utilisées.",
        ),
      },
    ],
    tools: [
      { name: "Ollama + Qwen3 8B", role: t("Writes the drafts and answers, on your own computer", "Rédige brouillons et réponses, sur votre ordinateur") },
      { name: "bge-m3", role: t("Turns documents and questions into vectors, in French, English or Arabic", "Transforme documents et questions en vecteurs, en français, anglais ou arabe") },
      { name: "LanguageTool", role: t("Checks spelling and grammar after each draft, also locally", "Vérifie orthographe et grammaire après chaque brouillon, en local aussi") },
      { name: "Python", role: t("Reads files, searches them, and builds the personal model", "Lit les fichiers, y cherche, et construit le modèle personnel") },
      { name: "SQLite", role: t("Keeps the documents and their vectors in one file", "Garde les documents et leurs vecteurs dans un seul fichier") },
      { name: "React + TypeScript", role: t("Conversations, calendar and documents", "Conversations, calendrier et documents") },
    ],
    sample: {
      file: "docs.py",
      about: t("The search: closeness in meaning, plus a bonus for exact words.", "La recherche : proximité de sens, plus un bonus pour les mots exacts."),
      code: `scores = matrix @ embed([question], query=True)[0]

terms = set(re.findall(r"\\w{4,}|\\d{2,}", question.lower()))
if terms:
    scores = scores + 0.15 * np.array(
        [sum(t in r["text"].lower() for t in terms) / len(terms) for r in rows])

best = np.argsort(-scores)[:k]`,
    },
  },

  flouss: {
    deep: [
      {
        title: t("The phone comes first", "Le téléphone d'abord"),
        text: t(
          "The app reads and writes only its own database on the phone, so it opens at once and works in a tunnel. Changes are marked as unsent and go to the server when there is a connection.",
          "L'application ne lit et n'écrit que dans sa propre base, sur le téléphone : elle s'ouvre tout de suite et marche dans un tunnel. Les changements sont marqués « à envoyer » et partent dès qu'il y a une connexion.",
        ),
      },
      {
        title: t("Two devices, no lost entry", "Deux appareils, rien de perdu"),
        text: t(
          "A local change that was not sent yet is never overwritten. A deletion is kept as a mark so that it can travel too. And monthly charges get an identifier computed from their date, so two phones can never add the same rent twice.",
          "Un changement local pas encore envoyé n'est jamais écrasé. Une suppression reste sous forme de marque pour voyager elle aussi. Et une charge mensuelle reçoit un identifiant calculé à partir de sa date : deux téléphones ne peuvent pas ajouter deux fois le même loyer.",
        ),
      },
      {
        title: t("It understands how people really type", "Il comprend la vraie façon d'écrire"),
        text: t(
          "\"taxi 35 cash, café 12 et courses 240 hier\" becomes three expenses. The parser mixes French, English and Darija in Latin letters, knows 133 everyday words, and learns yours. It works by rules, so it is instant and free.",
          "« taxi 35 cash, café 12 et courses 240 hier » devient trois dépenses. L'analyseur mélange français, anglais et darija en lettres latines, connaît 133 mots du quotidien et apprend les vôtres. Il suit des règles : c'est instantané et gratuit.",
        ),
      },
      {
        title: t("Will the money last?", "L'argent va-t-il durer ?"),
        text: t(
          "Flouss counts from payday to payday. It takes the average daily spending of the last 30 days, adds the charges that are due, and walks forward day by day. If the balance would drop below zero before payday, it says on which date.",
          "Flouss compte de paie en paie. Il prend la dépense moyenne des 30 derniers jours, ajoute les charges prévues et avance jour par jour. Si le solde devait passer sous zéro avant la paie, il annonce la date.",
        ),
      },
      {
        title: t("An advisor that lives on a laptop", "Un conseiller qui vit sur un portable"),
        text: t(
          "Questions wait in the database until the laptop is on, and a local model answers them. Every number is calculated by the app first, and the model may use only those. It also judges large purchases: fine, watch or risky.",
          "Les questions attendent dans la base que l'ordinateur soit allumé, puis un modèle local y répond. Chaque chiffre est d'abord calculé par l'application, et le modèle ne peut utiliser que ceux-là. Il juge aussi les gros achats : correct, à surveiller ou risqué.",
        ),
      },
      {
        title: t("Guesses made on the phone", "Des suppositions faites sur le téléphone"),
        text: t(
          "For words it has never seen, an optional model of about 130 MB compares them with your own history. It runs inside the browser, so your spending is not sent anywhere to be classified.",
          "Pour les mots inconnus, un modèle facultatif d'environ 130 Mo les compare à votre historique. Il tourne dans le navigateur : vos dépenses ne partent nulle part pour être classées.",
        ),
      },
    ],
    tools: [
      { name: "React + Vite", role: t("The app, installable on the phone's home screen", "L'application, installable sur l'écran d'accueil") },
      { name: "Dexie (IndexedDB)", role: t("The phone's own database", "La base de données du téléphone") },
      { name: "Supabase", role: t("Account and copy of the data; each row is readable only by its owner", "Compte et copie des données ; chaque ligne n'est lisible que par son propriétaire") },
      { name: "Transformers.js", role: t("Guesses categories inside the browser", "Devine les catégories dans le navigateur") },
      { name: "Ollama + Qwen3.5 9B", role: t("The advisor, on the laptop", "Le conseiller, sur l'ordinateur portable") },
      { name: "Web Push", role: t("Warns about budgets, due charges and low balance", "Prévient pour les budgets, les charges à venir et le solde bas") },
    ],
    sample: {
      file: "src/lib/sync.js",
      about: t("The line that keeps your work: an unsent change always wins.", "La ligne qui protège votre travail : un changement non envoyé gagne toujours."),
      code: `for (const row of rows) {
  const local = await db[table].get(row[keyOf(table)])
  if (local?.dirty) continue // unsent local change wins; it will be pushed
  await db[table].put({ ...row, dirty: 0, rev: local?.rev ?? 0, sync_error: null })
}`,
    },
  },

  "iam-platform": {
    deep: [
      {
        title: t("What a token contains", "Ce que contient un jeton"),
        text: t(
          "A JWT has three parts: a header that names the signing method, the claims (who you are, your role, when it expires) and a signature. Anyone can read the claims, but changing one breaks the signature.",
          "Un JWT a trois parties : un en-tête qui nomme la méthode de signature, les informations (qui vous êtes, votre rôle, la date d'expiration) et une signature. Tout le monde peut lire les informations, mais en modifier une casse la signature.",
        ),
      },
      {
        title: t("Why roles scale", "Pourquoi les rôles passent à l'échelle"),
        text: t(
          "With 200 people and 50 permissions, managing each pair by hand means up to 10,000 decisions. With 8 roles there are at most 400, plus one role for each person.",
          "Avec 200 personnes et 50 permissions, gérer chaque paire à la main représente jusqu'à 10 000 décisions. Avec 8 rôles, il en reste au plus 400, plus un rôle par personne.",
        ),
      },
      {
        title: t("The interface is not the guard", "L'interface n'est pas le gardien"),
        text: t(
          "Hiding a button in Angular helps the user, but it protects nothing: a request can be sent without the page. The real check belongs on the server, for each request.",
          "Cacher un bouton dans Angular aide l'utilisateur, mais ne protège rien : on peut envoyer une requête sans la page. Le vrai contrôle se fait sur le serveur, à chaque requête.",
        ),
      },
    ],
    tools: [
      { name: "Angular", role: t("Web interfaces", "Interfaces web") },
      { name: "ASP.NET Core", role: t("Backend services", "Services backend") },
      { name: "RBAC", role: t("Decides what each role may do", "Décide ce que chaque rôle peut faire") },
      { name: "MFA", role: t("Asks for a second proof at sign-in", "Demande une seconde preuve à la connexion") },
      { name: "JWT", role: t("Carries a signed identity with each request", "Porte une identité signée à chaque requête") },
      { name: "Docker", role: t("Packages the application for deployment", "Prépare l'application pour le déploiement") },
    ],
  },

  "multi-agent-assistant": {
    deep: [
      {
        title: t("A shared language for agents", "Une langue commune pour les agents"),
        text: t(
          "Messages follow FIPA ACL, a standard for conversations between agents, written as JSON. A message says not only what it contains but what it is: a request, a question or an answer.",
          "Les messages suivent FIPA ACL, un standard de conversation entre agents, écrit en JSON. Un message ne dit pas seulement ce qu'il contient, mais ce qu'il est : une demande, une question ou une réponse.",
        ),
      },
      {
        title: t("Speak, and it speaks back", "Parlez, il répond"),
        text: t(
          "Voice goes through speech-to-text on the way in and text-to-speech on the way out. In between, a spoken request takes the same path as a typed one, so the agents do not need to know the difference.",
          "La voix passe par la reconnaissance vocale à l'aller et la synthèse vocale au retour. Entre les deux, une demande parlée suit le même chemin qu'un texte : les agents n'ont pas à faire la différence.",
        ),
      },
      {
        title: t("It learns what you like", "Il apprend vos goûts"),
        text: t(
          "A personalisation part, planned with scikit-learn, uses your preferences to recommend and sort. Redis keeps those preferences at hand.",
          "Une partie de personnalisation, prévue avec scikit-learn, utilise vos préférences pour recommander et trier. Redis les garde à portée de main.",
        ),
      },
    ],
    tools: [
      { name: "React Native", role: t("The mobile app", "L'application mobile") },
      { name: "FastAPI", role: t("The single entry point for requests", "Le point d'entrée unique des demandes") },
      { name: "Redis", role: t("Carries messages between agents, and caches preferences", "Transporte les messages entre agents et garde les préférences") },
      { name: "MongoDB", role: t("Stores tasks and events", "Stocke tâches et événements") },
      { name: "Firebase Cloud Messaging", role: t("Sends notifications to the phone", "Envoie les notifications au téléphone") },
      { name: "Google Calendar", role: t("Keeps the calendar in step", "Synchronise l'agenda") },
      { name: "Google Search / NewsAPI", role: t("Feed the search agent", "Alimentent l'agent de recherche") },
    ],
  },

  "smart-assistant": {
    deep: [
      {
        title: t("Ask first, save after", "Demander, puis enregistrer"),
        text: t(
          "Before saving a task, the task agent asks the event agent whether the time is free. It waits one second at most, so a silent agent cannot block the whole assistant.",
          "Avant d'enregistrer une tâche, l'agent de tâches demande à celui des événements si l'heure est libre. Il attend une seconde au plus : un agent muet ne peut pas bloquer tout l'assistant.",
        ),
      },
      {
        title: t("Reading a sentence", "Lire une phrase"),
        text: t(
          "\"urgent\" sets a high priority and \"peu important\" a low one. Times such as 14h30 and dates such as 20/05/2025 are picked out of the text, and what remains becomes the description. If the time is missing, a window asks for it.",
          "« urgent » donne une priorité haute et « peu important » une basse. Les heures comme 14h30 et les dates comme 20/05/2025 sont extraites du texte, et le reste devient la description. S'il manque l'heure, une fenêtre la demande.",
        ),
      },
      {
        title: t("Reminders on a clock", "Des rappels réguliers"),
        text: t(
          "Every minute, the event agent looks five minutes ahead and shows a reminder. It remembers which ones it has shown, so the same event never rings twice.",
          "Chaque minute, l'agent d'événements regarde les cinq prochaines minutes et affiche un rappel. Il retient ceux déjà affichés : un événement ne sonne jamais deux fois.",
        ),
      },
      {
        title: t("Still there tomorrow", "Toujours là demain"),
        text: t(
          "Tasks and events are saved to JSON files after each change and loaded again at the next start.",
          "Tâches et événements sont enregistrés dans des fichiers JSON à chaque changement et rechargés au démarrage suivant.",
        ),
      },
    ],
    tools: [
      { name: "JADE", role: t("Runs the agents and delivers their messages", "Fait vivre les agents et transmet leurs messages") },
      { name: "Swing", role: t("The desktop window, tables and reminders", "La fenêtre, les tableaux et les rappels") },
      { name: "Jackson", role: t("Saves tasks and events as JSON", "Enregistre tâches et événements en JSON") },
    ],
    sample: {
      file: "src/agents/AgentEvenements.java",
      about: t("Two events conflict when they start less than an hour apart.", "Deux événements sont en conflit s'ils commencent à moins d'une heure d'écart."),
      code: `private boolean checkConflit(Event newEvent) {
    for (Event e : listeEvenements) {
        if (Math.abs(e.getDate().getTime() - newEvent.getDate().getTime())
                < CONFLICT_WINDOW_MILLIS) {
            return true;
        }
    }
    return false;
}`,
    },
  },

  "scheduling-simulator": {
    deep: [
      {
        title: t("First come, first served", "Premier arrivé, premier servi"),
        text: t("The simplest rule: a queue. A long job at the front makes everybody behind it wait.", "La règle la plus simple : une file. Un long travail en tête fait attendre tous les autres."),
      },
      {
        title: t("Shortest job first", "Plus court d'abord"),
        text: t("Among the processes that have arrived, the shortest runs next. It gives the lowest average wait here, but a long job can be pushed back again and again.", "Parmi les processus arrivés, le plus court passe. C'est ici la plus faible attente moyenne, mais un long travail peut être repoussé sans cesse."),
      },
      {
        title: t("Round-robin", "Tourniquet"),
        text: t("Everyone gets the processor for a fixed time, the quantum, then goes back in line. Nobody waits long for a first turn, but finishing takes longer.", "Chacun obtient le processeur pour une durée fixe, le quantum, puis retourne dans la file. Le premier tour arrive vite, mais il faut plus de temps pour finir."),
      },
      {
        title: t("Priority", "Priorité"),
        text: t("The most important process that has arrived runs next, and a lower number means more important. Speed does not matter, only rank.", "Le processus arrivé le plus important passe, et un petit numéro veut dire plus important. Seul le rang compte, pas la durée."),
      },
    ],
    tools: [
      { name: "Python", role: t("The four algorithms, one function each", "Les quatre algorithmes, une fonction chacun") },
      { name: "Tkinter", role: t("File picker, algorithm choice and results", "Choix du fichier, de l'algorithme et résultats") },
      { name: "Matplotlib", role: t("Draws the Gantt chart", "Dessine le diagramme de Gantt") },
    ],
    sample: {
      file: "Scheduling simulator, sjf_scheduling",
      about: t("The heart of shortest job first: look only at who has arrived.", "Le cœur du « plus court d'abord » : ne regarder que ceux qui sont arrivés."),
      code: `available_processes = [p for p in processes if p.arrival_time <= time]
if available_processes:
    shortest_process = min(available_processes, key=lambda x: x.burst_time)
    processes.remove(shortest_process)`,
    },
  },

  "antivirus-firewall": {
    deep: [
      {
        title: t("A fingerprint for each file", "Une empreinte par fichier"),
        text: t(
          "The scanner reads a file in 4 KB pieces and computes its MD5 fingerprint, so even a huge file needs little memory. If the fingerprint is on the list, the file moves to quarantine. Changing a single byte is enough to escape, which is why clues matter too.",
          "Le scanner lit un fichier par morceaux de 4 Ko et calcule son empreinte MD5 : même un énorme fichier demande peu de mémoire. Si l'empreinte est dans la liste, le fichier part en quarantaine. Changer un seul octet suffit pour y échapper : d'où l'intérêt des indices.",
        ),
      },
      {
        title: t("Clues, with reasons", "Des indices, avec des raisons"),
        text: t(
          "Four checks look at the name, extension, size and first 4 KB of content. The scanner always says why a file looks suspicious, so a person can judge.",
          "Quatre contrôles regardent le nom, l'extension, la taille et les 4 premiers Ko du contenu. Le scanner dit toujours pourquoi un fichier est suspect, pour qu'une personne puisse juger.",
        ),
      },
      {
        title: t("Reading packets by hand", "Lire les paquets à la main"),
        text: t(
          "The firewall opens a raw socket and picks the addresses and ports out of the bytes itself: the source address is in bytes 12 to 15 of each packet. Blocking is then left to iptables, inside Linux.",
          "Le pare-feu ouvre un socket brut et extrait lui-même adresses et ports des octets : l'adresse source occupe les octets 12 à 15 de chaque paquet. Le blocage est ensuite confié à iptables, dans Linux.",
        ),
      },
    ],
    tools: [
      { name: "hashlib", role: t("Computes the fingerprints", "Calcule les empreintes") },
      { name: "ThreadPoolExecutor", role: t("Scans several files at once", "Analyse plusieurs fichiers à la fois") },
      { name: "socket", role: t("Listens to raw TCP packets", "Écoute les paquets TCP bruts") },
      { name: "iptables", role: t("Drops traffic from blocked addresses", "Rejette le trafic des adresses bloquées") },
      { name: "logging", role: t("Keeps a record of every decision", "Garde une trace de chaque décision") },
    ],
    sample: {
      file: "antivrus_project/antivirus.py",
      about: t("The signals the scanner looks for.", "Les signaux que cherche le scanner."),
      code: `suspicious_keywords = ["hack", "trojan", "virus", "malware", "keylogger"]
dangerous_extensions = [".exe", ".bat", ".vbs", ".scr", ".dll", ".ps1"]
suspicious_patterns = [b"eval(", b"exec(", b"cmd.exe", b"powershell", b"import os"]`,
    },
  },

  "chat-server": {
    deep: [
      {
        title: t("Waiting at the door", "Attendre à la porte"),
        text: t(
          "The server opens a socket, binds it to port 8080 and waits. Each new person gets the first free place out of ten and the next number, so the first to arrive is Client 1.",
          "Le serveur ouvre un socket, l'attache au port 8080 et attend. Chaque nouvelle personne reçoit la première place libre sur dix et le numéro suivant : la première arrivée est le client 1.",
        ),
      },
      {
        title: t("Passing it on", "Faire passer"),
        text: t(
          "When a line arrives, the server puts the sender's number in front and sends it to every other place that is taken. The sender does not get a copy, because they can already see what they typed.",
          "Quand une ligne arrive, le serveur ajoute le numéro de l'expéditeur et l'envoie à toutes les autres places occupées. L'expéditeur n'en reçoit pas de copie : il voit déjà ce qu'il a écrit.",
        ),
      },
      {
        title: t("Talking and listening at once", "Parler et écouter à la fois"),
        text: t(
          "Reading the keyboard stops a program until you press Enter. The client listens in a second thread, so messages still appear while you think about yours.",
          "Lire le clavier arrête un programme jusqu'à la touche Entrée. Le client écoute dans un second fil : les messages s'affichent pendant que vous réfléchissez au vôtre.",
        ),
      },
      {
        title: t("Leaving politely", "Partir proprement"),
        text: t(
          "When somebody disconnects, their thread closes the socket, frees the place for the next person and ends. The others notice nothing.",
          "Quand quelqu'un se déconnecte, son fil ferme le socket, libère la place pour le suivant et se termine. Les autres ne remarquent rien.",
        ),
      },
    ],
    tools: [
      { name: "arpa/inet.h", role: t("Opens the network connection and turns the port into network format", "Ouvre la connexion réseau et met le port au format du réseau") },
      { name: "pthread.h", role: t("Runs one thread per person, and the lock that protects the list", "Lance un fil par personne, et le verrou qui protège la liste") },
      { name: "unistd.h", role: t("Closes connections", "Ferme les connexions") },
      { name: "stdio.h, stdlib.h, string.h", role: t("Text, memory and errors", "Texte, mémoire et erreurs") },
    ],
    sample: {
      file: "Codes/server.c",
      about: t("The heart of the chat: everybody but the sender gets the message.", "Le cœur du chat : tout le monde reçoit le message, sauf l'expéditeur."),
      code: `for (int i = 0; i < MAX_CLIENTS; ++i) {
    if (client_sockets[i] != 0 && client_sockets[i] != sender_socket) {
        if (send(client_sockets[i], message, strlen(message), 0) < 0) {
            perror("Send message failed");
            break;
        }
    }
}`,
    },
  },

  "blockchain-in-c": {
    deep: [
      {
        title: t("Why a chain resists changes", "Pourquoi une chaîne résiste"),
        text: t(
          "Each block carries a copy of the previous block's hash. Change old data and its hash changes, so the copy in the next block no longer matches. To hide it, you would have to rewrite every block that follows.",
          "Chaque bloc porte une copie de l'empreinte du précédent. Modifiez une ancienne donnée : son empreinte change et la copie du bloc suivant ne correspond plus. Pour le cacher, il faudrait réécrire tous les blocs suivants.",
        ),
      },
      {
        title: t("Mining, as a sketch", "Le minage, en esquisse"),
        text: t(
          "The loop tries up to a million values of the nonce and looks for a hash that starts with four zeros. With the stand-in hash that target cannot be reached. A real hash function is the missing piece, and the obvious next step.",
          "La boucle essaie jusqu'à un million de valeurs du nonce et cherche une empreinte qui commence par quatre zéros. Avec l'empreinte simplifiée, cette cible est hors d'atteinte. Une vraie fonction de hachage est la pièce manquante, et la suite logique.",
        ),
      },
      {
        title: t("Out of memory, into a file", "De la mémoire au fichier"),
        text: t(
          "A second module copies each block into a record without its pointer and writes it to a binary file. An address in memory means nothing after a restart, so the links are rebuilt on reading.",
          "Un second module copie chaque bloc dans un enregistrement sans pointeur et l'écrit dans un fichier binaire. Une adresse mémoire ne veut plus rien dire après un redémarrage : les liens sont reconstruits à la lecture.",
        ),
      },
    ],
    sample: {
      file: "src/blockchain.c",
      about: t("The whole idea of a blockchain, in one loop.", "Toute l'idée d'une blockchain, en une boucle."),
      code: `while (current != NULL) {
    if (prev != NULL && strcmp(current->prevHash, calculateHash(prev)) != 0) {
        return 0; // Invalid chain if hashes don't match
    }
    prev = current;
    current = current->next;
}
return 1; // Valid chain`,
    },
  },
};
