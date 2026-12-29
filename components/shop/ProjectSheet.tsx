import Link from "next/link";
import { dictionaries } from "@/content/dictionary";
import type { Project } from "@/content/projects";
import type { Lang } from "@/lib/i18n";
import { Bars } from "./Bars";
import { Facts } from "./Facts";
import { Flow, Numbers, Screen } from "./Parts";
import { Sprite } from "./Sprite";

/** A project in the shop's window: the main points, large, with the way to its full page. */
export function ProjectSheet({ project: p, lang, children }: { project: Project; lang: Lang; children?: React.ReactNode }) {
  const d = dictionaries[lang];
  return (
    <article className="case product" style={{ "--pack": p.pack.color } as React.CSSProperties}>
      <div className="face">
        <Sprite {...p.pack} />
        <div>
          <p className="kind"><b>{p.code}</b> {p.kind[lang]}</p>
          <h2>{p.name[lang]}</h2>
          <p>{p.pitch[lang]}</p>
        </div>
      </div>
      <Numbers project={p} lang={lang} />
      <div className="inner">
        <p className="actions">
          {p.story && <Link className="btn red" href={`/${lang}/projects/${p.slug}`}>{d.readCase}</Link>}
          {p.repo && <a className="btn" href={p.repo} target="_blank" rel="noreferrer">{d.code}</a>}
          {children}
        </p>
        <div className="split">
          <div className="prose">
            {p.story ? (
              <>
                <p>{p.story.why[lang]}</p>
                <ul>{p.story.what.map((w) => <li key={w.en}>{w[lang]}</li>)}</ul>
              </>
            ) : (
              <p><strong>{d.restocking}.</strong> {d.restockingText}</p>
            )}
          </div>
          <Facts project={p} lang={lang} />
        </div>
        {p.shots && <div className="shots"><Screen shot={p.shots[0]} lang={lang} /></div>}
        {p.flow && <Flow flow={p.flow} lang={lang} />}
        {p.charts && <Bars chart={p.charts[0]} lang={lang} />}
      </div>
    </article>
  );
}
