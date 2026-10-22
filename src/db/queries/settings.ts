import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { settings } from "@/db/schema";
import { emptyValueOf } from "@/lib/forms/introspect";
import { settingsSchemas, type SettingsKey, type SettingsValue } from "@/lib/validation/settings";

/**
 * Stored value for a key, validated. Falls back to an empty value if the row is missing
 * or no longer matches the schema (e.g. after a field was added), so the form still opens.
 */
export async function getSettingForEdit<K extends SettingsKey>(key: K): Promise<SettingsValue<K>> {
  const row = await db.query.settings.findFirst({ where: eq(settings.key, key) });
  const schema = settingsSchemas[key];
  const empty = emptyValueOf(schema) as Record<string, unknown>;
  const merged = { ...empty, ...((row?.value as Record<string, unknown> | undefined) ?? {}) };
  const parsed = schema.safeParse(merged);
  if (!parsed.success) {
    console.warn(`Setting "${key}" does not match its schema; showing stored values as-is.`);
    return merged as SettingsValue<K>;
  }
  return parsed.data as SettingsValue<K>;
}

/** Upserts a validated value and returns the previous one for the audit diff. */
export async function saveSetting<K extends SettingsKey>(
  key: K,
  value: SettingsValue<K>,
  userId: number,
): Promise<unknown> {
  const previous = await db.query.settings.findFirst({ where: eq(settings.key, key) });
  await db
    .insert(settings)
    .values({ key, value, updatedBy: userId })
    .onDuplicateKeyUpdate({ set: { value, updatedBy: userId, updatedAt: new Date() } });
  return previous?.value ?? null;
}
