import Link from "next/link";
import { dictionaries } from "@/content/dictionary";
import { profile } from "@/content/profile";
import type { Lang } from "@/lib/i18n";
import { ModelCardBody } from "./ModelCard";
import { Shop3D } from "./Shop3D";

export function Storefront({ lang, qr, photos }: { lang: Lang; qr: string[]; photos: string[] }) {
  const d = dictionaries[lang];
  return (
    <Shop3D lang={lang} qr={qr} photos={photos} label={<ModelCardBody lang={lang} />}>
      <div className="intro">
        <div>
          <h1>{profile.name}</h1>
          <p className="headline">{profile.headline[lang]}</p>
        </div>
        <div>
          <p>
            <button type="button" className="btn red" data-enter>{d.enter}</button>
            <Link className="btn green" href={`/${lang}/resume`}>{d.express}</Link>
          </p>
          <p className="hint">{d.expressHint}</p>
        </div>
      </div>
    </Shop3D>
  );
}
