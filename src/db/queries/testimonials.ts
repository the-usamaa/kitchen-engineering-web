import { asc, desc, eq } from "drizzle-orm";

import { db } from "@/db/client";
import { testimonials } from "@/db/schema";
import type { TestimonialInput } from "@/lib/validation/testimonials";

export type Testimonial = typeof testimonials.$inferSelect;

/** Empty link means no video. */
const toRow = (input: TestimonialInput) => ({ ...input, videoUrl: input.videoUrl || null });

export async function listTestimonials(): Promise<Testimonial[]> {
  return db.select().from(testimonials).orderBy(asc(testimonials.sortOrder), desc(testimonials.id));
}

export async function getTestimonial(id: number): Promise<Testimonial | undefined> {
  const [row] = await db.select().from(testimonials).where(eq(testimonials.id, id)).limit(1);
  return row;
}

export async function createTestimonial(input: TestimonialInput): Promise<number> {
  const [result] = await db.insert(testimonials).values(toRow(input));
  return result.insertId;
}

export async function updateTestimonial(id: number, input: TestimonialInput) {
  await db.update(testimonials).set(toRow(input)).where(eq(testimonials.id, id));
}

export async function deleteTestimonial(id: number) {
  await db.delete(testimonials).where(eq(testimonials.id, id));
}
