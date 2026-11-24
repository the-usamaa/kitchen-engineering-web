import { describe, expect, it } from "vitest";

import { settingsSchemas } from "@/lib/validation/settings";
import { emptyValueOf } from "./introspect";

describe("maintenance settings", () => {
  it("has a valid empty value, so the dashboard form opens before anything is saved", () => {
    const empty = emptyValueOf(settingsSchemas.maintenance) as Record<string, unknown>;
    expect(empty.enabled).toBe(false);
    expect(["maintenance", "coming-soon"]).toContain(empty.mode);
    expect(settingsSchemas.maintenance.safeParse({ ...empty, showContact: true }).success).toBe(
      true,
    );
  });
});
