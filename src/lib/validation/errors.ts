import type { z } from "zod";

/**
 * Zod issues as `{ "a.b.0.c": [message] }`, matching React Hook Form field names, so
 * nested server errors land on the right input (z.flattenError only keeps top level).
 */
export function fieldErrorsFromZod(error: z.ZodError): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join(".") || "_form";
    (out[key] ??= []).push(issue.message);
  }
  return out;
}
