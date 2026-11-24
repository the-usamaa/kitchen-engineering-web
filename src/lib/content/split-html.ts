const VOID = new Set(["br", "hr", "img", "input", "meta", "link", "source", "wbr"]);
const HEADINGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);
const TAG = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b[^>]*?(\/?)>/g;

/** Where each top-level element of `html` ends, with the element's tag name. */
function topLevelEnds(html: string): { end: number; tag: string }[] {
  const ends: { end: number; tag: string }[] = [];
  const stack: string[] = [];
  for (const m of html.matchAll(TAG)) {
    const [whole, closing, rawName, selfClosing] = m;
    const name = rawName.toLowerCase();
    const end = m.index + whole.length;
    if (closing) {
      const at = stack.lastIndexOf(name);
      if (at < 0) continue;
      stack.length = at;
      if (stack.length === 0) ends.push({ end, tag: name });
    } else if (VOID.has(name) || selfClosing) {
      if (stack.length === 0) ends.push({ end, tag: name });
    } else {
      stack.push(name);
    }
  }
  return ends;
}

/**
 * Cuts article HTML into parts so a call to action can sit between them: once near the middle,
 * and at thirds for a long article. Cuts fall after a finished block, never straight after a
 * heading (which would strand it above the box). A short article is returned whole.
 */
export function splitForCta(html: string, minBlocks = 8): string[] {
  const blocks = topLevelEnds(html);
  const n = blocks.length;
  if (n < minBlocks) return [html];
  const targets = n >= 24 ? [Math.round(n / 3), Math.round((2 * n) / 3)] : [Math.round(n / 2)];
  const cuts = new Set<number>();
  for (const t of targets) {
    // Nearest block (counting from `t` backwards first) that is not a heading.
    let i = t - 1;
    while (i > 0 && HEADINGS.has(blocks[i].tag)) i--;
    if (i > 0 && i < n - 2) cuts.add(blocks[i].end);
  }
  const points = [...cuts].sort((a, b) => a - b);
  if (points.length === 0) return [html];
  const parts: string[] = [];
  let from = 0;
  for (const p of points) {
    parts.push(html.slice(from, p));
    from = p;
  }
  parts.push(html.slice(from));
  return parts;
}
