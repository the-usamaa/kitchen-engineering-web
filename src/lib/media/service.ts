import "server-only";

import {
  deleteMediaRow,
  findMediaUsage,
  getMedia,
  insertMedia,
  replaceMediaFile,
  type Media,
  type MediaUsage,
} from "@/db/queries/media";
import { processUpload, UploadError } from "./process";
import { deleteObject, publicMediaUrl, putObject } from "./storage";

/** What the dashboard (and picker) needs about a media item. */
export type MediaItem = {
  id: number;
  url: string;
  thumbUrl: string;
  filename: string;
  mime: string;
  size: number;
  width: number | null;
  height: number | null;
  altText: string | null;
  caption: string | null;
  createdAt: string;
};

export function toMediaItem(row: Media): MediaItem {
  const smallest = [...row.variants].sort((a, b) => a.width - b.width)[0];
  return {
    id: row.id,
    url: publicMediaUrl(row.storageKey),
    thumbUrl: publicMediaUrl(smallest?.storageKey ?? row.storageKey),
    filename: row.originalFilename,
    mime: row.mime,
    size: row.size,
    width: row.width,
    height: row.height,
    altText: row.altText,
    caption: row.caption,
    createdAt: row.createdAt.toISOString(),
  };
}

const allKeys = (row: Pick<Media, "storageKey" | "variants">) => [
  row.storageKey,
  ...row.variants.map((v) => v.storageKey),
];

/** Keeps only a safe display name; the stored object name is always random (docs/04). */
export function cleanFilename(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "upload";
  return base.replace(/[^\w.\- ]+/g, "_").slice(0, 120) || "upload";
}

export async function uploadMedia(
  input: Buffer,
  filename: string,
  userId: number | null,
  altText?: string | null,
): Promise<Media> {
  const processed = await processUpload(input);
  await Promise.all(processed.files.map((f) => putObject(f.key, f.body, f.contentType)));
  try {
    return await insertMedia({
      storageKey: processed.storageKey,
      originalFilename: cleanFilename(filename),
      mime: processed.mime,
      size: processed.size,
      width: processed.width,
      height: processed.height,
      variants: processed.variants,
      altText: altText?.trim() || null,
      createdBy: userId,
    });
  } catch (error) {
    await Promise.allSettled(processed.files.map((f) => deleteObject(f.key)));
    throw error;
  }
}

/** Swaps the file behind an id, so every place that uses it shows the new file. */
export async function replaceMedia(id: number, input: Buffer, filename: string): Promise<Media> {
  const existing = await getMedia(id);
  if (!existing) throw new UploadError("Media not found.");
  const processed = await processUpload(input);
  await Promise.all(processed.files.map((f) => putObject(f.key, f.body, f.contentType)));
  await replaceMediaFile(id, {
    storageKey: processed.storageKey,
    originalFilename: cleanFilename(filename),
    mime: processed.mime,
    size: processed.size,
    width: processed.width,
    height: processed.height,
    variants: processed.variants,
  });
  // Old objects go last, so a failure above never leaves the record pointing at nothing.
  await Promise.allSettled(allKeys(existing).map(deleteObject));
  return (await getMedia(id))!;
}

export type DeleteResult = { deleted: true } | { deleted: false; usage: MediaUsage[] };

export async function deleteMediaIfUnused(id: number): Promise<DeleteResult> {
  const existing = await getMedia(id);
  if (!existing) return { deleted: true };
  const usage = await findMediaUsage(id);
  if (usage.length > 0) return { deleted: false, usage };
  await deleteMediaRow(id);
  await Promise.allSettled(allKeys(existing).map(deleteObject));
  return { deleted: true };
}
