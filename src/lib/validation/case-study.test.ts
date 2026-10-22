import { describe, expect, it } from "vitest";

import { emptyValueOf } from "@/lib/forms/introspect";
import { caseStudyContentSchema, caseStudyPublishProblems } from "./case-study";

const empty = emptyValueOf(caseStudyContentSchema) as ReturnType<
  typeof caseStudyContentSchema.parse
>;

describe("caseStudyPublishProblems", () => {
  it("lists every missing requirement for an empty case study", () => {
    expect(Object.keys(caseStudyPublishProblems({ ...empty, sortOrder: 0 })).sort()).toEqual([
      "content.challenge",
      "content.featuredImageId",
      "content.summary",
    ]);
  });

  it("treats empty editor HTML as empty", () => {
    const problems = caseStudyPublishProblems({ ...empty, sortOrder: 0, challenge: "<p> </p>" });
    expect(problems["content.challenge"]).toBeDefined();
  });

  it("passes with summary, image and one section", () => {
    const ok = {
      ...empty,
      sortOrder: 0,
      summary: "Fit-out",
      featuredImageId: 3,
      results: "<p>Doubled output</p>",
    };
    expect(caseStudyPublishProblems(ok)).toEqual({});
  });

  it("accepts an empty or ISO project date only", () => {
    const base = { ...empty, sortOrder: 0 };
    expect(caseStudyContentSchema.safeParse({ ...base, projectDate: "" }).success).toBe(true);
    expect(caseStudyContentSchema.safeParse({ ...base, projectDate: "2026-03-01" }).success).toBe(
      true,
    );
    expect(caseStudyContentSchema.safeParse({ ...base, projectDate: "March 2026" }).success).toBe(
      false,
    );
  });
});
