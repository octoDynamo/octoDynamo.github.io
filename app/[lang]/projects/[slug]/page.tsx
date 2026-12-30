import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bars } from "@/components/shop/Bars";
import { demos } from "@/components/demos";
import { Facts } from "@/components/shop/Facts";
import { Flow, Numbers, Screen } from "@/components/shop/Parts";
import { Sprite } from "@/components/shop/Sprite";
import { dictionaries } from "@/content/dictionary";
import { projects } from "@/content/projects";
import { isLang } from "@/lib/i18n";
import { sharing } from "@/lib/seo";

const stocked = projects.filter((p) => p.story);

export const dynamicParams = false;
export const generateStaticParams = () => stocked.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/[lang]/projects/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const p = stocked.find((x) => x.slug === slug);
  if (!p || !isLang(lang)) notFound();
  return { ...sharing(lang, `/projects/${slug}/`), title: p.name[lang], description: p.pitch[lang] };
}

export default async function Page({ params }: PageProps<"/[lang]/projects/[slug]">) {
  const { lang, slug } = await params;
  const at = stocked.findIndex((x) => x.slug === slug);
  const p = stocked[at];
  if (!p?.story || !isLang(lang)) notFound();
  const next = stocked[(at + 1) % stocked.length];
  const d = dictionaries[lang];
  const { why, what, how, note } = p.story;
  const Demo = demos[p.slug];
  return (
    <article className="case" style={{ "--pack": p.pack.color } as React.CSSProperties}>
      <header>
        <div className="inner">
          <div className="plate">
            <p className="kind"><b>{p.code}</b> {p.kind[lang]}{p.year ? `, ${p.year}` : ""}</p>
            <h1>{p.name[lang]}</h1>
            <p>{p.pitch[lang]}</p>
            {p.repo && <p><a className="btn red" href={p.repo} target="_blank" rel="noreferrer">{d.code}</a></p>}
          </div>
          <Sprite {...p.pack} />
        </div>
      </header>

      <Numbers project={p} lang={lang} />

      <div className="inner split">
        <div className="prose">
          <h2>{d.why}</h2>
          <p>{why[lang]}</p>
          <h2>{d.what}</h2>
          <ul>{what.map((w) => <li key={w.en}>{w[lang]}</li>)}</ul>
        </div>
        <aside><Facts project={p} lang={lang} /></aside>
      </div>

      {Demo && (
        <section className="playground">
          <div className="inner">
            <h2>{d.tryIt}</h2>
            <Demo lang={lang} />
          </div>
        </section>
      )}

      {(p.shots || p.terminal) && (
        <section className="gallery">
          <div className="inner">
            <h2>{p.uncounted ? d.design : d.gallery}</h2>
            <div className={p.shots && p.shots.length > 1 ? "shots many" : "shots"}>
              {p.shots?.map((s, i) => <Screen key={s.src} shot={s} lang={lang} first={i === 0} />)}
              {p.terminal && (
                <figure className="term">
                  <pre tabIndex={0}>{p.terminal.lines}</pre>
                  <figcaption>{p.terminal.title[lang]}</figcaption>
                </figure>
              )}
            </div>
          </div>
        </section>
      )}

      <section className="works">
        <div className="inner">
          <h2>{d.how}</h2>
          <p className="lead">{how[lang]}</p>
          {p.flow && <Flow flow={p.flow} lang={lang} />}
          {p.charts && <div className="charts">{p.charts.map((c) => <Bars key={c.title.en} chart={c} lang={lang} />)}</div>}
        </div>
      </section>

      {p.deep && (
        <section className="deep">
          <div className="inner">
            <h2>{d.deep}</h2>
            <div className="columns">
              {p.deep.map((x) => <section key={x.title.en}><h3>{x.title[lang]}</h3><p>{x.text[lang]}</p></section>)}
            </div>
            {p.sample && (
              <figure className="term code">
                <figcaption><b>{d.sample}:</b> <code>{p.sample.file}</code><br />{p.sample.about[lang]}</figcaption>
                <pre tabIndex={0}>{p.sample.code}</pre>
              </figure>
            )}
          </div>
        </section>
      )}

      {p.tools && (
        <section className="roles">
          <div className="inner">
            <h2>{d.tools}</h2>
            <table><tbody>{p.tools.map((x) => <tr key={x.name}><th scope="row">{x.name}</th><td>{x.role[lang]}</td></tr>)}</tbody></table>
          </div>
        </section>
      )}

      {p.choices && (
        <section className="choices">
          <div className="inner">
            <h2>{d.choices}</h2>
            <dl>{p.choices.map((c) => <div key={c.title.en}><dt>{c.title[lang]}</dt><dd>{c.text[lang]}</dd></div>)}</dl>
          </div>
        </section>
      )}

      {p.lessons && (
        <section className="lessons">
          <div className="inner">
            <h2>{d.lessons}</h2>
            <dl>{p.lessons.map((x) => <div key={x.happened.en}><dt>{x.happened[lang]}</dt><dd>{x.lesson[lang]}</dd></div>)}</dl>
          </div>
        </section>
      )}

      <footer>
        <div className="inner">
          {note && <p className="allergy"><b>{d.note}:</b> {note[lang]}</p>}
          <nav className="actions">
            <Link className="btn" href={`/${lang}#shelf`}>{d.back}</Link>
            <Link className="btn green" href={`/${lang}/projects/${next.slug}`}>{d.next}: {next.name[lang]}</Link>
          </nav>
        </div>
      </footer>
    </article>
  );
}
