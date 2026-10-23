import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { useTestDatabase } from "@/test/mysql";

let cleanup: () => Promise<void>;
let db: typeof import("@/db/client").db;
let schema: typeof import("@/db/schema");
let publishDueContent: typeof import("./scheduled").publishDueContent;

beforeAll(async () => {
  ({ cleanup } = await useTestDatabase());
  ({ db } = await import("@/db/client"));
  schema = await import("@/db/schema");
  ({ publishDueContent } = await import("./scheduled"));
});

afterAll(() => cleanup?.());

const HOUR = 60 * 60 * 1000;

describe("publishDueContent", () => {
  it("publishes due records as of their scheduled time and leaves the rest alone", async () => {
    const { caseStudies } = schema;
    const now = new Date();
    const due = new Date(now.getTime() - HOUR);
    const later = new Date(now.getTime() + HOUR);
    const firstPublished = new Date(now.getTime() - 100 * HOUR);
    await db.insert(caseStudies).values([
      { title: "Due", slug: "due", status: "scheduled", scheduledFor: due },
      {
        title: "Republish",
        slug: "republish",
        status: "scheduled",
        scheduledFor: due,
        publishedAt: firstPublished,
      },
      { title: "Later", slug: "later", status: "scheduled", scheduledFor: later },
      {
        title: "Deleted",
        slug: "deleted",
        status: "scheduled",
        scheduledFor: due,
        deletedAt: now,
      },
      { title: "Draft", slug: "draft", status: "draft", scheduledFor: due },
    ]);

    const result = await publishDueContent(now);
    expect(result.caseStudies.map((r) => r.slug).sort()).toEqual(["due", "republish"]);
    expect(result.pages).toEqual([]);

    const bySlug = async (slug: string) =>
      (await db.select().from(caseStudies).where(eq(caseStudies.slug, slug)))[0];
    expect(await bySlug("due")).toMatchObject({
      status: "published",
      publishedAt: due,
      scheduledFor: null,
    });
    // An earlier first-publish date is kept.
    expect((await bySlug("republish")).publishedAt).toEqual(firstPublished);
    expect((await bySlug("later")).status).toBe("scheduled");
    expect((await bySlug("deleted")).status).toBe("scheduled");
    expect((await bySlug("draft")).status).toBe("draft");

    // Running again finds nothing.
    expect((await publishDueContent(now)).caseStudies).toEqual([]);
  });
});
