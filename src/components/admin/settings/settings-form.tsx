"use client";

import { SchemaForm } from "@/components/admin/schema-form/schema-form";
import { saveSettingsAction } from "@/lib/admin/settings-actions";
import { settingsSchemas, type SettingsKey } from "@/lib/validation/settings";

export function SettingsForm({ section, values }: { section: SettingsKey; values: unknown }) {
  return (
    <SchemaForm
      schema={settingsSchemas[section]}
      defaultValues={values as Record<string, unknown>}
      onSave={(next) => saveSettingsAction(section, next)}
      successMessage="Settings saved."
    />
  );
}
