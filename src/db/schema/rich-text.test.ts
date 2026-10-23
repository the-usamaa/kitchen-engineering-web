import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { useTestDatabase } from "@/test/mysql";

let cleanup: () => Promise<void>;
let db: typeof import("@/db/client").db;
let schema: typeof import("@/db/schema");

beforeAll(async () => {
  ({ cleanup } = await useTestDatabase());
  ({ db } = await import("@/db/client"));
  schema = await import("@/db/schema");
});

afterAll(() => cleanup?.());

// The editors allow 50,000 characters; "₨" is 3 bytes in utf8mb4, well past TEXT's 65,535.
const longest = "₨".repeat(50_000);

describe("rich-text columns", () => {
  it("store a maximum-length non-ASCII case study body in full", async () => {
    const { caseStudies } = schema;
    const [{ id }] = await db
      .insert(caseStudies)
      .values({
        title: "Long",
        slug: "long",
        challenge: longest,
        solution: longest,
        results: longest,
      })
      .$returningId();
    const [row] = await db.select().from(caseStudies).where(eq(caseStudies.id, id));
    expect(row.challenge).toBe(longest);
    expect(row.solution).toBe(longest);
    expect(row.results).toBe(longest);
  });

  it("store a maximum-length non-ASCII product description in full", async () => {
    const { productCategories, products } = schema;
    const [{ id: categoryId }] = await db
      .insert(productCategories)
      .values({ name: "Ovens", slug: "ovens" })
      .$returningId();
    const [{ id }] = await db
      .insert(products)
      .values({ title: "Oven", slug: "oven", categoryId, description: longest })
      .$returningId();
    const [row] = await db.select().from(products).where(eq(products.id, id));
    expect(row.description).toBe(longest);
  });
});
