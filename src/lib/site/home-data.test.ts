import { describe, expect, it } from "vitest";

import type { CaseStudyCard } from "@/db/queries/public/case-studies";

import { pickProjects } from "./home-data";

const card = (id: number) => ({ id }) as CaseStudyCard;
const ids = (list: CaseStudyCard[]) => list.map((c) => c.id);

describe("pickProjects", () => {
  it("puts featured first, then fills with the latest, without repeats", () => {
    expect(ids(pickProjects([card(1), card(2)], [card(2), card(3), card(4)], 4))).toEqual([
      1, 2, 3, 4,
    ]);
  });
  it("is empty when there are no case studies", () => {
    expect(pickProjects([], [], 4)).toEqual([]);
  });
  it("never returns more than the limit", () => {
    expect(pickProjects([1, 2, 3, 4, 5].map(card), [], 4)).toHaveLength(4);
  });
});
