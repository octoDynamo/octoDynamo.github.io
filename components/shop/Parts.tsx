import Image from "next/image";
import { dictionaries } from "@/content/dictionary";
import type { Detail, Shot } from "@/content/details";
import type { Lang } from "@/lib/i18n";

/** Building blocks shared by a project's page and its window in the shop. */
export function Numbers({ project, lang }: { project: Detail; lang: Lang }) {
  const d = dictionaries[lang];
  if (!project.metrics) return null;
  return (
    <section className="numbers" aria-label={d.numbers}>
      <div className="inner">
        <dl>
          {project.metrics.map((m) => (
            <div key={m.label.en}><dt>{m.label[lang]}</dt><dd>{m.value[lang]}</dd></div>
          ))}
        </dl>
        {!project.uncounted && <p>{d.numbersNote}</p>}
      </div>
    </section>
  );
}

export function Flow({ flow, lang }: { flow: NonNullable<Detail["flow"]>; lang: Lang }) {
  return (
    <figure className="flow">
      <figcaption>{flow.title[lang]}</figcaption>
      <ol>{flow.steps.map((s) => <li key={s.en}>{s[lang]}</li>)}</ol>
    </figure>
  );
}

export function Screen({ shot, lang, first }: { shot: Shot; lang: Lang; first?: boolean }) {
  return (
    <figure>
      <a href={shot.src} target="_blank" title={dictionaries[lang].fullSize}>
        <Image src={shot.src} width={shot.width} height={shot.height} alt={shot.alt[lang]} sizes="(max-width: 860px) 95vw, 1100px" preload={first} />
      </a>
      <figcaption>{shot.caption[lang]}</figcaption>
    </figure>
  );
}
