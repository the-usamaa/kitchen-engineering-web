import type { MediaItem } from "./media-client";

/** Square preview: the image itself, or a file badge for PDFs. */
export function MediaThumb({ item, className = "" }: { item: MediaItem; className?: string }) {
  if (!item.mime.startsWith("image/")) {
    return (
      <div
        className={`bg-surface-muted text-muted flex aspect-square items-center justify-center text-xs font-semibold ${className}`}
      >
        PDF
      </div>
    );
  }
  return (
    // Admin thumbnails are pre-sized WebP variants; next/image optimisation adds nothing here.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={item.thumbUrl}
      alt={item.altText ?? ""}
      loading="lazy"
      className={`bg-surface-muted aspect-square w-full object-cover ${className}`}
    />
  );
}
