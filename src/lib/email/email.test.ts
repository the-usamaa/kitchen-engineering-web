import { describe, expect, it } from "vitest";

import { csvCell, toCsv } from "@/lib/utils/csv";

describe("csv", () => {
  it.each([
    ["plain", "plain"],
    ['say "hi"', '"say ""hi"""'],
    ["a,b", '"a,b"'],
    ['=HYPERLINK("x")', '"\'=HYPERLINK(""x"")"'],
    ["+92 300", "'+92 300"],
    ["-1", "'-1"],
    ["@SUM(A1)", "'@SUM(A1)"],
    [null, ""],
  ])("csvCell(%j)", (input, expected) => {
    expect(csvCell(input)).toBe(expected);
  });

  it("writes a BOM and CRLF rows", () => {
    expect(toCsv(["a", "b"], [[1, "x"]])).toBe("﻿a,b\r\n1,x\r\n");
  });
});
