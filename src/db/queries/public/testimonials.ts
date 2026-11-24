import { asc, desc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

import { CACHE_TAGS } from "@/config/cache-tags";
import { db } from "@/db/client";
import { testimonials } from "@/db/schema";

export type PublicTestimonial = {
  id: number;
  quote: string;
  name: string;
  role: string;
  videoUrl: string | null;
  imageId: number | null;
};

/** Active testimonials in dashboard order. */
export async function listPublicTestimonials(): Promise<PublicTestimonial[]> {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.testimonials, CACHE_TAGS.media);

  return db
    .select({
      id: testimonials.id,
      quote: testimonials.quote,
      name: testimonials.name,
      role: testimonials.role,
      videoUrl: testimonials.videoUrl,
      imageId: testimonials.imageId,
    })
    .from(testimonials)
    .where(eq(testimonials.active, true))
    .orderBy(asc(testimonials.sortOrder), desc(testimonials.id))
    .limit(30);
}
