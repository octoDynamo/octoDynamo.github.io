import type { Metadata } from "next";
import { dictionaries } from "@/content/dictionary";
import { certifications, education, profile, skills, spoken } from "@/content/profile";
import { langs, type Lang } from "./i18n";

export const site = "https://octodynamo.github.io";

/** Every page has the same address in each language. `path` starts and ends with a slash. */
export const versions = (path: string) => Object.fromEntries(langs.map((l) => [l, `${site}/${l}${path}`]));

/** The address, translations and shared-link preview of one page. */
export function sharing(lang: Lang, path: string): Metadata {
  return {
    metadataBase: new URL(site),
    alternates: { canonical: `${site}/${lang}${path}`, languages: { ...versions(path), ...(path === "/" && { "x-default": `${site}/` }) } },
    openGraph: {
      type: "website",
      siteName: profile.name,
      locale: lang === "fr" ? "fr_FR" : "en_US",
      url: `${site}/${lang}${path}`,
      images: [{ url: `/share/${lang}.jpg`, width: 1200, height: 630, alt: dictionaries[lang].siteDescription }],
    },
    twitter: { card: "summary_large_image" },
  };
}

/** Who this site is about, in the form search engines read. */
export function person(lang: Lang) {
  const data = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${site}/${lang}/`,
    inLanguage: lang,
    mainEntity: {
      "@type": "Person",
      name: profile.name,
      jobTitle: profile.headline[lang],
      description: profile.summary[lang],
      url: `${site}/`,
      sameAs: profile.links.map((l) => l.url),
      alumniOf: { "@type": "CollegeOrUniversity", name: education[0].place },
      knowsLanguage: spoken.map((s) => s.name[lang]),
      knowsAbout: skills.flatMap((s) => s.items),
      hasCredential: certifications.filter((c) => c.name.startsWith("Cisco")).map((c) => ({ "@type": "EducationalOccupationalCredential", name: c.name })),
    },
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
