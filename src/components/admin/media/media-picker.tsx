"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { controlClass } from "@/components/ui/form-control";
import { IMAGE_MIMES } from "@/lib/media/rules";
import { fetchMediaPage, type MediaItem, type MediaPage } from "./media-client";
import { MediaThumb } from "./media-thumb";
import { UploadButton } from "./upload-button";

/** Modal library browser. Native <dialog> gives focus trapping and Esc for free. */
export function MediaPicker({
  open,
  onClose,
  onSelect,
  type = "image",
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (item: MediaItem) => void;
  type?: "image" | "document";
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<MediaPage | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
    if (!open && dialog.current?.open) dialog.current.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      fetchMediaPage({ q: query, type, page })
        .then((result) => {
          setData(result);
          setError(false);
        })
        .catch(() => setError(true));
    }, 250);
    return () => clearTimeout(timer);
  }, [open, query, type, page]);

  const choose = (item: MediaItem) => {
    onSelect(item);
    onClose();
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="media-picker-title"
      className="bg-surface text-foreground m-auto w-[min(56rem,calc(100vw-2rem))] rounded-lg p-0 shadow-xl backdrop:bg-black/40"
    >
      <div className="flex max-h-[85vh] flex-col">
        <div className="border-border flex flex-wrap items-center gap-3 border-b p-4">
          <h2 id="media-picker-title" className="mr-auto text-lg font-semibold">
            Choose {type === "image" ? "an image" : "a file"}
          </h2>
          <UploadButton
            variant="secondary"
            multiple={false}
            accept={type === "image" ? IMAGE_MIMES.join(",") : "application/pdf"}
            onUploaded={choose}
          />
          <Button type="button" variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>

        <div className="p-4">
          <label htmlFor="media-picker-search" className="sr-only">
            Search media
          </label>
          <input
            id="media-picker-search"
            type="search"
            placeholder="Search by file name, alt text or caption"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            className={`${controlClass} min-h-10`}
          />
        </div>

        <div className="min-h-48 flex-1 overflow-y-auto px-4 pb-4">
          {error && <p className="text-danger text-sm">Could not load media. Try again.</p>}
          {!error && !data && <p className="text-muted text-sm">Loading…</p>}
          {data?.items.length === 0 && (
            <p className="text-muted text-sm">No files found. Upload one above.</p>
          )}
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
            {data?.items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => choose(item)}
                  className="focus-visible:outline-focus border-border hover:border-primary block w-full overflow-hidden rounded-md border text-left focus-visible:outline-2"
                >
                  <MediaThumb item={item} />
                  <span className="block truncate px-2 py-1 text-xs">{item.filename}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {data && data.pageCount > 1 && (
          <div className="border-border flex items-center justify-between border-t p-3 text-sm">
            <Button
              type="button"
              variant="ghost"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </Button>
            <span className="text-muted">
              Page {data.page} of {data.pageCount}
            </span>
            <Button
              type="button"
              variant="ghost"
              disabled={page >= data.pageCount}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </dialog>
  );
}
