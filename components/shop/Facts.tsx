import { dictionaries } from "@/content/dictionary";
import type { Project } from "@/content/projects";
import type { Lang } from "@/lib/i18n";

/** Nutrition-facts label for a project. */
export function Facts({ project, lang }: { project: Project; lang: Lang }) {
  const d = dictionaries[lang];
  return (
    <dl className="facts">
      <div className="title"><dt>{d.facts}</dt><dd>{project.code}</dd></div>
      <div><dt>{d.type}</dt><dd>{project.kind[lang]}</dd></div>
      {project.year && <div><dt>{d.year}</dt><dd>{project.year}</dd></div>}
      {project.stack.length > 0 && (
        <div className="stack"><dt>{d.ingredients}</dt><dd>{project.stack.join(", ")}</dd></div>
      )}
    </dl>
  );
}
