import { VARIANT_WIDTHS } from "./rules";

const UPLOADED = /^(\/media\/.+)\.(?:jpe?g|png|webp|avif)$/i;

/**
 * next/image loader. Uploaded images already have WebP copies at fixed widths (made once at
 * upload, `processUpload`), so those are served straight from the media folder with
 * immutable caching: no request-time resizing on the shared Hostinger plan, and the CDN can
 * keep them. If the copy for a width does not exist (a small original), the /media route
 * falls back to the next size up. Anything else (files in /public) uses Next's own optimizer.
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
    const w = VARIANT_WIDTHS.find((v) => v >= width);
    return w ? `${uploaded[1]}-${w}.webp` : src;
  }
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${quality ?? 75}`;
}
