// Saves the express lane as PDF in both languages. Needs the site running
// (npm run build, npm start) and Edge or Chrome. Then: npm run resume
import { spawnSync } from "node:child_process";
import { existsSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const site = process.env.SITE ?? "http://localhost:3000";
const browser = [
  process.env.BROWSER_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
].find((p) => p && existsSync(p));
if (!browser) throw new Error("No browser found. Set BROWSER_PATH.");

for (const lang of ["en", "fr"]) {
  const file = resolve("public", `mahdi-boukhouali-${lang}.pdf`);
  rmSync(file, { force: true });
  spawnSync(browser, [
    "--headless",
    "--disable-gpu",
    `--user-data-dir=${join(tmpdir(), "resume-pdf-profile")}`,
    "--no-pdf-header-footer",
    `--print-to-pdf=${file}`,
    `${site}/${lang}/resume`,
  ]);
  // Edge can return before the file is written, so wait until its size settles.
  let size = -1;
  for (let i = 0; i < 40; i++) {
    await new Promise((done) => setTimeout(done, 500));
    const now = existsSync(file) ? statSync(file).size : 0;
    if (now > 0 && now === size) break;
    size = now;
  }
  if (size <= 0) throw new Error(`Could not print ${lang}`);
  console.log(file);
}
