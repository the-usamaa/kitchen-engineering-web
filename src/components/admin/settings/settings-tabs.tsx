import Link from "next/link";

import { SETTINGS_KEYS, SETTINGS_SECTIONS, type SettingsKey } from "@/lib/validation/settings";

export function SettingsTabs({ active }: { active: SettingsKey }) {
  return (
    <nav aria-label="Settings sections" className="lg:w-52 lg:shrink-0">
      <ul className="flex gap-1 overflow-x-auto lg:flex-col">
        {SETTINGS_KEYS.map((key) => (
          <li key={key}>
            <Link
              href={`/admin/settings/${key}`}
              aria-current={key === active ? "page" : undefined}
              className={`block rounded-md px-3 py-2 text-sm whitespace-nowrap ${
                key === active
                  ? "bg-surface text-foreground border-border border font-medium"
                  : "text-muted hover:bg-surface-muted hover:text-foreground"
              }`}
            >
              {SETTINGS_SECTIONS[key].label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
