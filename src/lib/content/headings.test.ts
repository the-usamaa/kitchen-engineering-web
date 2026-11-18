import { describe, expect, it } from "vitest";

import { addHeadingIds, readingMinutes } from "./headings";

describe("addHeadingIds", () => {
  it("adds unique ids and lists h2 and h3", () => {
    const { html, toc } = addHeadingIds("<h2>Why it matters</h2><p>x</p><h3>Why it matters</h3>");
    expect(html).toBe(
      '<h2 id="why-it-matters">Why it matters</h2><p>x</p><h3 id="why-it-matters-2">Why it matters</h3>',
    );
    expect(toc).toEqual([
      { id: "why-it-matters", text: "Why it matters", level: 2 },
      { id: "why-it-matters-2", text: "Why it matters", level: 3 },
    ]);
  });

  it("handles inline tags and entities", () => {
    const { toc } = addHeadingIds("<h2>Fans &amp; <em>ducting</em></h2>");
    expect(toc[0]).toEqual({ id: "fans-ducting", text: "Fans & ducting", level: 2 });
  });

  it("leaves html without headings alone", () => {
    expect(addHeadingIds("<p>hi</p>")).toEqual({ html: "<p>hi</p>", toc: [] });
  });
});

describe("readingMinutes", () => {
  it("is at least one minute", () => expect(readingMinutes("<p>short</p>")).toBe(1));
  it("rounds by 220 words a minute", () => {
    expect(readingMinutes(`<p>${"word ".repeat(660)}</p>`)).toBe(3);
  });
});
