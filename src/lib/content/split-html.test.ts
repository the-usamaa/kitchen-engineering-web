import { describe, expect, it } from "vitest";

import { splitForCta } from "./split-html";

const p = (n: number) => `<p>Paragraph ${n} <a href="/x">link</a></p>`;

describe("splitForCta", () => {
  it("returns a short article whole", () => {
    const html = [1, 2, 3].map(p).join("");
    expect(splitForCta(html)).toEqual([html]);
  });

  it("cuts once near the middle and keeps every character", () => {
    const html = Array.from({ length: 10 }, (_, i) => p(i)).join("");
    const parts = splitForCta(html);
    expect(parts).toHaveLength(2);
    expect(parts.join("")).toBe(html);
    expect(parts[0].endsWith("</p>")).toBe(true);
    expect(parts[0]).toContain("Paragraph 4");
  });

  it("never leaves a heading as the last block before the cut", () => {
    const blocks = Array.from({ length: 10 }, (_, i) => p(i));
    blocks[4] = '<h2 id="mid">Middle heading</h2>';
    const parts = splitForCta(blocks.join(""));
    expect(parts[0].trimEnd().endsWith("</h2>")).toBe(false);
    expect(parts.join("")).toBe(blocks.join(""));
  });

  it("does not split inside a list", () => {
    const blocks = Array.from({ length: 10 }, (_, i) => p(i));
    blocks[4] = "<ul><li>a</li><li>b</li></ul>";
    const parts = splitForCta(blocks.join(""));
    for (const part of parts) {
      expect(part.split("<ul>").length).toBe(part.split("</ul>").length);
    }
  });

  it("cuts twice in a long article", () => {
    const html = Array.from({ length: 30 }, (_, i) => p(i)).join("");
    expect(splitForCta(html)).toHaveLength(3);
  });
});
