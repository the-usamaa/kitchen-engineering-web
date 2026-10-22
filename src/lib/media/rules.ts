/** Upload allow-list and limits (docs/01, docs/04). Client-safe: the picker uses them too. */

export const IMAGE_MIMES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
export const DOCUMENT_MIMES = ["application/pdf"] as const;
export type AllowedMime = (typeof IMAGE_MIMES)[number] | (typeof DOCUMENT_MIMES)[number];

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_DOCUMENT_BYTES = 20 * 1024 * 1024;
// Guards against decompression bombs: 50 megapixels covers any real camera photo.
export const MAX_IMAGE_PIXELS = 50_000_000;

/** Pre-generated WebP widths so the public site never resizes at request time (docs/06). */
export const VARIANT_WIDTHS = [480, 960, 1600] as const;

export const ACCEPT_ATTRIBUTE = [...IMAGE_MIMES, ...DOCUMENT_MIMES].join(",");

export type ImageMime = (typeof IMAGE_MIMES)[number];

export const isImageMime = (mime: string): mime is ImageMime =>
  (IMAGE_MIMES as readonly string[]).includes(mime);

export const EXTENSIONS: Record<AllowedMime, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "application/pdf": "pdf",
};

/**
 * Field names that hold media ids. The "in use" check searches JSON columns by these
 * names, so every media reference must follow the convention (enforced by a test).
 */
export const MEDIA_ID_KEY = /((image|icon|favicon|document)|logo\w*)Ids?$/i;

/**
 * Detects the real type from the file's first bytes, ignoring the extension and the
 * browser-supplied type. Anything not on the allow-list (including SVG) returns null.
 */
export function sniffMime(bytes: Uint8Array): AllowedMime | null {
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.subarray(start, end));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (ascii(0, 8) === "\x89PNG\r\n\x1a\n") return "image/png";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (ascii(4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(8, 12))) return "image/avif";
  if (ascii(0, 5) === "%PDF-") return "application/pdf";
  return null;
}
