import { describe, expect, it } from "vitest";

import { z } from "zod";

import { m } from "@/lib/forms/meta";
import { sanitizeRichText, sanitizeRichTextFields } from "./sanitize";

describe("sanitizeRichText", () => {
  it("keeps the editor's formatting", () => {
    const html =
      '<h2>Title</h2><p><strong>Bold</strong> and <em>italic</em> <a href="/contact">link</a></p><ul><li>One</li></ul>';
    expect(sanitizeRichText(html)).toBe(html);
  });

  it.each([
    ["<p>Hi<script>alert(1)</script></p>", "<p>Hi</p>"],
    ['<p onclick="steal()">x</p>', "<p>x</p>"],
    ['<a href="javascript:alert(1)">x</a>', "<a>x</a>"],
    ['<img src=x onerror="alert(1)">', ""],
    ['<iframe src="https://evil.example"></iframe>', ""],
    ['<p style="color:red">x</p>', "<p>x</p>"],
    ['<a href="//evil.example">x</a>', "<a>x</a>"],
  ])("strips %s", (input, expected) => {
    expect(sanitizeRichText(input)).toBe(expected);
  });

  it("forces rel=noopener on new-tab links", () => {
    expect(sanitizeRichText('<a href="https://a.example" target="_blank">x</a>')).toBe(
      '<a href="https://a.example" target="_blank" rel="noopener noreferrer">x</a>',
    );
  });

  it("converts b/i and drops empty paragraphs", () => {
    expect(sanitizeRichText("<p><b>B</b><i>I</i></p><p> </p>")).toBe(
      "<p><strong>B</strong><em>I</em></p>",
    );
  });
});

describe("sanitizeRichTextFields", () => {
  it("sanitizes rich text nested in lists and leaves plain text alone", () => {
    const schema = z.object({
      heading: z.string().meta(m("Heading")),
      items: z
        .array(
          z.object({
            question: z.string().meta(m("Question")),
            answer: z.string().meta(m("Answer", { widget: "rich_text" })),
          }),
        )
        .meta(m("Items", { widget: "list" })),
    });
    const value = {
      heading: "<b>not rich</b>",
      items: [{ question: "Q?", answer: "<p>A<script>x</script></p>" }],
    };
    const out = sanitizeRichTextFields(schema, value);
    expect(out.items[0].answer).toBe("<p>A</p>");
    expect(out.heading).toBe("<b>not rich</b>");
  });
});
