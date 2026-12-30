import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** The pictures for the right wall, made by `npm run pictures`. Read while the site is built. */
export function photoFiles() {
  const folder = join(process.cwd(), "public", "pictures");
  if (!existsSync(folder)) return [];
  return readdirSync(folder).filter((f) => f.endsWith(".webp")).sort().slice(0, 3).map((f) => `/pictures/${f}`);
}
