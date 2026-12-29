import type { Detail } from "@/content/details";
import type { Lang } from "@/lib/i18n";

/** One series of labelled bars. A table underneath, so it also reads without the picture. */
export function Bars({ chart, lang }: { chart: NonNullable<Detail["charts"]>[number]; lang: Lang }) {
  const max = Math.max(...chart.rows.map((r) => r.value));
  return (
    <figure className="bars">
      <table>
        <caption>{chart.title[lang]}</caption>
        <tbody>
          {chart.rows.map((r) => (
            <tr key={r.label.en}>
              <th scope="row">{r.label[lang]}</th>
              <td>
                <i style={{ width: `${(r.value / max) * 100}%` }} />
                <b>{r.value.toLocaleString(lang === "fr" ? "fr-FR" : "en-US")}</b>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {chart.note && <figcaption>{chart.note[lang]}</figcaption>}
    </figure>
  );
}
