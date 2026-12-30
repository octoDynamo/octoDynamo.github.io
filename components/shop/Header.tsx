"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { dictionaries } from "@/content/dictionary";
import type { Lang } from "@/lib/i18n";
import { MotionButton, SoundButton } from "./Sound";

export function Header({ lang }: { lang: Lang }) {
  const d = dictionaries[lang];
  const other: Lang = lang === "en" ? "fr" : "en";
  const path = usePathname().replace(/^\/(en|fr)/, `/${other}`);
  return (
    <header className="top">
      <nav>
        <Link className="brand" href={`/${lang}`}>Mahdi</Link>
        <Link href={`/${lang}`}>{d.market}</Link>
        <Link href={`/${lang}/resume`}>{d.resume}</Link>
        <span className="gap" />
        <MotionButton lang={lang} className="motion" />
        <SoundButton lang={lang} />
        <Link href={path} lang={other} hrefLang={other} aria-label={d.otherLang}>
          {other.toUpperCase()}
        </Link>
      </nav>
    </header>
  );
}
