import { dictionaries } from "@/content/dictionary";
import { certifications, education, jobs, limitations, profile, skills, spoken } from "@/content/profile";
import type { Lang } from "@/lib/i18n";

export function ModelCard({ lang }: { lang: Lang }) {
  const d = dictionaries[lang];
  return (
    <section id="about" className="band about">
      <div className="backdrop" aria-hidden />
      <div className="inner">
        <div className="signboard">
          <h2>{d.cardTitle}</h2>
          <p>{d.cardIntro}</p>
        </div>
        <ModelCardBody lang={lang} />
      </div>
    </section>
  );
}

export function ModelCardBody({ lang }: { lang: Lang }) {
  const d = dictionaries[lang];
  return (
    <div className="fits">
        <div className="card">
          <div className="release">
            <h3>{d.modelName}</h3>
            <p>{profile.summary[lang]}</p>
          </div>
          <div className="log">
            <h3>{d.changelog}</h3>
            {jobs.map((j) => (
              <article key={j.version}>
                <b className="tag">{j.version}</b>
                <div>
                  <h4>{j.title[lang]}</h4>
                  <p className="meta">{j.company}, {j.city} · {j.dates}</p>
                  <ul>{j.points.map((p) => <li key={p.en}>{p[lang]}</li>)}</ul>
                </div>
              </article>
            ))}
          </div>
          <div className="side">
            <h3>{d.training}</h3>
            {education.map((e) => (
              <p key={e.dates}><strong>{e.title[lang]}</strong><br />{e.place}<br />{e.dates}</p>
            ))}
            <h3>{d.evaluations}</h3>
            <dl>
              {certifications.map((c) => (
                <div key={c.name}><dt>{c.name}</dt><dd>{c.result[lang]}</dd></div>
              ))}
            </dl>
            <h3>{d.inputLanguages}</h3>
            <dl>
              {spoken.map((s) => (
                <div key={s.name.en}><dt>{s.name[lang]}</dt><dd>{s.level[lang]}</dd></div>
              ))}
            </dl>
          </div>
          <div className="caps">
            <h3>{d.capabilities}</h3>
            <dl>
              {skills.map((s) => (
                <div key={s.label.en}><dt>{s.label[lang]}</dt><dd>{s.items.join(", ")}</dd></div>
              ))}
            </dl>
          </div>
          <div className="limits">
            <h3>{d.limits}</h3>
            <ul>{limitations.map((l) => <li key={l.en}>{l[lang]}</li>)}</ul>
          </div>
        </div>
    </div>
  );
}
