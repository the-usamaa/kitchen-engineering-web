"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useController } from "react-hook-form";

import { fetchMediaItem, type MediaItem } from "@/components/admin/media/media-client";
import { MediaPicker } from "@/components/admin/media/media-picker";
import { MediaThumb } from "@/components/admin/media/media-thumb";
import { Button } from "@/components/ui/button";
import type { WidgetProps } from "./field-renderer";
import { useFieldError } from "./widgets";

/** A media id field: preview, choose from the library (or upload), remove. */
export function ImageWidget({
  name,
  label,
  help,
  hideLabel,
  mediaType = "image",
}: WidgetProps & { mediaType?: "image" | "document" }) {
  const { field } = useController({ name });
  const id = typeof field.value === "number" ? field.value : null;
  const [item, setItem] = useState<MediaItem | null>(null);
  const [open, setOpen] = useState(false);
  const error = useFieldError(name);

  useEffect(() => {
    if (id === null || item?.id === id) return;
    let cancelled = false;
    fetchMediaItem(id).then((loaded) => {
      if (!cancelled) setItem(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [id, item?.id]);

  const current = id !== null && item?.id === id ? item : null;

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className={hideLabel ? "sr-only" : "mb-1.5 text-sm font-medium"}>{label}</legend>
      <div className="flex items-start gap-4">
        <div className="border-border w-28 shrink-0 overflow-hidden rounded-md border">
          {current ? (
            <MediaThumb item={current} />
          ) : (
            <div className="bg-surface-muted text-muted flex aspect-square items-center justify-center text-xs">
              {id === null ? "None" : "Loading…"}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(true)}>
              {id === null ? (mediaType === "image" ? "Choose image" : "Choose file") : "Change"}
            </Button>
            {id !== null && (
              <Button type="button" variant="ghost" onClick={() => field.onChange(null)}>
                Remove
              </Button>
            )}
          </div>
          {current && mediaType === "image" && !current.altText && (
            <p className="text-danger text-xs">
              This image has no alt text.{" "}
              <Link href={`/admin/media/${current.id}`} className="underline" target="_blank">
                Add it in the media library
              </Link>
            </p>
          )}
          {current && <p className="text-muted truncate text-xs">{current.filename}</p>}
        </div>
      </div>
      {help && <p className="text-muted text-xs">{help}</p>}
      {error && <p className="text-danger text-xs">{error}</p>}
      <MediaPicker
        type={mediaType}
        open={open}
        onClose={() => setOpen(false)}
        onSelect={(selected) => {
          setItem(selected);
          field.onChange(selected.id);
        }}
      />
    </fieldset>
  );
}
