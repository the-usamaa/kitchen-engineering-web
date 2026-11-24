"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { CACHE_TAGS } from "@/config/cache-tags";
import { recordAudit } from "@/db/queries/audit";
import {
  createTestimonial,
  deleteTestimonial,
  getTestimonial,
  updateTestimonial,
} from "@/db/queries/testimonials";
import { authorizeAction } from "@/lib/auth/guards";
import { failure, success, type ActionResult } from "@/lib/utils/action-result";
import { fieldErrorsFromZod } from "@/lib/validation/errors";
import { testimonialSchema } from "@/lib/validation/testimonials";
import { shallowDiff } from "./diff";

const FIX = "Please fix the highlighted fields.";
const ROLES = ["admin", "editor"] as const;

export async function createTestimonialAction(values: unknown): Promise<ActionResult> {
  const auth = await authorizeAction(ROLES);
  if ("denied" in auth) return auth.denied;
  const parsed = testimonialSchema.safeParse(values);
  if (!parsed.success) return failure(FIX, fieldErrorsFromZod(parsed.error));

  const id = await createTestimonial(parsed.data);
  updateTag(CACHE_TAGS.testimonials);
  await recordAudit({
    userId: auth.user.id,
    action: "create",
    entity: "testimonial",
    entityId: id,
    diff: { name: parsed.data.name },
  });
  redirect("/admin/testimonials?saved=1");
}

export async function updateTestimonialAction(id: number, values: unknown): Promise<ActionResult> {
  const auth = await authorizeAction(ROLES);
  if ("denied" in auth) return auth.denied;
  const row = Number.isInteger(id) ? await getTestimonial(id) : undefined;
  if (!row) return failure("This testimonial no longer exists.");
  const parsed = testimonialSchema.safeParse(values);
  if (!parsed.success) return failure(FIX, fieldErrorsFromZod(parsed.error));

  await updateTestimonial(id, parsed.data);
  updateTag(CACHE_TAGS.testimonials);
  await recordAudit({
    userId: auth.user.id,
    action: "update",
    entity: "testimonial",
    entityId: id,
    diff: shallowDiff(
      {
        quote: row.quote,
        name: row.name,
        role: row.role,
        videoUrl: row.videoUrl ?? "",
        imageId: row.imageId,
        active: row.active,
        sortOrder: row.sortOrder,
      },
      parsed.data,
    ),
  });
  return success();
}

export async function deleteTestimonialAction(id: number): Promise<ActionResult> {
  const auth = await authorizeAction(ROLES);
  if ("denied" in auth) return auth.denied;
  const row = Number.isInteger(id) ? await getTestimonial(id) : undefined;
  if (!row) return failure("This testimonial no longer exists.");

  await deleteTestimonial(id);
  updateTag(CACHE_TAGS.testimonials);
  await recordAudit({
    userId: auth.user.id,
    action: "delete",
    entity: "testimonial",
    entityId: id,
    diff: { name: row.name },
  });
  redirect("/admin/testimonials?deleted=1");
}
