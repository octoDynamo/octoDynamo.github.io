import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/PrintButton";
import { dictionaries } from "@/content/dictionary";
import { certifications, education, jobs, profile, skills, spoken } from "@/content/profile";
import { projects } from "@/content/projects";
import { isLang } from "@/lib/i18n";
import { sharing } from "@/lib/seo";

/** The machine shows everything. A one-page resume shows these. */
const PICKS = ["grc-ai-analyzer", "ra3d-browser", "multi-agent-assistant", "chat-server"];

export async function generateMetadata({ params }: PageProps<"/[lang]/resume">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return { ...sharing(lang, "/resume/"), title: dictionaries[lang].resume, description: profile.headline[lang] };
}

export default async function Page({ params }: PageProps<"/[lang]/resume">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const r = dictionaries[lang].resumePage;
  return (
    <div className="express">
      <p className="actions tools">
        <a className="btn red" href={`/mahdi-boukhouali-${lang}.pdf`} download>{r.pdf}</a>
        <PrintButton>{r.print}</PrintButton>
        <Link className="btn" href={`/${lang}`}>{r.back}</Link>
      </p>
      <article className="sheet">
        <header>
          <h1>{profile.name}</h1>
          <p className="role">{profile.headline[lang]}</p>
          <p className="links">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            {profile.links.map((l) => (
              <a key={l.label} href={l.url}>{l.url.replace("https://", "")}</a>
            ))}
          </p>
        </header>
        <section>
          <h2>{r.profile}</h2>
          <p>{profile.summary[lang]}</p>
        </section>
        <section>
          <h2>{r.experience}</h2>
          {jobs.map((j) => (
            <div key={j.version} className="job">
              <h3>{j.title[lang]} <span>{j.dates}</span></h3>
              <p>{j.company}, {j.city}</p>
              <ul>{j.points.map((p) => <li key={p.en}>{p[lang]}</li>)}</ul>
            </div>
          ))}
        </section>
        <section>
          <h2>{r.projects}</h2>
          <ul>
            {projects.filter((p) => PICKS.includes(p.slug)).map((p) => (
              <li key={p.code}>
                <strong>{p.name[lang]}.</strong> {p.pitch[lang]} {p.stack.length > 0 && <em>({p.stack.slice(0, 6).join(", ")})</em>}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>{r.skills}</h2>
          <dl>
            {skills.map((s) => (
              <div key={s.label.en}><dt>{s.label[lang]}</dt><dd>{s.items.join(", ")}</dd></div>
            ))}
          </dl>
        </section>
        <section>
          <h2>{r.education}</h2>
          {education.map((e) => (
            <div key={e.dates}>
              <h3>{e.title[lang]} <span>{e.dates}</span></h3>
              <p>{e.place}</p>
            </div>
          ))}
        </section>
        <section className="two">
          <div>
            <h2>{r.certifications}</h2>
            <p>{certifications.map((c) => (c.name === "TryHackMe" ? `${c.name} (${c.result[lang]})` : c.name)).join(" · ")}</p>
          </div>
          <div>
            <h2>{r.languages}</h2>
            <p>{spoken.map((s) => `${s.name[lang]} (${s.level[lang]})`).join(" · ")}</p>
          </div>
        </section>
      </article>
    </div>
  );
}
