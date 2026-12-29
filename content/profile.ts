import type { Text } from "@/lib/i18n";

/** Every fact here comes from the CV or the public GitHub profile. */
export const profile = {
  name: "Mahdi Boukhouali",
  email: "mahdiboukhouali@gmail.com",
  links: [
    { label: "GitHub", handle: "octoDynamo", url: "https://github.com/octoDynamo" },
    { label: "LinkedIn", handle: "mahdiboukhouali", url: "https://linkedin.com/in/mahdiboukhouali" },
    { label: "TryHackMe", handle: "Rr3ed", url: "https://tryhackme.com/p/Rr3ed" },
  ],
  headline: {
    en: "AI & Software Engineer, security-minded",
    fr: "Ingénieur logiciel & IA, orienté sécurité",
  } satisfies Text,
  summary: {
    en: "Software engineer trained at ENSEM in Casablanca. I build full-stack applications, add AI where it saves people work, and treat authentication, access control and secure APIs as part of the job.",
    fr: "Ingénieur en génie logiciel formé à l'ENSEM, à Casablanca. Je développe des applications full stack, j'y intègre l'IA là où elle fait gagner du temps, et je traite l'authentification, le contrôle d'accès et la sécurité des API comme une partie du métier.",
  } satisfies Text,
};

export const education: { title: Text; place: string; dates: string }[] = [
  {
    title: {
      en: "Engineering degree, Software Engineering and Digitalisation",
      fr: "Cycle Ingénieur d'État, Génie Logiciel et Digitalisation",
    },
    place: "ENSEM, Université Hassan II, Casablanca",
    dates: "2023–2026",
  },
  {
    title: {
      en: "Preparatory classes for engineering schools (TSI)",
      fr: "Classes préparatoires TSI",
    },
    place: "Lycée Omar Ibn AbdelAziz, Oujda",
    dates: "2021–2023",
  },
];

export const jobs: {
  version: string;
  company: string;
  city: string;
  dates: string;
  title: Text;
  points: Text[];
}[] = [
  {
    version: "v3.0",
    company: "Evolvity Partners",
    city: "Casablanca",
    dates: "02/2026–06/2026",
    title: {
      en: "Final-year internship: development, AI and GRC",
      fr: "Stage PFE : développement, IA et GRC",
    },
    points: [
      {
        en: "Built a SaaS platform with ASP.NET Core, FastAPI, React and PostgreSQL.",
        fr: "Développement d'une plateforme SaaS avec ASP.NET Core, FastAPI, React et PostgreSQL.",
      },
      {
        en: "Integrated AI features that automate processes and support decisions.",
        fr: "Intégration de fonctionnalités d'IA pour l'automatisation des processus et l'aide à la décision.",
      },
      {
        en: "Contributed to governance, risk and compliance modules that track risks, compliance and security controls.",
        fr: "Contribution aux modules GRC pour le suivi des risques, de la conformité et des contrôles de sécurité.",
      },
      {
        en: "Designed secure REST APIs and a modular architecture, with services in Docker.",
        fr: "Conception d'API REST sécurisées, architecture modulaire et conteneurisation avec Docker.",
      },
    ],
  },
  {
    version: "v2.0",
    company: "JESA",
    city: "Casablanca",
    dates: "06/2025–08/2025",
    title: {
      en: "Engineering internship: identity and access management platform",
      fr: "Stage PFA : mise en place d'une plateforme IAM",
    },
    points: [
      {
        en: "Developed an identity and access management platform with Angular and ASP.NET Core.",
        fr: "Développement d'une plateforme de gestion des identités et des accès avec Angular et ASP.NET Core.",
      },
      {
        en: "Implemented authentication and authorisation with RBAC, MFA and JWT.",
        fr: "Implémentation de l'authentification et de l'autorisation avec RBAC, MFA et JWT.",
      },
      {
        en: "Took part in architecture, testing, Docker packaging and deployment.",
        fr: "Participation à l'architecture, aux tests, à la conteneurisation avec Docker et au déploiement.",
      },
    ],
  },
  {
    version: "v1.0",
    company: "Intelligence Source",
    city: "Rabat",
    dates: "07/2024–08/2024",
    title: { en: "Introductory internship", fr: "Stage d'initiation" },
    points: [
      {
        en: "Developed a Django and PostgreSQL web application.",
        fr: "Développement d'une application web Django/PostgreSQL.",
      },
      {
        en: "Implemented REST APIs and user access management.",
        fr: "Implémentation d'API REST et gestion des accès utilisateurs.",
      },
    ],
  },
];

export const skills: { label: Text; items: string[] }[] = [
  {
    label: { en: "Frontend", fr: "Frontend" },
    items: ["Angular", "React", "TypeScript", "JavaScript", "HTML5", "CSS3", "Bootstrap"],
  },
  {
    label: { en: "Backend", fr: "Backend" },
    items: ["ASP.NET Core", "C#", "FastAPI", "Django", "Python", "Java"],
  },
  {
    label: { en: "Databases", fr: "Bases de données" },
    items: ["PostgreSQL", "SQL Server", "MongoDB", "Redis"],
  },
  {
    label: { en: "Architecture and APIs", fr: "Architecture et API" },
    items: ["REST", "JWT", "MVC", "Clean Architecture", "OpenAPI", "Microservices"],
  },
  {
    label: { en: "Security", fr: "Cybersécurité" },
    items: ["OWASP Top 10", "Secure coding", "IAM", "RBAC", "MFA", "OAuth2", "OpenID Connect", "Wazuh"],
  },
  {
    label: { en: "Cloud and DevOps", fr: "Cloud et DevOps" },
    items: ["Docker", "Git", "GitHub", "Linux", "CI/CD"],
  },
];

export const certifications: { name: string; result: Text }[] = [
  { name: "Cisco Ethical Hacker", result: { en: "Certified", fr: "Certifié" } },
  { name: "Cisco Introduction to Cybersecurity", result: { en: "Certified", fr: "Certifié" } },
  { name: "TryHackMe", result: { en: "Top 5%", fr: "Top 5 %" } },
];

export const spoken: { name: Text; level: Text }[] = [
  { name: { en: "Arabic", fr: "Arabe" }, level: { en: "Native", fr: "Natif" } },
  { name: { en: "French", fr: "Français" }, level: { en: "C1", fr: "C1" } },
  { name: { en: "English", fr: "Anglais" }, level: { en: "C1", fr: "C1" } },
];

/** Jokes, not facts. Edit freely. */
export const limitations: Text[] = [
  {
    en: "Had too many tabs open, so built a browser without a tab bar.",
    fr: "Avait trop d'onglets ouverts : a donc créé un navigateur sans barre d'onglets.",
  },
  {
    en: "Asks who has access to what, including at dinner.",
    fr: "Demande qui a accès à quoi, même à table.",
  },
  {
    en: "Turned a simple portfolio into a supermarket.",
    fr: "A transformé un simple portfolio en supérette.",
  },
];
