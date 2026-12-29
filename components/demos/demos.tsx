"use client";

import { useState, useSyncExternalStore } from "react";
import { parse } from "@/lib/demos/expenses";
import { algorithms, averageWait, type Process } from "@/lib/demos/schedule";
import type { Lang } from "@/lib/i18n";

type P = { lang: Lang };

/* ---------- GRC AI Analyzer: probability × impact ---------- */
const levels = [
  { min: 20, key: "critical", en: "Critical", fr: "Critique" },
  { min: 12, key: "high", en: "High", fr: "Élevé" },
  { min: 6, key: "medium", en: "Medium", fr: "Moyen" },
  { min: 0, key: "low", en: "Low", fr: "Faible" },
] as const;
const levelOf = (score: number) => levels.find((l) => score >= l.min)!;

export function RiskMatrix({ lang }: P) {
  const en = lang === "en";
  const [at, setAt] = useState({ p: 4, i: 5 });
  const level = levelOf(at.p * at.i);
  return (
    <div className="demo two">
      <div>
        <p>{en ? "Pick a square. These are the real limits the platform uses." : "Choisissez une case. Ce sont les vrais seuils de la plateforme."}</p>
        <div className="matrix" role="group" aria-label={en ? "Probability by impact" : "Probabilité par impact"}>
          {[5, 4, 3, 2, 1].flatMap((p) => [1, 2, 3, 4, 5].map((i) => (
            <button key={`${p}${i}`} type="button" className={levelOf(p * i).key} aria-pressed={at.p === p && at.i === i}
              aria-label={`${en ? "Probability" : "Probabilité"} ${p}, impact ${i}`} onClick={() => setAt({ p, i })}>{p * i}</button>
          )))}
        </div>
        <p className="axis"><span>↑ {en ? "Probability" : "Probabilité"}</span><span>Impact →</span></p>
      </div>
      <output className={`verdict ${level.key}`}>
        <small>{at.p} × {at.i} = {at.p * at.i}</small>
        <b>{level[lang]}</b>
      </output>
    </div>
  );
}

/* ---------- MailWriter: facts nobody gave ---------- */
const MONTHS = "janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre";
const FACT = new RegExp(
  `\\b(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\\s+\\d{1,2}(?:er)?(?:\\s+(?:${MONTHS}))?(?:\\s+\\d{4})?` +
  `|\\b\\d{1,2}(?:er)?\\s+(?:${MONTHS})(?:\\s+\\d{4})?|\\b\\d{1,2}[/.-]\\d{1,2}(?:[/.-]\\d{2,4})?\\b` +
  `|\\b\\d{1,2}\\s?h\\s?\\d{0,2}\\b|\\d[\\d\\s.,]*\\s?(?:€|euros?|EUR|MAD|DH|dirhams?|\\$|%)`, "gi");
const flat = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

export function FactCheck({ lang }: P) {
  const en = lang === "en";
  const [given, setGiven] = useState("Accepter la réunion du jeudi 7 janvier à 15h.");
  const [draft, setDraft] = useState("Bonjour Sara,\n\nJe vous confirme notre réunion du jeudi 7 janvier à 15h. Le tarif sera de 1 200 MAD et vous recevrez le devis avant le 12 janvier.");
  const unknown = [...new Set((draft.match(FACT) ?? []).map((f) => f.trim()))].filter((f) => !flat(given).includes(flat(f)));
  return (
    <div className="demo two">
      <div className="fields">
        <p>{en ? "MailWriter's fact check reads French emails. Change either text." : "Modifiez l'un des deux textes."}</p>
        <label>{en ? "What you told it" : "Ce que vous avez dit"}<textarea rows={2} lang="fr" value={given} onChange={(e) => setGiven(e.target.value)} /></label>
        <label>{en ? "The draft" : "Le brouillon"}<textarea rows={6} lang="fr" value={draft} onChange={(e) => setDraft(e.target.value)} /></label>
      </div>
      <output className={unknown.length ? "found bad" : "found good"}>
        <b>{unknown.length ? (en ? "Never provided:" : "Jamais fourni :") : en ? "Every fact was provided" : "Tous les faits ont été fournis"}</b>
        {unknown.map((f) => <mark key={f} lang="fr">{f}</mark>)}
      </output>
    </div>
  );
}

/* ---------- Flouss: one sentence, several expenses ---------- */
const never = () => () => {};
const tries = ["taxi 35 cash, café 12 et courses 240 hier", "ftour 25 w tram 8 lbare7", "netflix 65 carte, pharmacie 120 lundi"];

export function Expenses({ lang }: P) {
  const en = lang === "en";
  const [text, setText] = useState(tries[0]);
  // Dates depend on the visitor's day, which the pre-built page cannot know
  const today = useSyncExternalStore(never, () => new Date().toDateString(), () => "");
  const rows = today ? parse(text, new Date(today)) : [];
  const total = rows.reduce((s, r) => s + (r.type === "expense" ? r.amount ?? 0 : 0), 0);
  const money = (c: number) => (c / 100).toLocaleString(en ? "en-US" : "fr-FR", { maximumFractionDigits: 2 });
  const day = (iso: string) => new Date(`${iso}T12:00`).toLocaleDateString(en ? "en-GB" : "fr-FR", { weekday: "short", day: "numeric", month: "short" });
  return (
    <div className="demo">
      <div className="fields">
        <label>{en ? "Type what you spent, in French, English or Darija" : "Écrivez vos dépenses, en français, anglais ou darija"}
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} />
        </label>
        <p className="tries">{tries.slice(1).map((s) => <button key={s} type="button" className="btn" onClick={() => setText(s)}>{s}</button>)}</p>
      </div>
      <div className="scroll" aria-live="polite">
        <table className="ledger">
          <thead><tr><th>{en ? "What" : "Quoi"}</th><th>{en ? "Category" : "Catégorie"}</th><th>{en ? "Paid with" : "Payé avec"}</th><th>{en ? "Day" : "Jour"}</th><th>MAD</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td>{r.note || "?"}</td>
                <td>{r.category ? `${r.category.parent} › ${r.category.sub}` : r.type === "expense" ? (en ? "To review" : "À vérifier") : r.type === "income" ? (en ? "Income" : "Revenu") : en ? "Transfer" : "Virement"}</td>
                <td>{r.account === "cash" ? (en ? "Cash" : "Espèces") : en ? "Bank" : "Banque"}</td>
                <td>{day(r.date)}</td>
                <td>{r.amount === null ? "?" : money(r.amount)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr><th colSpan={4}>{en ? "Spent" : "Dépensé"}</th><td>{money(total)}</td></tr></tfoot>
        </table>
      </div>
    </div>
  );
}

/* ---------- Scheduler ---------- */
const sample: Process[] = [
  { name: "P1", arrival: 0, burst: 6, priority: 3 }, { name: "P2", arrival: 1, burst: 8, priority: 1 },
  { name: "P3", arrival: 2, burst: 3, priority: 4 }, { name: "P4", arrival: 3, burst: 5, priority: 2 },
];
const names = {
  fcfs: { en: "First come, first served", fr: "Premier arrivé, premier servi" }, sjf: { en: "Shortest job first", fr: "Plus court d'abord" },
  rr: { en: "Round-robin", fr: "Tourniquet" }, priority: { en: "Priority", fr: "Priorité" },
};
type Algo = keyof typeof names;

export function Scheduler({ lang }: P) {
  const en = lang === "en";
  const [list, setList] = useState(sample);
  const [quantum, setQuantum] = useState(3);
  const [algo, setAlgo] = useState<Algo>("rr");
  const slices = algorithms[algo](list, quantum);
  const end = Math.max(...slices.map((s) => s.end));
  const waits = (Object.keys(names) as Algo[]).map((k) => ({ k, wait: averageWait(list, algorithms[k](list, quantum)) }));
  const most = Math.max(...waits.map((w) => w.wait), 0.01);
  const set = (i: number, key: "arrival" | "burst" | "priority", v: number) =>
    setList((l) => l.map((p, j) => (j === i ? { ...p, [key]: Math.min(20, Math.max(key === "arrival" ? 0 : 1, Math.round(v) || 0)) } : p)));
  return (
    <div className="demo">
      <div className="two">
        <div className="scroll">
          <table className="ledger">
            <thead><tr><th>{en ? "Process" : "Processus"}</th><th>{en ? "Arrives" : "Arrivée"}</th><th>{en ? "Needs" : "Durée"}</th><th>{en ? "Priority" : "Priorité"}</th></tr></thead>
            <tbody>
              {list.map((p, i) => (
                <tr key={p.name}><th scope="row">{p.name}</th>
                  {(["arrival", "burst", "priority"] as const).map((k) => (
                    <td key={k}><input type="number" min={k === "arrival" ? 0 : 1} max={20} value={p[k]} aria-label={`${p.name} ${k}`} onChange={(e) => set(i, k, e.target.valueAsNumber)} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <label className="range">Quantum: <b>{quantum}</b><input type="range" min={1} max={8} value={quantum} onChange={(e) => setQuantum(e.target.valueAsNumber)} /></label>
        </div>
        <div className="waits">
          <p>{en ? "Average wait. Pick one to see it run; lower is better." : "Attente moyenne. Choisissez-en une pour la voir ; moins, c'est mieux."}</p>
          {waits.map(({ k, wait }) => (
            <button key={k} type="button" aria-pressed={algo === k} onClick={() => setAlgo(k)}>
              <span>{names[k][lang]}</span>
              <i style={{ width: `${(wait / most) * 70}%` }} /><b>{wait.toLocaleString(en ? "en-US" : "fr-FR", { maximumFractionDigits: 2 })}</b>
            </button>
          ))}
        </div>
      </div>
      <figure className="gantt" aria-label={slices.map((s) => `${s.name}: ${s.start}–${s.end}`).join(", ")}>
        {list.map((p, row) => (
          <div key={p.name}><b>{p.name}</b><span>
            {slices.filter((s) => s.name === p.name).map((s) => (
              <i key={s.start} className={`g${row}`} title={`${s.start}–${s.end}`} style={{ left: `${(s.start / end) * 100}%`, width: `${((s.end - s.start) / end) * 100}%` }} />
            ))}
          </span></div>
        ))}
        <figcaption><span>0</span><span>{end}</span></figcaption>
      </figure>
    </div>
  );
}

/* ---------- Antivirus: clues in a name ---------- */
const words = ["hack", "trojan", "virus", "malware", "keylogger"];
const endings = [".exe", ".bat", ".vbs", ".scr", ".dll", ".ps1"];
const patterns = ["eval(", "exec(", "cmd.exe", "powershell", "import os"];

export function FileCheck({ lang }: P) {
  const en = lang === "en";
  const [name, setName] = useState("free_virus_cleaner.exe");
  const [content, setContent] = useState("powershell -c start");
  const low = name.toLowerCase();
  const dot = low.lastIndexOf(".");
  const word = words.find((w) => low.includes(w));
  const pattern = patterns.find((p) => content.includes(p));
  const reasons = [
    word && (en ? `Suspicious word in the name: "${word}"` : `Mot suspect dans le nom : « ${word} »`),
    dot > 0 && endings.includes(low.slice(dot)) && (en ? `Dangerous extension: ${low.slice(dot)}` : `Extension dangereuse : ${low.slice(dot)}`),
    !content && (en ? "The file is empty" : "Le fichier est vide"),
    pattern && (en ? `Risky pattern inside: ${pattern}` : `Motif risqué à l'intérieur : ${pattern}`),
  ].filter(Boolean);
  return (
    <div className="demo two">
      <div className="fields">
        <p>{en ? "Invent a file and see what the scanner's rules say." : "Inventez un fichier et voyez ce qu'en disent les règles du scanner."}</p>
        <label>{en ? "File name" : "Nom du fichier"}<input value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label>{en ? "Content" : "Contenu"}<textarea rows={3} value={content} onChange={(e) => setContent(e.target.value)} /></label>
      </div>
      <output className={reasons.length ? "found bad" : "found good"}>
        <b>{reasons.length ? (en ? "Suspicious" : "Suspect") : en ? "Nothing suspicious" : "Rien de suspect"}</b>
        {reasons.map((r) => <span key={String(r)}>{r}</span>)}
      </output>
    </div>
  );
}

/* ---------- Blockchain: break the chain ---------- */
const first = ["Genesis Block", "Alice pays Bob 5", "Bob pays Carol 2"];
/** The project's stand-in hash: the fields, one after the other. */
const hash = (i: number, data: string, prev: string) => `${i}${data}${prev}0`;
const original = first.reduce<string[]>((prevs, data, i) => [...prevs, hash(i, data, prevs[i])], ["0"]);

export function Chain({ lang }: P) {
  const en = lang === "en";
  const [data, setData] = useState(first);
  // What each block remembers was written when the chain was built, and stays
  const broken = data.findIndex((x, i) => i > 0 && hash(i - 1, data[i - 1], original[i - 1]) !== original[i]);
  return (
    <div className="demo">
      <p>{en ? "Rewrite the past: change the text of the first or second block." : "Réécrivez le passé : changez le texte du premier ou du deuxième bloc."}</p>
      <ol className="blocks">
        {data.map((x, i) => (
          <li key={i} className={i > 0 && hash(i - 1, data[i - 1], original[i - 1]) !== original[i] ? "cut" : ""}>
            <b>{en ? "Block" : "Bloc"} {i}</b>
            <label>{en ? "Data" : "Données"}<input value={x} maxLength={40} onChange={(e) => setData(data.map((y, j) => (j === i ? e.target.value : y)))} /></label>
            <small>{en ? "Remembers" : "Se souvient de"}: <code>{original[i]}</code></small>
            <small>{en ? "Own hash" : "Sa propre empreinte"}: <code>{hash(i, x, original[i])}</code></small>
          </li>
        ))}
      </ol>
      <output className={broken > 0 ? "found bad" : "found good"}>
        <b>{broken > 0 ? (en ? `Invalid: block ${broken} remembers something else` : `Invalide : le bloc ${broken} se souvient d'autre chose`) : en ? "Valid chain" : "Chaîne valide"}</b>
        {broken > 0 && <button type="button" className="btn" onClick={() => setData(first)}>{en ? "Repair it" : "Réparer"}</button>}
      </output>
    </div>
  );
}

/* ---------- Chat server: one line in, a copy to everybody else ---------- */
export function Chat({ lang }: P) {
  const en = lang === "en";
  const [lines, setLines] = useState([{ from: 1, text: en ? "Hello, anyone here?" : "Bonjour, il y a quelqu'un ?" }]);
  const [drafts, setDrafts] = useState(["", en ? "Yes, on port 8080" : "Oui, sur le port 8080", ""]);
  const send = (i: number) => {
    const text = drafts[i].trim();
    if (!text) return;
    setLines((l) => [...l, { from: i + 1, text }].slice(-6));
    setDrafts((d) => d.map((x, j) => (j === i ? "" : x)));
  };
  return (
    <div className="demo">
      <p>{en ? "Three people and the server, simulated on this page. Send a line and see who receives it." : "Trois personnes et le serveur, simulés sur cette page. Envoyez une ligne et voyez qui la reçoit."}</p>
      <div className="blocks">
        {drafts.map((draft, i) => (
          <form key={i} className="client" onSubmit={(e) => { e.preventDefault(); send(i); }}>
            <b>Client {i + 1}</b>
            <pre tabIndex={0}>{lines.map((l) => (l.from === i + 1 ? `> ${l.text}` : `[Client ${l.from}]: ${l.text}`)).join("\n")}</pre>
            <label>Message<input value={draft} maxLength={80} onChange={(e) => setDrafts(drafts.map((x, j) => (j === i ? e.target.value : x)))} /></label>
            <button className="btn">{en ? "Send" : "Envoyer"}</button>
          </form>
        ))}
      </div>
      <div className="client">
        <b>{en ? "Server" : "Serveur"}</b>
        <pre tabIndex={0} aria-live="polite">{["Server listening on port 8080", ...lines.map((l) => `[Client ${l.from}]: ${l.text}`)].join("\n")}</pre>
      </div>
    </div>
  );
}
