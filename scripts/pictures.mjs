// Puts your photos on the right wall of the shop. Copy up to three into the folder "pictures",
// named 1, 2 and 3 (left to right), then: npm run pictures
// The site gets small copies without hidden data such as the place where a photo was taken.
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import sharp from "sharp";

const [from, to] = ["pictures", join("public", "pictures")];
mkdirSync(from, { recursive: true });
const files = readdirSync(from).filter((f) => !f.startsWith(".") && statSync(join(from, f)).isFile()).sort();
const heic = files.filter((f) => /\.hei[cf]$/i.test(f));
if (heic.length) throw new Error(`iPhone HEIC files cannot be read. Save these as JPG first: ${heic.join(", ")}`);
const photos = files.filter((f) => [".jpg", ".jpeg", ".png", ".webp", ".avif"].includes(extname(f).toLowerCase())).slice(0, 3);
if (!photos.length) {
  console.log(`Copy up to three photos into the folder "${from}", then run this again.`);
  process.exit();
}
// Make all of them before replacing the old ones
const made = await Promise.all(
  photos.map((f) => sharp(join(from, f)).rotate().resize(1400, 1400, { fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer()),
);
if (existsSync(to)) for (const old of readdirSync(to)) if (old.endsWith(".webp")) rmSync(join(to, old));
mkdirSync(to, { recursive: true });
for (const [i, picture] of made.entries()) {
  const file = join(to, `${i + 1}.webp`);
  writeFileSync(file, picture);
  console.log(`${photos[i]} -> ${file} (${Math.round(statSync(file).size / 1024)} KB)`);
}
