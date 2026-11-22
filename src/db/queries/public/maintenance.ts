import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { settings } from "@/db/schema";
import { settingsSchemas } from "@/lib/validation/settings";

export type MaintenanceState = {
  enabled: boolean;
  mode: "maintenance" | "coming-soon";
  heading: string;
  message: string;
  showContact: boolean;
};

const OFF: MaintenanceState = {
  enabled: false,
  mode: "maintenance",
  heading: "",
  message: "",
  showContact: true,
};

// The proxy asks on every page request, so keep the answer for a few seconds. Saving the
// setting in the dashboard clears it at once (resetMaintenanceCache), so a switch applies now.
const TTL_MS = 5000;
let cached: { at: number; value: MaintenanceState } | undefined;

export function resetMaintenanceCache() {
  cached = undefined;
}

export async function getMaintenanceState(): Promise<MaintenanceState> {
  if (cached && Date.now() - cached.at < TTL_MS) return cached.value;
  let value = OFF;
  try {
    const row = await db.query.settings.findFirst({ where: eq(settings.key, "maintenance") });
    const parsed = settingsSchemas.maintenance.safeParse({
      ...OFF,
      ...((row?.value as object) ?? {}),
    });
    if (parsed.success) value = parsed.data;
  } catch (error) {
    // A database blip must not take the site down or lock visitors out: treat as off.
    console.error("Maintenance state lookup failed", error);
  }
  cached = { at: Date.now(), value };
  return value;
}
