import Link from "next/link";
import { dictionaries } from "@/content/dictionary";
import { profile } from "@/content/profile";
import type { Lang } from "@/lib/i18n";
import { ModelCardBody } from "./ModelCard";
import { Shop3D } from "./Shop3D";

export function Storefront({ lang, qr }: { lang: Lang; qr: string[] }) {
  const d = dictionaries[lang];
  return (
    <Shop3D lang={lang} qr={qr} label={<ModelCardBody lang={lang} />}>
      <div className="intro">
        <div>
          <h1>{profile.name}</h1>
          <p className="headline">{profile.headline[lang]}</p>
        </div>
        <div>
          <p>
            <a className="btn red" href="#shop" data-enter>{d.enter}</a>
            <Link className="btn green" href={`/${lang}/resume`}>{d.express}</Link>
          </p>
          <p className="hint">{d.expressHint}</p>
        </div>
      </div>
    </Shop3D>
  );
}
