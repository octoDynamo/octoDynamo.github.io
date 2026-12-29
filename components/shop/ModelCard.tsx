import { dictionaries } from "@/content/dictionary";
import { certifications, education, jobs, profile, skills } from "@/content/profile";
import type { Lang } from "@/lib/i18n";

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
              {certifications.filter((c) => c.name !== "TryHackMe").map((c) => (
                <div key={c.name}><dt>{c.name}</dt><dd>{c.result[lang]}</dd></div>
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
        </div>
    </div>
  );
}
