import type { Text } from "@/lib/i18n";
import type { Pack } from "@/lib/art";
import { deep, type Deep } from "./deep";
import { details, type Detail } from "./details";

export const codes = ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9", "P10", "P11"] as const;
export type Code = (typeof codes)[number];

export type Project = Detail & Deep & {
  code: Code;
  slug: string;
  name: Text;
  pitch: Text;
  kind: Text;
  year?: string;
  stack: string[];
  repo?: string;
  pack: Pack;
  /** Left out while details are missing: the machine then says "Restocking soon". */
  story?: { why: Text; what: Text[]; how: Text; note?: Text };
};

const gh = (repo: string) => `https://github.com/octoDynamo/${repo}`;

const stock: Project[] = [
  {
    code: "P3",
    slug: "mailwriter",
    name: { en: "MailWriter", fr: "MailWriter" },
    pitch: {
      en: "An email assistant that writes in your style and never leaves your computer.",
      fr: "Un assistant e-mail qui écrit dans votre style et ne quitte jamais votre ordinateur.",
    },
    kind: { en: "Local AI assistant", fr: "Assistant IA local" },
    year: "2026",
    stack: ["Ollama", "Qwen3", "Python", "React", "TypeScript", "SQLite", "LanguageTool"],
    repo: gh("MailWriter"),
    pack: { shape: "carton", icon: "mail", color: "#16a3c9" },
    story: {
      why: {
        en: "Asking an online AI to answer an email means handing it somebody else's private message. MailWriter does the same job with a model that runs on your own computer.",
        fr: "Demander à une IA en ligne de répondre à un e-mail, c'est lui confier le message privé de quelqu'un d'autre. MailWriter fait le même travail avec un modèle qui tourne sur votre ordinateur.",
      },
      what: [
        { en: "Replies to emails, writes new ones, and improves drafts, in French, English or Arabic.", fr: "Répond aux e-mails, en rédige de nouveaux et améliore des brouillons, en français, anglais ou arabe." },
        { en: "Writes short messages for Teams, Slack, WhatsApp, LinkedIn or SMS, each in the right tone.", fr: "Écrit des messages courts pour Teams, Slack, WhatsApp, LinkedIn ou SMS, chacun avec le bon ton." },
        { en: "Plans sendings and follow-ups in a calendar, and proposes your free slots.", fr: "Prévoit envois et relances dans un calendrier, et propose vos créneaux libres." },
        { en: "Summarises PDF, Word, Excel and PowerPoint files, and answers questions about them with sources.", fr: "Résume des fichiers PDF, Word, Excel et PowerPoint, et répond à vos questions en citant ses sources." },
      ],
      how: {
        en: "A React page talks to two local helpers: Ollama, which runs the language model, and a small Python server that reads documents, checks grammar and keeps your profile.",
        fr: "Une page React parle à deux aides locales : Ollama, qui fait tourner le modèle de langage, et un petit serveur Python qui lit les documents, vérifie la grammaire et garde votre profil.",
      },
    },
  },
  {
    code: "P4",
    slug: "flouss",
    name: { en: "Flouss", fr: "Flouss" },
    pitch: {
      en: "A money app that understands \"taxi 35 cash\" and tells you if you will reach payday.",
      fr: "Une application de budget qui comprend « taxi 35 cash » et vous dit si vous tiendrez jusqu'à la paie.",
    },
    kind: { en: "Finance app", fr: "Application de budget" },
    year: "2026",
    stack: ["React", "Dexie", "Supabase", "PostgreSQL", "Ollama", "Transformers.js", "PWA"],
    repo: gh("money"),
    pack: { shape: "can", icon: "coin", color: "#d9a93a" },
    story: {
      why: {
        en: "A budget app is easy to abandon when adding an expense takes too long. In Flouss (Darija for \"money\") you type or dictate a sentence, the way you would tell a friend, and it does the rest.",
        fr: "On abandonne vite une application de budget quand ajouter une dépense prend trop de temps. Dans Flouss (« argent » en darija), on écrit ou on dicte une phrase, comme à un ami, et l'application fait le reste.",
      },
      what: [
        { en: "Turns one sentence into several expenses, with category, account and date.", fr: "Transforme une phrase en plusieurs dépenses, avec catégorie, compte et date." },
        { en: "Forecasts whether your money lasts until the next payday.", fr: "Prévoit si l'argent durera jusqu'à la prochaine paie." },
        { en: "Follows budgets, monthly charges and savings goals, and warns you in time.", fr: "Suit budgets, charges mensuelles et objectifs d'épargne, et prévient à temps." },
        { en: "Answers questions about your money and judges large purchases, with a local AI.", fr: "Répond aux questions sur votre argent et juge les gros achats, avec une IA locale." },
        { en: "Works offline, and takes expenses from a Siri shortcut.", fr: "Marche hors ligne et accepte les dépenses depuis un raccourci Siri." },
      ],
      how: {
        en: "The app keeps its own database on the phone and syncs with Supabase in the background. The calculations are plain functions shared by the app, the server and the advisor, so all three always give the same number.",
        fr: "L'application garde sa propre base sur le téléphone et se synchronise avec Supabase en arrière-plan. Les calculs sont de simples fonctions partagées par l'application, le serveur et le conseiller : tous donnent toujours le même chiffre.",
      },
    },
  },
  {
    code: "P1",
    slug: "grc-ai-analyzer",
    name: { en: "GRC AI Analyzer", fr: "GRC AI Analyzer" },
    pitch: {
      en: "Upload a compliance report and get its risks, gaps and an action plan.",
      fr: "Importez un rapport de conformité : risques, écarts et plan d'action en sortent.",
    },
    kind: { en: "AI platform", fr: "Plateforme IA" },
    year: "2026",
    stack: ["Mistral AI", "FastAPI", "React", "TypeScript", "PostgreSQL", "ChromaDB", "MinIO", "Docker"],
    repo: gh("GRC-report-Analyser"),
    pack: { shape: "box", icon: "shield", color: "#e8394a" },
    story: {
      why: {
        en: "Governance, risk and compliance reports take experts a long time to read. I built this platform as my final-year internship project at Evolvity Partners. It automates the first pass, from the raw document to a prioritised plan.",
        fr: "Les rapports de gouvernance, risques et conformité demandent beaucoup de temps aux experts. J'ai construit cette plateforme pour mon stage de fin d'études chez Evolvity Partners. Elle automatise la première lecture, du document brut au plan d'action priorisé.",
      },
      what: [
        {
          en: "Reads PDF, Word and Excel reports.",
          fr: "Lit les rapports PDF, Word et Excel.",
        },
        {
          en: "Extracts risks and scores them by probability and impact.",
          fr: "Extrait les risques et les note selon leur probabilité et leur impact.",
        },
        {
          en: "Checks the report against ISO 27001, GDPR and Morocco's Law 09-08.",
          fr: "Évalue le rapport selon l'ISO 27001, le RGPD et la loi marocaine 09-08.",
        },
        {
          en: "Answers questions about the report in a chat, and exports results to PDF or Excel.",
          fr: "Répond aux questions sur le rapport dans un chat, et exporte les résultats en PDF ou Excel.",
        },
      ],
      how: {
        en: "A FastAPI backend parses each document, splits it into chunks and embeds them locally with sentence-transformers. ChromaDB stores the vectors, so the chat can retrieve the right passages before Mistral answers. PostgreSQL holds the analyses, MinIO the original files.",
        fr: "Un backend FastAPI analyse chaque document, le découpe et calcule les embeddings en local avec sentence-transformers. ChromaDB stocke les vecteurs : le chat retrouve les bons passages avant la réponse de Mistral. PostgreSQL conserve les analyses, MinIO les fichiers d'origine.",
      },
    },
  },
  {
    code: "P2",
    slug: "ra3d-browser",
    name: { en: "ra3d browser", fr: "Navigateur ra3d" },
    pitch: {
      en: "A browser with no tab bar. One hotkey zooms out to a map of every open page.",
      fr: "Un navigateur sans barre d'onglets. Un raccourci dézoome vers la carte de toutes les pages ouvertes.",
    },
    kind: { en: "Desktop browser", fr: "Navigateur de bureau" },
    year: "2026",
    stack: ["JavaScript", "WebExtensions", "LibreWolf", "CSS", "PowerShell"],
    repo: gh("ra3d-browser"),
    pack: { shape: "can", icon: "map", color: "#2f6bff" },
    story: {
      why: {
        en: "Tab bars shrink every page to a sliver of its title. ra3d lets pages fill the window and shows them as cards on a map you can move, zoom and tidy.",
        fr: "Une barre d'onglets réduit chaque page à un bout de titre. ra3d laisse les pages remplir la fenêtre et les montre comme des cartes sur un plan à déplacer, zoomer et ranger.",
      },
      what: [
        {
          en: "Switches between page and map with a hotkey or a touchpad pinch.",
          fr: "Passe de la page à la carte avec un raccourci ou un pincement au pavé tactile.",
        },
        {
          en: "Searches open pages, then history, then the web from one palette.",
          fr: "Cherche dans les pages ouvertes, puis l'historique, puis le web depuis une seule palette.",
        },
        {
          en: "Unloads sleeping pages to save memory, and brings cards back after a restart.",
          fr: "Décharge les pages en veille pour économiser la mémoire, et retrouve les cartes après un redémarrage.",
        },
        {
          en: "Installs as a normal Windows program, with its own updater.",
          fr: "S'installe comme un programme Windows normal, avec son propre outil de mise à jour.",
        },
      ],
      how: {
        en: "ra3d keeps LibreWolf's engine and replaces the interface around it. An extension does as much as it can, because its functions are documented and survive updates. A small window script does only the rest, in parts that fail one at a time and fall back to the normal toolbar.",
        fr: "ra3d garde le moteur de LibreWolf et remplace l'interface autour. Une extension fait tout ce qu'elle peut, car ses fonctions sont documentées et résistent aux mises à jour. Un petit script de fenêtre fait le reste, par parties indépendantes : en cas de panne, la barre d'outils normale revient.",
      },
    },
  },
  {
    code: "P6",
    slug: "iam-platform",
    name: { en: "IAM platform", fr: "Plateforme IAM" },
    pitch: {
      en: "Identity and access management, built during an internship at JESA.",
      fr: "Gestion des identités et des accès, développée en stage chez JESA.",
    },
    kind: { en: "Internship project", fr: "Projet de stage" },
    year: "2025",
    stack: ["Angular", "ASP.NET Core", "RBAC", "MFA", "JWT", "Docker"],
    pack: { shape: "carton", icon: "key", color: "#1aa67d" },
    story: {
      why: {
        en: "An identity and access management platform answers one question for a whole organisation: who may do what. I worked on one at JESA in the summer of 2025.",
        fr: "Une plateforme de gestion des identités et des accès répond à une question pour toute l'organisation : qui a le droit de faire quoi. J'ai travaillé sur l'une d'elles chez JESA à l'été 2025.",
      },
      what: [
        {
          en: "Designed web interfaces in Angular and backend services in ASP.NET Core.",
          fr: "Conception d'interfaces web en Angular et de services backend en ASP.NET Core.",
        },
        {
          en: "Implemented role-based access control, multi-factor authentication and JWT.",
          fr: "Implémentation du contrôle d'accès par rôles, de l'authentification multifacteur et de JWT.",
        },
        {
          en: "Took part in testing, Docker packaging and deployment.",
          fr: "Participation aux tests, à la conteneurisation avec Docker et au déploiement.",
        },
      ],
      how: {
        en: "Angular on the front, ASP.NET Core services behind it, and Docker to package and deploy the application.",
        fr: "Angular côté interface, des services ASP.NET Core derrière, et Docker pour conteneuriser et déployer l'application.",
      },
      note: {
        en: "This is company work, so there is no public code.",
        fr: "Ce projet appartient à l'entreprise : le code n'est pas public.",
      },
    },
  },
  {
    code: "P5",
    slug: "multi-agent-assistant",
    name: { en: "Multi-agent AI", fr: "IA multi-agent" },
    pitch: {
      en: "A multi-agent AI assistant with a mobile app.",
      fr: "Un assistant IA multi-agent avec une application mobile.",
    },
    kind: { en: "AI assistant", fr: "Assistant IA" },
    stack: ["FastAPI", "Redis", "MongoDB", "React Native"],
    pack: { shape: "bag", icon: "robot", color: "#ff8a1f" },
    story: {
      why: {
        en: "Tasks, events and searches usually live in three different apps. This assistant puts them behind one conversation, by text or by voice, and gives each job to a specialised agent.",
        fr: "Tâches, événements et recherches vivent souvent dans trois applications. Cet assistant les réunit dans une seule conversation, par texte ou par voix, et confie chaque métier à un agent spécialisé.",
      },
      what: [
        { en: "A task agent keeps your to-do list and sends notifications.", fr: "Un agent de tâches tient la liste et envoie les notifications." },
        { en: "A search agent looks for information and news on the web.", fr: "Un agent de recherche trouve informations et actualités sur le web." },
        { en: "An event agent organises your calendar.", fr: "Un agent d'événements organise l'agenda." },
        { en: "Preferences feed recommendations, so answers can fit the person asking.", fr: "Les préférences nourrissent des recommandations adaptées à chacun." },
      ],
      how: {
        en: "The app, in React Native, talks to a FastAPI backend. Requests travel over a Redis publish/subscribe bus to the agents. MongoDB stores tasks and events, and Redis also caches preferences.",
        fr: "L'application React Native parle à un backend FastAPI. Les demandes passent par un bus Redis publish/subscribe jusqu'aux agents. MongoDB stocke tâches et événements, et Redis met aussi les préférences en cache.",
      },
      note: {
        en: "This page follows the project's architecture diagram.",
        fr: "Cette page suit le diagramme d'architecture du projet.",
      },
    },
  },
  {
    code: "P11",
    slug: "chat-server",
    name: { en: "Chat server", fr: "Serveur de chat" },
    pitch: {
      en: "A chat server in C that lets several people talk at once.",
      fr: "Un serveur de chat en C où plusieurs personnes parlent en même temps.",
    },
    kind: { en: "Network programming", fr: "Programmation réseau" },
    year: "2024",
    stack: ["C", "TCP sockets", "POSIX threads"],
    repo: gh("Chat-application"),
    pack: { shape: "bottle", icon: "arrows", color: "#7a4be0" },
    story: {
      why: {
        en: "Chat apps hide a lot of network work behind a simple window. This one is written in C, close to the system, so every connection, thread and message is visible.",
        fr: "Les applications de chat cachent beaucoup de réseau derrière une simple fenêtre. Celle-ci est écrite en C, au plus près du système : chaque connexion, fil d'exécution et message est visible.",
      },
      what: [
        { en: "Runs a server that accepts up to 10 people at the same time.", fr: "Lance un serveur qui accepte jusqu'à 10 personnes à la fois." },
        { en: "Gives each person a number and passes their messages on to everybody else.", fr: "Donne un numéro à chacun et transmet ses messages à tous les autres." },
        { en: "Lets you receive messages while you are still typing yours.", fr: "Permet de recevoir des messages pendant qu'on écrit le sien." },
      ],
      how: {
        en: "Two small programs talk over TCP. The server waits on port 8080 and starts one thread for each person who connects. The client uses two: one to send, one to listen.",
        fr: "Deux petits programmes se parlent en TCP. Le serveur attend sur le port 8080 et démarre un fil d'exécution par personne connectée. Le client en utilise deux : un pour envoyer, un pour écouter.",
      },
      note: {
        en: "Messages travel as plain text, without encryption. It is a project about sockets and threads, not a private messenger.",
        fr: "Les messages circulent en clair, sans chiffrement. C'est un projet sur les sockets et les fils d'exécution, pas une messagerie privée.",
      },
    },
  },
  {
    code: "P7",
    slug: "smart-assistant",
    name: { en: "SmartAssistant", fr: "SmartAssistant" },
    pitch: {
      en: "Java agents that split up your tasks, calendar and searches.",
      fr: "Des agents Java qui se partagent tâches, agenda et recherches.",
    },
    kind: { en: "Desktop assistant", fr: "Assistant de bureau" },
    year: "2025",
    stack: ["Java", "JADE", "Swing", "Jackson"],
    // No repo link: the public code contains an API key that should be revoked first.
    pack: { shape: "can", icon: "chat", color: "#e0428f" },
    story: {
      why: {
        en: "A personal assistant does several unrelated jobs. SmartAssistant gives each one to its own agent and lets them talk to each other.",
        fr: "Un assistant personnel fait plusieurs métiers sans rapport. SmartAssistant confie chacun à un agent et les laisse communiquer.",
      },
      what: [
        {
          en: "Adds tasks from commands typed in plain French.",
          fr: "Ajoute des tâches à partir de commandes en français courant.",
        },
        {
          en: "Schedules events and checks for conflicts before booking a slot.",
          fr: "Planifie des événements et vérifie les conflits avant de réserver un créneau.",
        },
        {
          en: "Looks up weather, recipes, news, encyclopedia articles and the web.",
          fr: "Cherche la météo, des recettes, l'actualité, des articles d'encyclopédie et le web.",
        },
      ],
      how: {
        en: "Built on JADE, a Java framework for multi-agent systems. The task, event and search agents exchange messages: before saving a task, the task agent asks the event agent whether the time is free.",
        fr: "Construit sur JADE, un framework Java pour systèmes multi-agents. Les agents de tâches, d'événements et de recherche échangent des messages : avant d'enregistrer une tâche, l'agent de tâches demande à celui des événements si le créneau est libre.",
      },
    },
  },
  {
    code: "P10",
    slug: "blockchain-in-c",
    name: { en: "Blockchain in C", fr: "Blockchain en C" },
    pitch: {
      en: "The structure of a blockchain, built from pointers and linked lists.",
      fr: "La structure d'une blockchain, avec des pointeurs et des listes chaînées.",
    },
    kind: { en: "Learning project", fr: "Projet d'apprentissage" },
    year: "2024",
    stack: ["C"],
    repo: gh("Blockchain-in-C"),
    pack: { shape: "box", icon: "chain", color: "#f2b807" },
    story: {
      why: {
        en: "Writing a data structure by hand is a good way to understand it. This simulation builds a chain of blocks in C with nothing hidden by a library.",
        fr: "Écrire une structure de données à la main aide à la comprendre. Cette simulation construit une chaîne de blocs en C, sans bibliothèque qui cache les détails.",
      },
      what: [
        {
          en: "Creates a genesis block and links each new block to the one before.",
          fr: "Crée un bloc d'origine et relie chaque nouveau bloc au précédent.",
        },
        {
          en: "Walks the chain to check that every link still matches.",
          fr: "Parcourt la chaîne pour vérifier que chaque lien correspond encore.",
        },
        {
          en: "Sketches mining as a loop over a nonce and a difficulty target.",
          fr: "Esquisse le minage avec une boucle sur un nonce et une cible de difficulté.",
        },
      ],
      how: {
        en: "Blocks are C structs in a linked list, with memory managed by hand.",
        fr: "Les blocs sont des structures C dans une liste chaînée, avec une mémoire gérée à la main.",
      },
      note: {
        en: "The hash function is a simple stand-in, not real cryptography. The project is about the structure.",
        fr: "La fonction de hachage est une version simplifiée, pas de la vraie cryptographie. Le projet porte sur la structure.",
      },
    },
  },
  {
    code: "P8",
    slug: "scheduling-simulator",
    name: { en: "CPU scheduler", fr: "Ordonnanceur CPU" },
    pitch: {
      en: "Pick an algorithm and see how processes share a processor.",
      fr: "Choisissez un algorithme et voyez les processus se partager le processeur.",
    },
    kind: { en: "Simulator", fr: "Simulateur" },
    year: "2024",
    stack: ["Python", "Tkinter", "Matplotlib"],
    repo: gh("Scheduling-Simiulator-in-Python"),
    pack: { shape: "carton", icon: "clock", color: "#12a5c4" },
    story: {
      why: {
        en: "Scheduling algorithms are easier to compare when you can see them. This desktop app runs them on your own list of processes.",
        fr: "Les algorithmes d'ordonnancement se comparent mieux quand on les voit. Cette application les exécute sur votre propre liste de processus.",
      },
      what: [
        {
          en: "Runs first-come first-served, shortest job first, round-robin and priority scheduling.",
          fr: "Exécute premier arrivé premier servi, plus court d'abord, tourniquet et ordonnancement par priorité.",
        },
        {
          en: "Loads processes from a text file, with arrival and burst times.",
          fr: "Charge les processus depuis un fichier texte, avec temps d'arrivée et d'exécution.",
        },
        { en: "Draws the result as a Gantt chart.", fr: "Dessine le résultat en diagramme de Gantt." },
      ],
      how: {
        en: "Plain Python for the algorithms, Tkinter for the interface and Matplotlib for the chart.",
        fr: "Python pour les algorithmes, Tkinter pour l'interface et Matplotlib pour le diagramme.",
      },
    },
  },
  {
    code: "P9",
    slug: "antivirus-firewall",
    name: { en: "Antivirus & firewall", fr: "Antivirus & pare-feu" },
    pitch: {
      en: "Two small Python tools that show how the big ones think.",
      fr: "Deux petits outils Python qui montrent comment raisonnent les grands.",
    },
    kind: { en: "Security tools", fr: "Outils de sécurité" },
    year: "2025",
    stack: ["Python", "iptables", "Linux"],
    repo: gh("Antivirus-and-Firewall"),
    pack: { shape: "bag", icon: "bug", color: "#4d9a2a" },
    story: {
      why: {
        en: "Security tools can feel like black boxes. These two scripts rebuild the core ideas: known signatures, suspicious behaviour and blocked addresses.",
        fr: "Les outils de sécurité ressemblent à des boîtes noires. Ces deux scripts en reconstruisent les idées : signatures connues, indices suspects et adresses bloquées.",
      },
      what: [
        {
          en: "The antivirus compares file hashes with known signatures and quarantines matches.",
          fr: "L'antivirus compare l'empreinte des fichiers à des signatures connues et met les menaces en quarantaine.",
        },
        {
          en: "It also flags suspicious names, extensions, sizes and content.",
          fr: "Il signale aussi les noms, extensions, tailles et contenus suspects.",
        },
        {
          en: "The firewall watches live TCP traffic and blocks or unblocks addresses while it runs.",
          fr: "Le pare-feu observe le trafic TCP en direct et bloque ou débloque des adresses pendant son exécution.",
        },
      ],
      how: {
        en: "The scanner spreads files over a pool of threads. The firewall reads packets from a raw socket and applies its rules through iptables.",
        fr: "Le scanner répartit les fichiers sur plusieurs threads. Le pare-feu lit les paquets depuis un socket brut et applique ses règles avec iptables.",
      },
      note: {
        en: "Built to learn, not to protect a real machine.",
        fr: "Conçu pour apprendre, pas pour protéger une vraie machine.",
      },
    },
  },
];

export const projects: Project[] = stock
  .map((p) => ({ ...p, ...details[p.slug], ...deep[p.slug] }))
  .sort((a, b) => codes.indexOf(a.code) - codes.indexOf(b.code));

export const byCode = (code: string) => projects.find((p) => p.code === code);
