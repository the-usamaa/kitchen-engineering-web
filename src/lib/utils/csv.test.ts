import { describe, expect, it } from "vitest";

import { csvCell } from "./csv";

describe("csvCell", () => {
  it.each(["=1+1", "+92 300", "-5", "@SUM(A1)", "\tx", '  =HYPERLINK("x")', " @x"])(
    "neutralises the formula-like %j",
    (value) => {
      expect(csvCell(value).replace(/^"/, "").startsWith("'")).toBe(true);
    },
  );

  it("leaves ordinary text alone and quotes when needed", () => {
    expect(csvCell("Deck oven")).toBe("Deck oven");
    expect(csvCell("a, b")).toBe('"a, b"');
    expect(csvCell(' say "hi"')).toBe('" say ""hi"""');
    expect(csvCell(null)).toBe("");
  });
});
