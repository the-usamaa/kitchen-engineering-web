import { VARIANT_WIDTHS } from "./rules";

const UPLOADED = /^(\/media\/.+)\.(?:jpe?g|png|webp|avif)$/i;
// Pictures in /public have WebP copies in /public/_w (npm run images), made ahead of time.
const BUNDLED = /^\/((?:home|site|brand)\/.+)\.(?:jpe?g|png)$/i;

/**
 * next/image loader. Uploaded images already have WebP copies at fixed widths (made once at
 * upload, `processUpload`), so those are served straight from the media folder with
 * immutable caching: no request-time resizing on the shared Hostinger plan, and the CDN can
 * keep them. If the copy for a width does not exist (a small original), the /media route
 * falls back to the next size up. Pictures in /public (home, site, brand) have WebP copies made ahead of time by
 * `npm run images` in /public/_w. Anything else uses Next's own optimizer.
 */
export default function imageLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}): string {
  const uploaded = UPLOADED.exec(src);
  if (uploaded) {
    // Wider than the biggest copy: use the biggest copy, never the multi-megabyte original.
    const w = VARIANT_WIDTHS.find((v) => v >= width) ?? VARIANT_WIDTHS[VARIANT_WIDTHS.length - 1];
    return `${uploaded[1]}-${w}.webp`;
  }
  const bundled = BUNDLED.exec(src);
  if (bundled) {
    const w = VARIANT_WIDTHS.find((v) => v >= width) ?? VARIANT_WIDTHS[VARIANT_WIDTHS.length - 1];
    return `/_w/${bundled[1]}-${w}.webp`;
  }
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${quality ?? 75}`;
}

/** `srcset` for a plain <img> (the hero slides) using the same WebP copies as next/image. */
export function responsiveSrcSet(src: string): string | undefined {
  if (!UPLOADED.test(src) && !BUNDLED.test(src)) return undefined;
  return VARIANT_WIDTHS.map((w) => `${imageLoader({ src, width: w })} ${w}w`).join(", ");
}
