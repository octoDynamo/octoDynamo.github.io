"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { dictionaries } from "@/content/dictionary";
import type { Lang } from "@/lib/i18n";
import { toggleSound, useSound } from "@/lib/sound";

export function Header({ lang }: { lang: Lang }) {
  const d = dictionaries[lang];
  const other: Lang = lang === "en" ? "fr" : "en";
  const path = usePathname().replace(/^\/(en|fr)/, `/${other}`);
  const sound = useSound();
  return (
    <header className="top">
      <nav>
        <Link className="brand" href={`/${lang}`}>Mahdi</Link>
        <Link href={`/${lang}`}>{d.market}</Link>
        <Link href={`/${lang}/resume`}>{d.resume}</Link>
        <span className="gap" />
        <button type="button" onClick={toggleSound} aria-pressed={sound} aria-label={d.sound} title={sound ? d.soundOn : d.soundOff}>
          <svg viewBox="0 0 14 12" width="28" height="24" shapeRendering="crispEdges" fill="currentColor" aria-hidden>
            <path d="M0 4h3v4H0zM3 3h1v6H3zM4 2h1v8H4zM5 1h1v10H5z" />
            <path d={sound ? "M8 4h1v4H8zM10 2h1v8h-1zM12 1h1v10h-1z" : "M8 4h1v1H8zM9 5h1v2H9zM8 7h1v1H8zM10 4h1v1h-1zM10 7h1v1h-1z"} />
          </svg>
        </button>
        <Link href={path} lang={other} hrefLang={other} aria-label={d.otherLang}>
          {other.toUpperCase()}
        </Link>
      </nav>
    </header>
  );
}
