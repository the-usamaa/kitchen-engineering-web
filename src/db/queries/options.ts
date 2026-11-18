import { asc, isNull } from "drizzle-orm";

import { db } from "@/db/client";
import { blogPosts, caseStudies, productCategories, products } from "@/db/schema";
import type { RelationKind } from "@/lib/forms/meta";

export type RelationOption = { id: number; label: string; status: string };

/** Picker options for relation fields: every non-deleted record of a kind. */
export async function listRelationOptions(kind: RelationKind): Promise<RelationOption[]> {
  switch (kind) {
    case "products":
      return db
        .select({ id: products.id, label: products.title, status: products.status })
        .from(products)
        .where(isNull(products.deletedAt))
        .orderBy(asc(products.title));
    case "caseStudies":
      return db
        .select({ id: caseStudies.id, label: caseStudies.title, status: caseStudies.status })
        .from(caseStudies)
        .where(isNull(caseStudies.deletedAt))
        .orderBy(asc(caseStudies.title));
    case "blogPosts":
      return db
        .select({ id: blogPosts.id, label: blogPosts.title, status: blogPosts.status })
        .from(blogPosts)
        .where(isNull(blogPosts.deletedAt))
        .orderBy(asc(blogPosts.title));
    case "categories":
      return db
        .select({
          id: productCategories.id,
          label: productCategories.name,
          status: productCategories.status,
        })
        .from(productCategories)
        .where(isNull(productCategories.deletedAt))
        .orderBy(asc(productCategories.sortOrder), asc(productCategories.name));
  }
}
