"use client";

/**
 * next/image loader for the static site: /images/<name>.jpg at width w becomes
 * /images/w/<name>-<w>.webp, written ahead of time by scripts/images.mjs.
 * Anything else (the brand SVGs) is served as it is.
 */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  const m = /^\/images\/([^/]+)\.(?:jpe?g|png|webp)$/i.exec(src);
  return m ? `/images/w/${m[1]}-${width}.webp` : src;
}
