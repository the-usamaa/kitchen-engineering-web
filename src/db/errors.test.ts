import { describe, expect, it } from "vitest";

import { duplicateKeyIndex } from "./errors";

const dup = (sqlMessage: string) =>
  Object.assign(new Error(sqlMessage), { errno: 1062, sqlMessage });

describe("duplicateKeyIndex", () => {
  it("reads the index from MySQL 8 and MariaDB messages, through drizzle's wrapper", () => {
    const mysql = dup("Duplicate entry 'oven' for key 'products.products_slug_idx'");
    const mariadb = dup("Duplicate entry 'oven' for key 'products_slug_idx'");
    expect(duplicateKeyIndex(new Error("Failed query", { cause: mysql }))).toBe(
      "products_slug_idx",
    );
    expect(duplicateKeyIndex(mariadb)).toBe("products_slug_idx");
  });

  it("returns null for other errors", () => {
    expect(duplicateKeyIndex(new Error("boom"))).toBeNull();
    expect(duplicateKeyIndex(Object.assign(new Error("x"), { errno: 1213 }))).toBeNull();
    expect(duplicateKeyIndex(undefined)).toBeNull();
  });
});
