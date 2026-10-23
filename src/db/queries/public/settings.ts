import { cacheLife, cacheTag } from "next/cache";

import { CACHE_TAGS } from "@/config/cache-tags";
import { db } from "@/db/client";
import { settings } from "@/db/schema";
import { emptyValueOf } from "@/lib/forms/introspect";
import {
  SETTINGS_KEYS,
  settingsSchemas,
  type SettingsKey,
  type SettingsValue,
} from "@/lib/validation/settings";

export type PublicSettings = { [K in SettingsKey]: SettingsValue<K> };

/**
 * Every settings section, validated. A missing or outdated row falls back to the empty
 * value field by field, so the site renders before the client has filled Settings in.
 */
export async function getPublicSettings(): Promise<PublicSettings> {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.settings);

  const rows = await db.select({ key: settings.key, value: settings.value }).from(settings);
  const stored = new Map(rows.map((row) => [row.key, row.value]));
  const result = {} as Record<SettingsKey, unknown>;
  for (const key of SETTINGS_KEYS) {
    const schema = settingsSchemas[key];
    const merged = {
      ...(emptyValueOf(schema) as Record<string, unknown>),
      ...((stored.get(key) as Record<string, unknown> | undefined) ?? {}),
    };
    const parsed = schema.safeParse(merged);
    result[key] = parsed.success ? parsed.data : merged;
  }
  return result as PublicSettings;
}
