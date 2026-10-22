"use client";

import type { MediaItem } from "@/lib/media/service";

export type { MediaItem };

type UploadResult = { ok: true; item: MediaItem } | { ok: false; error: string };

async function send(url: string, file: File, altText?: string): Promise<UploadResult> {
  const body = new FormData();
  body.append("file", file);
  if (altText) body.append("altText", altText);
  try {
    const response = await fetch(url, { method: "POST", body });
    const json = (await response.json()) as { item?: MediaItem; error?: string };
    return response.ok && json.item
      ? { ok: true, item: json.item }
      : { ok: false, error: json.error ?? "Upload failed." };
  } catch {
    return { ok: false, error: "Upload failed. Check your connection and try again." };
  }
}

export const uploadMediaFile = (file: File, altText?: string) =>
  send("/api/admin/media", file, altText);

export const replaceMediaFile = (id: number, file: File) =>
  send(`/api/admin/media/${id}/file`, file);

export async function fetchMediaItem(id: number): Promise<MediaItem | null> {
  const response = await fetch(`/api/admin/media/${id}`);
  if (!response.ok) return null;
  return ((await response.json()) as { item: MediaItem }).item;
}

export type MediaPage = { items: MediaItem[]; page: number; pageCount: number; total: number };

export async function fetchMediaPage(params: {
  q?: string;
  type?: "image" | "document";
  page?: number;
}): Promise<MediaPage> {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.type) search.set("type", params.type);
  search.set("page", String(params.page ?? 1));
  const response = await fetch(`/api/admin/media?${search}`);
  if (!response.ok) throw new Error("Could not load media");
  return (await response.json()) as MediaPage;
}
