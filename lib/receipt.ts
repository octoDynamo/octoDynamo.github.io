import type { Dictionary } from "@/content/dictionary";
import { jobs, profile, spoken } from "@/content/profile";
import { byCode, projects, type Code } from "@/content/projects";
import type { Lang } from "@/lib/i18n";

export type Visitor = keyof Dictionary["visitors"];
export type Line = { text: string; big?: boolean };

/** Characters per line, as on a small till roll. */
export const WIDTH = 32;
const RULE = "-".repeat(WIDTH);

const center = (s: string) => " ".repeat(Math.max(0, Math.floor((WIDTH - s.length) / 2))) + s;

function row(left: string, right: string) {
  const room = WIDTH - right.length - 1;
  return left.slice(0, room).padEnd(room) + " " + right;
}

/** The receipt as plain lines, used for both the page and the PNG. */
export function receiptLines(
  basket: readonly Code[],
  visitor: Visitor,
  date: Date,
  lang: Lang,
  d: Dictionary,
): Line[] {
  const r = d.receipt;
  const items = basket.flatMap((c) => byCode(c) ?? []);
  const tech = new Set(items.flatMap((p) => p.stack));
  const v = d.visitors[visitor];
  const when = date.toLocaleString(lang === "fr" ? "fr-FR" : "en-GB", {
    dateStyle: "short",
    timeStyle: "short",
  });
  return [
    { text: r.shop, big: true },
    { text: center("Casablanca") },
    { text: center(when) },
    { text: RULE },
    ...(items.length
      ? items.map((p) => ({ text: row(`${p.code} ${p.name[lang]}`, p.year ?? "") }))
      : [{ text: r.none }]),
    { text: RULE },
    { text: row(r.items, `${items.length}/${projects.length}`) },
    { text: row(r.tech, String(tech.size)) },
    { text: row(r.internships, String(jobs.length)) },
    { text: row(r.languages, String(spoken.length)) },
    { text: row(v.line, v.value) },
    { text: RULE },
    { text: row(r.total, r.price) },
    { text: RULE },
    { text: center(profile.email) },
    ...profile.links.map((l) => ({ text: row(l.label, l.handle) })),
  ];
}

/** Draws the receipt on a canvas. */
export async function drawReceipt(lines: Line[], qr: string[], d: Dictionary, font: string) {
  const scale = 2;
  const width = 360;
  const lh = 22;
  const cell = 4;
  const qrSize = qr.length * cell;
  const height = 40 + lines.length * lh + 12 + qrSize + 24 + lh * 2 + 30;
  await document.fonts.load(`22px ${font}`);

  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const c = canvas.getContext("2d");
  if (!c) return null;
  c.scale(scale, scale);
  c.fillStyle = "#fffdf5";
  c.fillRect(0, 0, width, height);
  // Torn edges
  c.globalCompositeOperation = "destination-out";
  for (let x = 0; x < width; x += 12) {
    for (const [base, tip] of [[0, 7], [height, height - 7]]) {
      c.beginPath();
      c.moveTo(x, base);
      c.lineTo(x + 6, tip);
      c.lineTo(x + 12, base);
      c.fill();
    }
  }
  c.globalCompositeOperation = "source-over";
  c.fillStyle = "#1b1433";
  c.textBaseline = "top";
  c.font = `22px ${font}`;
  const left = (width - c.measureText("0".repeat(WIDTH)).width) / 2;
  let y = 24;
  for (const line of lines) {
    if (line.big) {
      c.font = `30px ${font}`;
      c.textAlign = "center";
      c.fillText(line.text, width / 2, y - 6);
      c.textAlign = "left";
      c.font = `22px ${font}`;
      y += 6;
    } else {
      c.fillText(line.text, left, y);
    }
    y += lh;
  }
  y += 12;
  qr.forEach((bits, j) =>
    [...bits].forEach((b, i) => {
      if (b === "1") c.fillRect((width - qrSize) / 2 + i * cell, y + j * cell, cell, cell);
    }),
  );
  y += qrSize + 14;
  c.textAlign = "center";
  c.fillText(d.receipt.scan, width / 2, y);
  c.fillText(d.receipt.bye, width / 2, y + lh);

  return canvas;
}

export async function saveReceipt(canvas: HTMLCanvasElement) {
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done));
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "mahdi-receipt.png";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
