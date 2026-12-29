import { dictionaries } from "@/content/dictionary";
import { snacks, type Group } from "@/content/personal";
import type { Lang } from "@/lib/i18n";
import { Sprite } from "./Sprite";

/** One row of the vending machine, opened: soft skills, languages, hobbies or quirks. */
export function SnackSheet({ group, code, lang }: { group: Group; code?: string; lang: Lang }) {
  return (
    <div className="room">
      <h2>{dictionaries[lang].snackGroups[group]}</h2>
      <ul className="snacks">
        {snacks.filter((s) => s.group === group).map((s) => (
          <li key={s.code} className={s.code === code ? "picked" : undefined}>
            <Sprite {...s.pack} />
            <div><h3>{s.name[lang]}</h3><p>{s.text[lang]}</p></div>
          </li>
        ))}
      </ul>
    </div>
  );
}
