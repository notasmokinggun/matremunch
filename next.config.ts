import type { NextConfig } from "next";
import { IMAGE_WIDTHS, IMAGE_SMALL_WIDTHS } from "./scripts/image-widths.mjs";

// Stop the build here rather than ship a site that can't take orders.
const firebase = process.env.NEXT_PUBLIC_FIREBASE_CONFIG;
if (firebase) {
  const config = JSON.parse(firebase);
  for (const key of ["apiKey", "authDomain", "projectId", "storageBucket"]) {
    if (!config[key]) throw new Error(`NEXT_PUBLIC_FIREBASE_CONFIG has no ${key}`);
  }
}

/**
 * A static export for GitHub Pages: `next build` writes the whole site to out/.
 * Photos are resized ahead of time by scripts/images.mjs (run before dev and
 * build) into public/images/w/, and src/lib/image-loader.ts points next/image at them.
 * Checkout and signups call the Firebase functions in functions/.
 */
const nextConfig: NextConfig = {
  output: "export",
  // /atta-biscuits/ is written as atta-biscuits/index.html, which GitHub Pages serves directly.
  trailingSlash: true,
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: IMAGE_WIDTHS,
    imageSizes: IMAGE_SMALL_WIDTHS,
  },
};

export default nextConfig;
