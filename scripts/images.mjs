// Pre-sizes every photo in public/images/ to the widths in image-widths.mjs, as WebP,
// into public/images/w/<name>-<width>.webp. A width past the original is written at the
// original's size, so the loader never asks for a file that isn't there.
// Skips files that are already newer than their source.
import { mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { IMAGE_SMALL_WIDTHS, IMAGE_WIDTHS } from "./image-widths.mjs";

const SRC = path.join(process.cwd(), "public/images");
const OUT = path.join(SRC, "w");
const widths = [...IMAGE_SMALL_WIDTHS, ...IMAGE_WIDTHS];

await mkdir(OUT, { recursive: true });
const files = (await readdir(SRC)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
let made = 0;

for (const file of files) {
  const from = path.join(SRC, file);
  const name = file.replace(/\.[^.]+$/, "");
  const srcTime = (await stat(from)).mtimeMs;
  const { width: srcWidth } = await sharp(from).metadata();

  for (const w of widths) {
    const to = path.join(OUT, `${name}-${w}.webp`);
    const done = await stat(to).then((s) => s.mtimeMs >= srcTime, () => false);
    if (done) continue;
    await sharp(from)
      .resize({ width: Math.min(w, srcWidth ?? w), withoutEnlargement: true })
      .webp({ quality: 75 })
      .toFile(to);
    made++;
  }
}

console.log(`[images] ${files.length} photos, ${made} sizes written to public/images/w/`);
