// Makes WebP copies of every JPG/PNG in public/{home,site,brand} at 480/960/1600 px wide into
// public/_w/<path>-<width>.webp. The next/image loader (src/lib/media/image-loader.ts) points at
// these directly, so no image is resized on the server at request time.
// Run after adding or changing a picture in public/:  npm run images
import { mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve("public");
const OUT = path.join(ROOT, "_w");
const WIDTHS = [480, 960, 1600];
const DIRS = ["home", "site", "brand"];

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (/\.(jpe?g|png)$/i.test(e.name)) yield p;
  }
}

let made = 0;
let before = 0;
let after = 0;
for (const d of DIRS) {
  for await (const file of walk(path.join(ROOT, d))) {
    const rel = path.relative(ROOT, file).replace(/\.[^.]+$/, "");
    const src = (await stat(file)).size;
    before += src;
    for (const w of WIDTHS) {
      const dest = path.join(OUT, `${rel}-${w}.webp`);
      try {
        if ((await stat(dest)).mtimeMs > (await stat(file)).mtimeMs) {
          after += (await stat(dest)).size;
          continue;
        }
      } catch {}
      await mkdir(path.dirname(dest), { recursive: true });
      const info = await sharp(file)
        .rotate()
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: 76, effort: 5, alphaQuality: 90 })
        .toFile(dest);
      after += info.size;
      made++;
    }
  }
}
console.log(
  `${made} files written; originals ${(before / 1e6).toFixed(1)} MB, all WebP sizes ${(after / 1e6).toFixed(1)} MB`,
);
