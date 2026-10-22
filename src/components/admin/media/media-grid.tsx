import Link from "next/link";

import type { MediaItem } from "./media-client";
import { MediaThumb } from "./media-thumb";

export function MediaGrid({ items }: { items: MediaItem[] }) {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      {items.map((item) => (
        <li key={item.id}>
          <Link
            href={`/admin/media/${item.id}`}
            className="border-border bg-surface hover:border-primary focus-visible:outline-focus block overflow-hidden rounded-md border focus-visible:outline-2"
          >
            <MediaThumb item={item} />
            <span className="flex flex-col gap-0.5 px-2 py-1.5">
              <span className="truncate text-xs font-medium">{item.filename}</span>
              {item.mime.startsWith("image/") && !item.altText ? (
                <span className="text-danger text-xs">Missing alt text</span>
              ) : (
                <span className="text-muted text-xs">
                  {item.width && item.height ? `${item.width}×${item.height}` : "PDF"}
                </span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
