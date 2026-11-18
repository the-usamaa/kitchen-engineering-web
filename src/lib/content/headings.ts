export type TocItem = { id: string; text: string; level: 2 | 3 };

const stripTags = (html: string) => html.replace(/<[^>]*>/g, "");
const decode = (s: string) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

function slugifyHeading(text: string): string {
  return (
    decode(text)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "section"
  );
}

/**
 * Gives every h2 and h3 of already-sanitized rich text a unique id and returns the list
 * for a contents panel. Headings carry no attributes after sanitizing, so a plain match is safe.
 */
export function addHeadingIds(html: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const used = new Set<string>();
  const out = html.replace(/<(h[23])>([\s\S]*?)<\/\1>/g, (_m, tag: string, inner: string) => {
    const text = decode(stripTags(inner)).trim();
    let id = slugifyHeading(text);
    for (let n = 2; used.has(id); n++) id = `${slugifyHeading(text)}-${n}`;
    used.add(id);
    toc.push({ id, text, level: tag === "h2" ? 2 : 3 });
    return `<${tag} id="${id}">${inner}</${tag}>`;
  });
  return { html: out, toc };
}

/** Whole minutes to read at ~220 words a minute; never less than 1. */
export function readingMinutes(html: string): number {
  const words = decode(stripTags(html)).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
