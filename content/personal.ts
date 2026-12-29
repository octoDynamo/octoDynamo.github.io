import type { Text } from "@/lib/i18n";
import type { Pack } from "@/lib/art";

/** What the vending machine sells: the person, not the projects. Supplied by Mahdi; the last group is jokes. */
export const groups = ["skills", "languages", "hobbies", "quirks"] as const;
export type Group = (typeof groups)[number];
export type Snack = { code: string; group: Group; name: Text; text: Text; pack: Pack };

const looks: Record<Group, Pick<Pack, "shape" | "color">> = {
  skills: { shape: "can", color: "#2f6bff" },
  languages: { shape: "carton", color: "#1aa67d" },
  hobbies: { shape: "bag", color: "#ff8a1f" },
  quirks: { shape: "bottle", color: "#e0428f" },
};

const list: [Group, Pack["icon"], [string, string], [string, string]][] = [
  ["skills", "eye", ["Curious", "Curieux"], ["From a blockchain in C to a browser without tabs: I like to know how things work inside.", "D'une blockchain en C à un navigateur sans onglets : j'aime savoir comment les choses marchent à l'intérieur."]],
  ["skills", "flag", ["Autonomous", "Autonome"], ["I can take a project from an empty folder to a working app.", "Je peux mener un projet d'un dossier vide à une application qui marche."]],
  ["skills", "tick", ["Quality-minded", "Exigeant sur la qualité"], ["Tests are part of the job: 126 checks in Flouss, 121 in ra3d.", "Les tests font partie du travail : 126 contrôles dans Flouss, 121 dans ra3d."]],
  ["skills", "people", ["Team player", "Esprit d'équipe"], ["Three internships, in three different companies.", "Trois stages, dans trois entreprises différentes."]],
  ["skills", "bulb", ["Problem solver", "Résolveur de problèmes"], ["I write down what went wrong. The ra3d guide has a whole list of my mistakes.", "Je note ce qui a mal tourné. Le guide de ra3d contient toute une liste de mes erreurs."]],
  ["skills", "chat", ["Communicator", "Bon communicant"], ["I can explain technical things in Arabic, French or English.", "Je peux expliquer des sujets techniques en arabe, en français ou en anglais."]],
  ["skills", "bolt", ["Fast learner", "J'apprends vite"], ["Django in one internship, Angular in the next, FastAPI and React in the last.", "Django pendant un stage, Angular au suivant, FastAPI et React au dernier."]],
  ["skills", "mountain", ["Persistent", "Persévérant"], ["I stick to something until it is done.", "Quand je commence quelque chose, je vais jusqu'au bout."]],
  ["languages", "A", ["Arabic", "Arabe"], ["Native.", "Langue maternelle."]],
  ["languages", "F", ["French", "Français"], ["Level C1.", "Niveau C1."]],
  ["languages", "E", ["English", "Anglais"], ["Level C1.", "Niveau C1."]],
  ["hobbies", "ball", ["Sports", "Sport"], ["Sports in general, football included.", "Le sport en général, football compris."]],
  ["hobbies", "pad", ["Gaming", "Jeux vidéo"], ["Video games.", "Les jeux vidéo."]],
  ["hobbies", "bug", ["Hacking challenges", "Défis de hacking"], ["On TryHackMe, where I am in the top 5% as Rr3ed.", "Sur TryHackMe, où je suis dans le top 5 % sous le nom Rr3ed."]],
  ["hobbies", "note", ["Music, films, series", "Musique, films, séries"], ["For when the screen has no code on it.", "Pour les moments où l'écran n'affiche pas de code."]],
  ["hobbies", "book", ["Reading", "Lecture"], ["Not only documentation.", "Pas seulement de la documentation."]],
  ["hobbies", "robot", ["Tech nerd", "Geek de tech"], ["This portfolio is a 3D supermarket. I rest my case.", "Ce portfolio est une supérette en 3D. Tout est dit."]],
  ["quirks", "map", ["Too many tabs", "Trop d'onglets"], ["Had too many tabs open, so built a browser without a tab bar.", "Avait trop d'onglets ouverts : a donc créé un navigateur sans barre d'onglets."]],
  ["quirks", "key", ["Access control", "Contrôle d'accès"], ["Asks who has access to what, including at dinner.", "Demande qui a accès à quoi, même à table."]],
  ["quirks", "coin", ["Overdoes it", "En fait trop"], ["Turned a simple portfolio into a supermarket.", "A transformé un simple portfolio en supérette."]],
];

/** Four in a row: A1 to E4. */
export const snacks: Snack[] = list.map(([group, icon, [en, fr], [textEn, textFr]], i) => ({
  code: "ABCDE"[Math.floor(i / 4)] + ((i % 4) + 1),
  group,
  name: { en, fr },
  text: { en: textEn, fr: textFr },
  pack: { ...looks[group], icon },
}));
