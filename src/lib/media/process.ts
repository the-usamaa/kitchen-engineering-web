import "server-only";

import { randomBytes } from "node:crypto";

import sharp, { type OutputInfo, type Sharp } from "sharp";

import type { MediaVariant } from "@/db/schema/media";
import {
  EXTENSIONS,
  isImageMime,
  MAX_DOCUMENT_BYTES,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_PIXELS,
  sniffMime,
  VARIANT_WIDTHS,
  type AllowedMime,
} from "./rules";

export type StoredFile = { key: string; body: Buffer; contentType: string };

export type ProcessedUpload = {
  mime: AllowedMime;
  size: number;
  width: number | null;
  height: number | null;
  storageKey: string;
  variants: MediaVariant[];
  files: StoredFile[];
};

export class UploadError extends Error {}

function newKey(now = new Date()): string {
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `media/${now.getUTCFullYear()}/${month}/${randomBytes(12).toString("base64url")}`;
}

/**
 * Validates and prepares an upload. Images are auto-rotated and re-encoded, which also
 * strips EXIF (including GPS) — the stored original is never the raw user file.
 */
export async function processUpload(input: Buffer): Promise<ProcessedUpload> {
  const mime = sniffMime(input);
  if (!mime) throw new UploadError("Only JPG, PNG, WebP, AVIF images and PDF files are allowed.");

  const base = newKey();

  if (!isImageMime(mime)) {
    if (input.length > MAX_DOCUMENT_BYTES) throw new UploadError("PDFs must be 20 MB or smaller.");
    const storageKey = `${base}.pdf`;
    return {
      mime,
      size: input.length,
      width: null,
      height: null,
      storageKey,
      variants: [],
      files: [{ key: storageKey, body: input, contentType: mime }],
    };
  }

  if (input.length > MAX_IMAGE_BYTES) throw new UploadError("Images must be 10 MB or smaller.");

  let image: Sharp;
  let original: { data: Buffer; info: OutputInfo };
  try {
    image = sharp(input, { limitInputPixels: MAX_IMAGE_PIXELS }).rotate();
    const encoder = {
      "image/jpeg": () => image.clone().jpeg({ quality: 85, mozjpeg: true }),
      "image/png": () => image.clone().png({ compressionLevel: 9 }),
      "image/webp": () => image.clone().webp({ quality: 85 }),
      "image/avif": () => image.clone().avif({ quality: 60 }),
    }[mime];
    original = await encoder().toBuffer({ resolveWithObject: true });
  } catch {
    throw new UploadError("This image could not be read. It may be corrupt or too large.");
  }

  const { width, height } = original.info;
  const storageKey = `${base}.${EXTENSIONS[mime]}`;
  const files: StoredFile[] = [{ key: storageKey, body: original.data, contentType: mime }];
  const variants: MediaVariant[] = [];

  for (const variantWidth of VARIANT_WIDTHS.filter((w) => w < width)) {
    const key = `${base}-${variantWidth}.webp`;
    const body = await image
      .clone()
      .resize({ width: variantWidth })
      .webp({ quality: 80 })
      .toBuffer();
    files.push({ key, body, contentType: "image/webp" });
    variants.push({ format: "webp", width: variantWidth, storageKey: key });
  }

  return { mime, size: original.data.length, width, height, storageKey, variants, files };
}
