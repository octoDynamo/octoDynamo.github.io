import type { Text } from "@/lib/i18n";

/**
 * Numbers and pictures for the project pages.
 * Every number was counted in the public code, or comes from running it, on 28 December 2026.
 * Screenshots show the real interfaces, filled with sample data.
 */
export type Shot = { src: string; width: number; height: number; alt: Text; caption: Text };
export type Detail = {
  metrics?: { value: Text; label: Text }[];
  /** Metrics come from the CV or a design, not from counting code. */
  uncounted?: boolean;
  charts?: ({ title: Text; note?: Text; rows: { label: Text; value: number }[] })[];
  flow?: { title: Text; steps: Text[] };
  shots?: Shot[];
  terminal?: { title: Text; lines: string };
  choices?: { title: Text; text: Text }[];
};

const same = (s: string): Text => ({ en: s, fr: s });
const num = (n: number): Text => ({ en: n.toLocaleString("en-US"), fr: n.toLocaleString("fr-FR").replace(/\s/g, "\u00a0") });
const app = (name: string, alt: Text, caption: Text, width = 1500, height = 938): Shot => ({ src: `/projects/${name}.webp`, width, height, alt, caption });

export const details: Record<string, Detail> = {
  "grc-ai-analyzer": {
    metrics: [
      { value: num(23), label: { en: "API endpoints", fr: "points d'accès API" } },
      { value: num(3), label: { en: "standards checked at once", fr: "référentiels évalués ensemble" } },
      { value: num(37), label: { en: "control areas checked per report", fr: "domaines contrôlés par rapport" } },
      { value: num(5140), label: { en: "lines of Python and TypeScript", fr: "lignes de Python et TypeScript" } },
    ],
    shots: [
      app("grc-dashboard", { en: "Dashboard with four counters and three compliance gauges", fr: "Tableau de bord avec quatre compteurs et trois jauges de conformité" }, { en: "The dashboard averages compliance per standard. Sample data.", fr: "Le tableau de bord calcule la conformité moyenne par référentiel. Données d'exemple." }),
      app("grc-risks", { en: "Risk matrix plotting probability against impact, above a table of risks", fr: "Matrice des risques, probabilité et impact, au-dessus d'un tableau" }, { en: "Risks placed by probability and impact, then ranked. Sample data.", fr: "Risques placés par probabilité et impact, puis classés. Données d'exemple." }),
      app("grc-plan", { en: "List of recommended actions with priority, effort and status", fr: "Liste d'actions avec priorité, effort et statut" }, { en: "An action plan with priority, effort and status. Sample data.", fr: "Un plan d'action avec priorité, effort et statut. Données d'exemple." }),
      app("grc-chat", { en: "Chat assistant answering a question about the report", fr: "Assistant répondant à une question sur le rapport" }, { en: "The chat about a report. The question and answer are examples.", fr: "Le chat sur un rapport. La question et la réponse sont des exemples." }),
    ],
    flow: {
      title: { en: "From document to action plan", fr: "Du document au plan d'action" },
      steps: [
        { en: "Upload PDF, Word or Excel", fr: "Import PDF, Word ou Excel" },
        { en: "Extract the text", fr: "Extraction du texte" },
        { en: "Split and embed", fr: "Découpage et embeddings" },
        { en: "Store in ChromaDB", fr: "Stockage dans ChromaDB" },
        { en: "Analyse with Mistral", fr: "Analyse par Mistral" },
        { en: "Risks, gaps and plan", fr: "Risques, écarts et plan" },
      ],
    },
    charts: [{
      title: { en: "Control areas checked, by standard", fr: "Domaines contrôlés, par référentiel" },
      rows: [
        { label: { en: "ISO 27001", fr: "ISO 27001" }, value: 14 },
        { label: { en: "GDPR", fr: "RGPD" }, value: 12 },
        { label: { en: "Law 09-08", fr: "Loi 09-08" }, value: 11 },
      ],
    }, {
      title: { en: "API endpoints by module", fr: "Points d'accès API par module" },
      rows: [
        { label: { en: "Administration", fr: "Administration" }, value: 7 },
        { label: { en: "Analyses", fr: "Analyses" }, value: 6 },
        { label: { en: "Reports", fr: "Rapports" }, value: 4 },
        { label: { en: "Sign-in", fr: "Connexion" }, value: 2 },
        { label: { en: "Export", fr: "Export" }, value: 2 },
        { label: { en: "Chat", fr: "Chat" }, value: 1 },
        { label: { en: "Recommendations", fr: "Recommandations" }, value: 1 },
      ],
    }],
    choices: [
      {
        title: { en: "Embeddings run locally", fr: "Embeddings en local" },
        text: { en: "A multilingual model turns each passage into a vector on the server, so reports written in French can be searched by meaning.", fr: "Un modèle multilingue transforme chaque passage en vecteur sur le serveur : les rapports en français se cherchent par le sens." },
      },
      {
        title: { en: "Answers start from evidence", fr: "Des réponses fondées sur le texte" },
        text: { en: "For each question, the chat retrieves the five closest passages of that report and gives them to Mistral as context.", fr: "Pour chaque question, le chat retrouve les cinq passages les plus proches dans ce rapport et les donne à Mistral comme contexte." },
      },
      {
        title: { en: "Standards are settings", fr: "Des référentiels paramétrables" },
        text: { en: "An administrator can switch a standard on or off and set its compliance threshold without touching the code.", fr: "Un administrateur active ou désactive un référentiel et règle son seuil de conformité sans toucher au code." },
      },
    ],
  },
  "ra3d-browser": {
    metrics: [
      { value: num(121), label: { en: "unit tests, all passing", fr: "tests unitaires, tous réussis" } },
      { value: num(0), label: { en: "runtime dependencies", fr: "dépendance à l'exécution" } },
      { value: same("300 ms"), label: { en: "at most, to photograph a page", fr: "au plus pour photographier une page" } },
      { value: num(30), label: { en: "commits in the first week", fr: "commits la première semaine" } },
    ],
    shots: [
      app("ra3d-map", { en: "Dark map of eight glowing page cards joined by neon lines", fr: "Carte sombre de huit pages lumineuses reliées par des néons" }, { en: "Every open page is a card. Lines show which page opened which. Sample pages.", fr: "Chaque page ouverte est une carte. Les lignes montrent quelle page en a ouvert une autre. Pages d'exemple." }),
      app("ra3d-palette", { en: "Search palette over the map with a preview of the page found", fr: "Palette de recherche sur la carte avec un aperçu de la page" }, { en: "The palette searches open pages first, then the web. Sample pages.", fr: "La palette cherche d'abord dans les pages ouvertes, puis sur le web. Pages d'exemple." }),
    ],
    flow: {
      title: { en: "What one key press does", fr: "Ce que déclenche une touche" },
      steps: [
        { en: "Hotkey", fr: "Raccourci" },
        { en: "Photograph the page", fr: "Photo de la page" },
        { en: "Send it to the hidden map", fr: "Envoi à la carte cachée" },
        { en: "Lay it over its card", fr: "Pose sur sa carte" },
        { en: "Switch to the map", fr: "Passage à la carte" },
        { en: "Zoom out", fr: "Dézoom" },
      ],
    },
    charts: [{
      title: { en: "Lines of code by part", fr: "Lignes de code par partie" },
      rows: [
        { label: { en: "Extension", fr: "Extension" }, value: 1949 },
        { label: { en: "Build and install", fr: "Construction et installation" }, value: 1405 },
        { label: { en: "Tests", fr: "Tests" }, value: 769 },
        { label: { en: "Styles", fr: "Styles" }, value: 521 },
        { label: { en: "Window script", fr: "Script de fenêtre" }, value: 484 },
      ],
    }],
    choices: [
      {
        title: { en: "Prepare first, then swap", fr: "Préparer, puis échanger" },
        text: { en: "The map gets ready while it is still hidden. Its first frame looks exactly like the page, so nobody sees the switch.", fr: "La carte se prépare pendant qu'elle est cachée. Sa première image ressemble exactement à la page : le passage est invisible." },
      },
      {
        title: { en: "Break safely", fr: "Une panne sans danger" },
        text: { en: "If a browser update breaks the window script, the normal toolbar comes back and you can keep working.", fr: "Si une mise à jour casse le script de fenêtre, la barre d'outils normale revient et on continue à travailler." },
      },
      {
        title: { en: "Wait for intent", fr: "Attendre l'intention" },
        text: { en: "The toolbar appears only when the mouse rests on the top edge. A quick pass or a click there still belongs to the page.", fr: "La barre n'apparaît que si la souris s'arrête sur le bord. Un passage rapide ou un clic appartient toujours à la page." },
      },
    ],
  },
  mailwriter: {
    metrics: [
      { value: num(0), label: { en: "messages sent to a cloud AI", fr: "message envoyé à une IA dans le cloud" } },
      { value: num(8), label: { en: "file types it can read", fr: "types de fichiers lus" } },
      { value: num(6), label: { en: "chat platforms, each with its own tone", fr: "messageries, chacune avec son ton" } },
      { value: num(5570), label: { en: "lines of Python and TypeScript", fr: "lignes de Python et TypeScript" } },
    ],
    shots: [
      app("mailwriter-chat", { en: "MailWriter showing an email received and the drafted reply", fr: "MailWriter avec un e-mail reçu et la réponse rédigée" }, { en: "Paste an email, say what you want to answer, and edit the draft. Sample text.", fr: "On colle un e-mail, on dit quoi répondre et on retouche le brouillon. Texte d'exemple." }, 1800, 1290),
      app("mailwriter-calendar", { en: "Month calendar with emails, events, follow-ups and a project period", fr: "Calendrier du mois avec e-mails, rendez-vous, relances et projet" }, { en: "The calendar feeds the drafts with real dates and free slots. Sample data.", fr: "Le calendrier fournit aux brouillons de vraies dates et des créneaux libres. Données d'exemple." }, 1800, 1290),
      app("mailwriter-docs", { en: "Document library with a PDF, an Excel file and slides", fr: "Bibliothèque avec un PDF, un fichier Excel et une présentation" }, { en: "Ask questions about your own files. Sample documents.", fr: "On pose des questions sur ses propres fichiers. Documents d'exemple." }, 1800, 1290),
    ],
    flow: {
      title: { en: "From an email to a reply", fr: "De l'e-mail à la réponse" },
      steps: [
        { en: "Paste the email", fr: "Coller l'e-mail" },
        { en: "Find its conversation", fr: "Retrouver le fil" },
        { en: "Work out dates and free slots", fr: "Calculer dates et créneaux" },
        { en: "Draft on this computer", fr: "Rédiger sur l'ordinateur" },
        { en: "Check facts and grammar", fr: "Vérifier faits et grammaire" },
        { en: "Plan the follow-up", fr: "Prévoir la relance" },
      ],
    },
    charts: [{
      title: { en: "Lines of code by part", fr: "Lignes de code par partie" },
      rows: [
        { label: { en: "Interface", fr: "Interface" }, value: 3125 },
        { label: { en: "Logic and languages", fr: "Logique et langues" }, value: 1541 },
        { label: { en: "Python server", fr: "Serveur Python" }, value: 806 },
        { label: { en: "Styles", fr: "Styles" }, value: 97 },
      ],
    }],
    choices: [
      {
        title: { en: "Closed to the outside", fr: "Fermé à l'extérieur" },
        text: { en: "The server answers only to this computer, and only to MailWriter's own page. Another website open in the browser cannot call it.", fr: "Le serveur ne répond qu'à cet ordinateur, et qu'à la page de MailWriter. Un autre site ouvert dans le navigateur ne peut pas l'appeler." },
      },
      {
        title: { en: "Sized for a normal PC", fr: "Pensé pour un PC normal" },
        text: { en: "Prompts are kept to what fits an 8 GB graphics card. Questions about documents are embedded on the processor, so the writing model never has to leave the card.", fr: "Les demandes tiennent dans une carte graphique de 8 Go. Les questions sur les documents passent par le processeur : le modèle qui rédige reste toujours sur la carte." },
      },
      {
        title: { en: "Small parts can be missing", fr: "Des parties facultatives" },
        text: { en: "Without the document readers or the grammar checker, the rest of the app keeps working and says what to install.", fr: "Sans les lecteurs de documents ou le correcteur, le reste de l'application marche et dit quoi installer." },
      },
    ],
  },
  flouss: {
    metrics: [
      { value: num(126), label: { en: "automatic checks, all passing", fr: "contrôles automatiques, tous réussis" } },
      { value: num(133), label: { en: "everyday words understood", fr: "mots du quotidien compris" } },
      { value: num(3), label: { en: "languages mixed: French, English, Darija", fr: "langues mélangées : français, anglais, darija" } },
      { value: num(5068), label: { en: "lines of code", fr: "lignes de code" } },
    ],
    shots: [
      app("flouss-home", { en: "Flouss home screen with balances, and quick add splitting one sentence into three expenses", fr: "Accueil de Flouss avec les soldes, et ajout rapide qui découpe une phrase en trois dépenses" }, { en: "Left: what is left until payday. Right: one sentence becomes three expenses. Sample data.", fr: "À gauche : ce qui reste jusqu'à la paie. À droite : une phrase devient trois dépenses. Données d'exemple." }, 1788, 1868),
      app("flouss-insights", { en: "Spending chart with budgets, and the advisor judging a purchase", fr: "Graphique des dépenses avec budgets, et le conseiller qui juge un achat" }, { en: "Left: spending in this pay cycle. Right: the advisor. Sample data and sample answers.", fr: "À gauche : les dépenses du cycle de paie. À droite : le conseiller. Données et réponses d'exemple." }, 1788, 1868),
    ],
    flow: {
      title: { en: "The life of an expense", fr: "La vie d'une dépense" },
      steps: [
        { en: "Type or dictate a sentence", fr: "Écrire ou dicter une phrase" },
        { en: "Split into expenses", fr: "Découper en dépenses" },
        { en: "Save on the phone", fr: "Enregistrer sur le téléphone" },
        { en: "Sync when online", fr: "Synchroniser en ligne" },
        { en: "Update budgets and forecast", fr: "Mettre à jour budgets et prévision" },
        { en: "Judge it if it is large", fr: "La juger si elle est grosse" },
      ],
    },
    charts: [{
      title: { en: "Automatic checks by part", fr: "Contrôles automatiques par partie" },
      note: { en: "All 126 passed when run on 28 December 2026.", fr: "Les 126 ont réussi le 28 décembre 2026." },
      rows: [
        { label: { en: "Sentence reader", fr: "Lecture des phrases" }, value: 35 },
        { label: { en: "Advisor", fr: "Conseiller" }, value: 28 },
        { label: { en: "Facts for the advisor", fr: "Chiffres du conseiller" }, value: 24 },
        { label: { en: "Sync", fr: "Synchronisation" }, value: 20 },
        { label: { en: "Budgets and forecast", fr: "Budgets et prévision" }, value: 12 },
        { label: { en: "Alerts", fr: "Alertes" }, value: 7 },
      ],
    }, {
      title: { en: "Lines of code by part", fr: "Lignes de code par partie" },
      rows: [
        { label: { en: "Screens and styles", fr: "Écrans et styles" }, value: 2622 },
        { label: { en: "Logic", fr: "Logique" }, value: 1193 },
        { label: { en: "Database and server", fr: "Base et serveur" }, value: 454 },
        { label: { en: "Tests", fr: "Tests" }, value: 452 },
        { label: { en: "Advisor", fr: "Conseiller" }, value: 303 },
      ],
    }],
    choices: [
      {
        title: { en: "A mailbox instead of a live line", fr: "Une boîte aux lettres, pas un appel" },
        text: { en: "The phone never talks to the laptop directly. Questions and answers pass through the database, so nothing is lost when the laptop is off.", fr: "Le téléphone ne parle jamais directement à l'ordinateur. Questions et réponses passent par la base : rien ne se perd quand il est éteint." },
      },
      {
        title: { en: "Money in whole numbers", fr: "L'argent en nombres entiers" },
        text: { en: "Amounts are stored in centimes. Computers round decimals, and a budget app must never lose one.", fr: "Les montants sont stockés en centimes. Les ordinateurs arrondissent les décimales, et une application de budget ne doit jamais en perdre." },
      },
      {
        title: { en: "Silence unless it matters", fr: "Le silence, sauf si c'est utile" },
        text: { en: "The advisor notifies only for risky purchases and reports. The design notes list nagging as a failure, even if the feature works.", fr: "Le conseiller ne notifie que pour les achats risqués et les rapports. Les notes de conception classent le harcèlement parmi les échecs, même si la fonction marche." },
      },
    ],
  },
  "iam-platform": {
    uncounted: true,
    metrics: [
      { value: num(3), label: { en: "protections built in: RBAC, MFA and JWT", fr: "protections : RBAC, MFA et JWT" } },
      { value: num(2), label: { en: "sides covered: Angular and ASP.NET Core", fr: "côtés couverts : Angular et ASP.NET Core" } },
      { value: same("06–08/2025"), label: { en: "summer internship", fr: "stage d'été" } },
    ],
    flow: {
      title: { en: "How these protections fit together, in general", fr: "Comment ces protections s'enchaînent, en général" },
      steps: [
        { en: "Sign in", fr: "Connexion" },
        { en: "Confirm with a second factor", fr: "Second facteur" },
        { en: "Receive a signed token", fr: "Jeton signé" },
        { en: "Check the role", fr: "Contrôle du rôle" },
        { en: "Allow or refuse", fr: "Accès ou refus" },
      ],
    },
    choices: [
      {
        title: { en: "RBAC: rights follow the role", fr: "RBAC : les droits suivent le rôle" },
        text: { en: "Permissions belong to roles rather than to people, so changing someone's job means changing one role.", fr: "Les permissions appartiennent aux rôles, pas aux personnes : changer de poste revient à changer de rôle." },
      },
      {
        title: { en: "MFA: a password is not enough", fr: "MFA : un mot de passe ne suffit pas" },
        text: { en: "A second proof stops an attacker who only has a stolen password.", fr: "Une seconde preuve arrête un attaquant qui n'a qu'un mot de passe volé." },
      },
      {
        title: { en: "JWT: proof with every request", fr: "JWT : une preuve à chaque requête" },
        text: { en: "The server checks a signed token on each call instead of trusting the browser.", fr: "Le serveur vérifie un jeton signé à chaque appel au lieu de faire confiance au navigateur." },
      },
    ],
  },
  "multi-agent-assistant": {
    uncounted: true,
    metrics: [
      { value: num(3), label: { en: "specialised agents", fr: "agents spécialisés" } },
      { value: num(2), label: { en: "ways to ask: text and voice", fr: "façons de demander : texte et voix" } },
      { value: num(5), label: { en: "outside services in the design", fr: "services externes prévus" } },
      { value: num(1), label: { en: "message bus between them all", fr: "bus de messages pour tous" } },
    ],
    shots: [
      app("multi-agent-diagram", { en: "Architecture diagram: interfaces, backend, three agents, storage and external services", fr: "Diagramme d'architecture : interfaces, backend, trois agents, stockage et services externes" }, { en: "The architecture diagram.", fr: "Le diagramme d'architecture." }, 2200, 533),
    ],
    flow: {
      title: { en: "The path of a request", fr: "Le trajet d'une demande" },
      steps: [
        { en: "Ask by text or voice", fr: "Demande par texte ou voix" },
        { en: "FastAPI receives it", fr: "Réception par FastAPI" },
        { en: "Redis passes it on", fr: "Transmission par Redis" },
        { en: "The right agent works", fr: "Travail du bon agent" },
        { en: "MongoDB remembers", fr: "Mémoire dans MongoDB" },
      ],
    },
    choices: [
      {
        title: { en: "Agents never call each other", fr: "Les agents ne s'appellent pas" },
        text: { en: "They exchange messages over Redis, so one agent can change or stop without breaking the rest.", fr: "Ils échangent des messages via Redis : un agent peut changer ou s'arrêter sans casser les autres." },
      },
      {
        title: { en: "Two kinds of memory", fr: "Deux mémoires" },
        text: { en: "MongoDB keeps tasks and events for good. Redis keeps preferences close for fast answers.", fr: "MongoDB conserve les tâches et événements. Redis garde les préférences à portée pour répondre vite." },
      },
    ],
  },
  "smart-assistant": {
    metrics: [
      { value: num(5), label: { en: "kinds of lookup: weather, recipes, news, wiki, web", fr: "recherches : météo, recettes, actualités, wiki, web" } },
      { value: num(4), label: { en: "agents started together", fr: "agents lancés ensemble" } },
      { value: num(1530), label: { en: "lines of Java", fr: "lignes de Java" } },
      { value: num(29), label: { en: "commits in nine days", fr: "commits en neuf jours" } },
    ],
    shots: [
      app("smart-assistant", { en: "Dark desktop window with a command field and a table of tasks", fr: "Fenêtre sombre avec un champ de commande et un tableau de tâches" }, { en: "Type a command in French and the right agent answers. Sample tasks.", fr: "On tape une commande en français et le bon agent répond. Tâches d'exemple." }, 1772, 886),
    ],
    flow: {
      title: { en: "Adding a task", fr: "Ajouter une tâche" },
      steps: [
        { en: "Type a command", fr: "Taper une commande" },
        { en: "Read the date and priority", fr: "Lire la date et la priorité" },
        { en: "Ask the event agent if the time is free", fr: "Demander à l'agent d'événements si le créneau est libre" },
        { en: "Save, or report the conflict", fr: "Enregistrer ou signaler le conflit" },
      ],
    },
    charts: [{
      title: { en: "Lines of code in the main classes", fr: "Lignes de code des classes principales" },
      rows: [
        { label: { en: "Window", fr: "Fenêtre" }, value: 360 },
        { label: { en: "Task agent", fr: "Agent de tâches" }, value: 345 },
        { label: { en: "Client agent", fr: "Agent client" }, value: 258 },
        { label: { en: "Search agent", fr: "Agent de recherche" }, value: 236 },
        { label: { en: "Event agent", fr: "Agent d'événements" }, value: 223 },
      ],
    }],
    choices: [
      {
        title: { en: "One job per agent", fr: "Un métier par agent" },
        text: { en: "Each agent has its own code and its own messages, so a new skill does not disturb the others.", fr: "Chaque agent a son code et ses messages : une nouvelle compétence ne dérange pas les autres." },
      },
      {
        title: { en: "Conflicts have a margin", fr: "Une marge entre les rendez-vous" },
        text: { en: "The event agent treats anything within an hour of an existing event as a conflict.", fr: "L'agent d'événements considère comme conflit tout ce qui tombe à moins d'une heure d'un événement." },
      },
    ],
  },
  "blockchain-in-c": {
    charts: [{
      title: { en: "What a block is made of, in bytes", fr: "De quoi est fait un bloc, en octets" },
      note: { en: "Sizes of the fields on a 64-bit computer, without padding.", fr: "Taille des champs sur un ordinateur 64 bits, sans les octets d'alignement." },
      rows: [
        { label: { en: "Data", fr: "Données" }, value: 255 },
        { label: { en: "Previous hash", fr: "Empreinte précédente" }, value: 65 },
        { label: { en: "Own hash", fr: "Sa propre empreinte" }, value: 65 },
        { label: { en: "Time", fr: "Date" }, value: 8 },
        { label: { en: "Link to the next", fr: "Lien vers le suivant" }, value: 8 },
        { label: { en: "Number", fr: "Numéro" }, value: 4 },
        { label: { en: "Nonce", fr: "Nonce" }, value: 4 },
      ],
    }],
    metrics: [
      { value: num(7), label: { en: "functions in the public header", fr: "fonctions dans l'en-tête public" } },
      { value: num(279), label: { en: "lines of C", fr: "lignes de C" } },
      { value: num(0), label: { en: "outside libraries", fr: "bibliothèque externe" } },
    ],
    flow: {
      title: { en: "Each block points to the next and remembers the last", fr: "Chaque bloc mène au suivant et se souvient du précédent" },
      steps: [
        { en: "Genesis block", fr: "Bloc d'origine" },
        { en: "Block 1 + previous hash", fr: "Bloc 1 + empreinte précédente" },
        { en: "Block 2 + previous hash", fr: "Bloc 2 + empreinte précédente" },
        { en: "Walk the chain and compare", fr: "Parcourir et comparer" },
      ],
    },
    choices: [
      {
        title: { en: "A linked list, not an array", fr: "Une liste chaînée, pas un tableau" },
        text: { en: "A block only needs to know its neighbour, and the chain can grow without copying anything.", fr: "Un bloc n'a besoin que de son voisin, et la chaîne grandit sans rien recopier." },
      },
      {
        title: { en: "Validation is a walk", fr: "Valider, c'est parcourir" },
        text: { en: "The check recomputes each block's hash and compares it with what the next block remembers.", fr: "Le contrôle recalcule l'empreinte de chaque bloc et la compare à celle que retient le bloc suivant." },
      },
    ],
  },
  "chat-server": {
    metrics: [
      { value: num(10), label: { en: "people connected at once", fr: "personnes connectées à la fois" } },
      { value: num(163), label: { en: "lines of C", fr: "lignes de C" } },
      { value: num(0), label: { en: "external libraries", fr: "bibliothèque externe" } },
    ],
    charts: [{
      title: { en: "Lines of code by function", fr: "Lignes de code par fonction" },
      rows: [
        { label: { en: "Server: accept people", fr: "Serveur : accueillir" }, value: 55 },
        { label: { en: "Server: serve one person", fr: "Serveur : servir une personne" }, value: 33 },
        { label: { en: "Client: connect and send", fr: "Client : se connecter, envoyer" }, value: 33 },
        { label: { en: "Server: pass messages on", fr: "Serveur : transmettre" }, value: 12 },
        { label: { en: "Client: listen", fr: "Client : écouter" }, value: 10 },
      ],
    }],
    flow: {
      title: { en: "The path of a message", fr: "Le chemin d'un message" },
      steps: [
        { en: "Client 1 types a line", fr: "Le client 1 écrit une ligne" },
        { en: "It travels over TCP", fr: "Elle voyage en TCP" },
        { en: "The server adds \"[Client 1]\"", fr: "Le serveur ajoute « [Client 1] »" },
        { en: "Everybody else receives it", fr: "Tous les autres la reçoivent" },
      ],
    },
    choices: [
      {
        title: { en: "One thread per person", fr: "Un fil par personne" },
        text: { en: "Somebody who stays silent only blocks their own thread. Everybody else keeps chatting.", fr: "Quelqu'un qui se tait ne bloque que son propre fil. Les autres continuent à discuter." },
      },
      {
        title: { en: "A lock on the guest list", fr: "Un verrou sur la liste" },
        text: { en: "All threads share the list of connected people. A mutex lets only one of them use it at a time, so it never changes while a message is being passed on.", fr: "Tous les fils partagent la liste des personnes connectées. Un mutex n'en laisse passer qu'un à la fois : elle ne change jamais pendant qu'un message est transmis." },
      },
    ],
  },
  "scheduling-simulator": {
    metrics: [
      { value: num(4), label: { en: "algorithms to compare", fr: "algorithmes à comparer" } },
      { value: num(183), label: { en: "lines of Python", fr: "lignes de Python" } },
      { value: { en: "5.75", fr: "5,75" }, label: { en: "best average wait in the sample below", fr: "meilleure attente moyenne dans l'exemple" } },
    ],
    charts: [{
      title: { en: "Average wait by algorithm, in time units", fr: "Attente moyenne par algorithme, en unités de temps" },
      note: { en: "Computed with the project's own functions on the same four sample processes. Lower is better.", fr: "Calculé avec les fonctions du projet sur les quatre mêmes processus d'exemple. Moins, c'est mieux." },
      rows: [
        { label: { en: "Shortest job first", fr: "Plus court d'abord" }, value: 5.75 },
        { label: { en: "First come, first served", fr: "Premier arrivé, premier servi" }, value: 7.75 },
        { label: { en: "Priority", fr: "Priorité" }, value: 8.25 },
        { label: { en: "Round-robin, quantum 3", fr: "Tourniquet, quantum 3" }, value: 9.5 },
      ],
    }],
    shots: (
      [
        ["fcfs", "First come, first served", "Premier arrivé, premier servi"],
        ["sjf", "Shortest job first", "Plus court d'abord"],
        ["rr", "Round-robin, quantum 3", "Tourniquet, quantum 3"],
        ["prio", "Priority", "Priorité"],
      ] as const
    ).map(([id, en, fr]) => app(`sched-${id}`, { en: `Gantt chart of four processes: ${en}`, fr: `Diagramme de Gantt de quatre processus : ${fr}` }, { en: `${en}. Same four sample processes.`, fr: `${fr}. Les quatre mêmes processus.` }, 1028, 612)),
    choices: [
      {
        title: { en: "Same input, four outcomes", fr: "Une entrée, quatre résultats" },
        text: { en: "All algorithms read the same process list and return the same kind of result, so one chart can draw any of them.", fr: "Tous les algorithmes lisent la même liste et renvoient le même type de résultat : un seul graphique suffit." },
      },
      {
        title: { en: "Fair is not always fast", fr: "Équitable ne veut pas dire rapide" },
        text: { en: "In this sample, round-robin serves everyone early but waits the longest on average.", fr: "Dans cet exemple, le tourniquet sert tout le monde tôt, mais l'attente moyenne est la plus longue." },
      },
    ],
  },
  "antivirus-firewall": {
    metrics: [
      { value: num(2), label: { en: "ways to catch a file: signature and clues", fr: "façons de repérer un fichier : signature et indices" } },
      { value: num(4), label: { en: "kinds of clue: name, extension, size, content", fr: "types d'indice : nom, extension, taille, contenu" } },
      { value: num(274), label: { en: "lines of Python", fr: "lignes de Python" } },
    ],
    terminal: {
      title: { en: "A real scan of five harmless sample files", fr: "Une vraie analyse de cinq fichiers d'exemple inoffensifs" },
      lines: `$ python antivirus.py
Starting antivirus scan...

Malware detected in the following files:
./test_files\\invoice.pdf

Suspicious files detected (heuristic analysis):
./test_files\\empty.log - Reasons: File size is zero (empty file)
./test_files\\keylogger_report.txt - Reasons: Suspicious keyword in file name
./test_files\\setup.bat - Reasons: Dangerous file extension`,
    },
    charts: [{
      title: { en: "Rules in the scanner, by what they look at", fr: "Règles du scanner, selon ce qu'elles regardent" },
      rows: [
        { label: { en: "Extension", fr: "Extension" }, value: 6 },
        { label: { en: "File name", fr: "Nom du fichier" }, value: 5 },
        { label: { en: "Content", fr: "Contenu" }, value: 5 },
        { label: { en: "Size", fr: "Taille" }, value: 2 },
      ],
    }, {
      title: { en: "What that scan decided", fr: "Le verdict de cette analyse" },
      note: { en: "One sample file's hash was added to the signature list for the test.", fr: "L'empreinte d'un fichier d'exemple a été ajoutée aux signatures pour le test." },
      rows: [
        { label: { en: "Suspicious", fr: "Suspects" }, value: 3 },
        { label: { en: "Matched a signature", fr: "Signature reconnue" }, value: 1 },
        { label: { en: "Clean", fr: "Sains" }, value: 1 },
      ],
    }],
    flow: {
      title: { en: "How a file is judged", fr: "Comment un fichier est jugé" },
      steps: [
        { en: "Compute its hash", fr: "Calculer son empreinte" },
        { en: "Compare with known signatures", fr: "Comparer aux signatures connues" },
        { en: "Look for clues", fr: "Chercher des indices" },
        { en: "Quarantine or report", fr: "Quarantaine ou signalement" },
      ],
    },
    choices: [
      {
        title: { en: "Certain and suspicious are different", fr: "Certain n'est pas suspect" },
        text: { en: "Only a signature match moves a file to quarantine. A clue is reported, because an odd name is not proof.", fr: "Seule une signature reconnue envoie un fichier en quarantaine. Un indice est signalé : un nom étrange n'est pas une preuve." },
      },
      {
        title: { en: "Rules that change while it runs", fr: "Des règles modifiables à chaud" },
        text: { en: "The firewall's menu runs beside the traffic monitor, so an address can be blocked without a restart.", fr: "Le menu du pare-feu tourne à côté de la surveillance : on bloque une adresse sans redémarrer." },
      },
    ],
  },
};
