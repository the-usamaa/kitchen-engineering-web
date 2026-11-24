/**
 * One-off: sets the saved header links to the approved order (five links; Contact is the Get a quote button). Safe to re-run.
 *
 *   npm run db:header-nav
 */
import { eq } from "drizzle-orm";

import { env } from "@/config/env";
import { closeDb, db } from "../client";
import { settings } from "../schema";
import { isLocalDatabaseUrl } from "../url";

const HEADER = [
  { label: "Catalogue", url: "/products" },
  { label: "Services", url: "/services" },
  { label: "Case Studies", url: "/case-studies" },
  { label: "About", url: "/about" },
  { label: "Blog", url: "/blog" },
];

async function main() {
  if (!isLocalDatabaseUrl(env.DATABASE_URL) && !process.argv.includes("--allow-remote")) {
    throw new Error("Refusing to update a remote database without --allow-remote.");
  }
  const [row] = await db.select().from(settings).where(eq(settings.key, "navigation"));
  if (!row) return console.log("No saved navigation settings; the seed defaults apply.");
  const value = row.value as Record<string, unknown>;
  type Group = { heading: string; items: { label: string; url: string }[] };
  // Footer "Company" group gets a Blog link too (once).
  const footerGroups = ((value.footerGroups as Group[] | undefined) ?? []).map((g) =>
    g.heading === "Company" && !g.items.some((i) => i.url === "/blog")
      ? {
          ...g,
          items: g.items.flatMap((i) =>
            i.url === "/case-studies" ? [i, { label: "Blog", url: "/blog" }] : [i],
          ),
        }
      : g,
  );
  // Footer "Company" group in the approved order; "All services" leaves the Services group.
  for (const g of footerGroups) {
    if (g.heading === "Company") {
      g.items = [
        { label: "About", url: "/about" },
        { label: "Services", url: "/services" },
        { label: "Case Studies", url: "/case-studies" },
        { label: "Blog", url: "/blog" },
        { label: "FAQs", url: "/faqs" },
        { label: "Contact", url: "/contact" },
      ];
    }
    if (g.heading === "Services") g.items = g.items.filter((i) => i.url !== "/services");
  }
  // Footer "Services" group, once, ahead of the catalogue group.
  if (!footerGroups.some((g) => g.heading === "Services")) {
    footerGroups.splice(
      Math.max(
        0,
        footerGroups.findIndex((g) => g.heading === "Catalogue"),
      ),
      0,
      {
        heading: "Services",
        items: [
          { label: "Commercial kitchen setup", url: "/commercial-kitchen-setup" },
          { label: "Design and layouts", url: "/commercial-kitchen-design" },
          { label: "Stainless steel fabrication", url: "/stainless-steel-fabrication" },
          { label: "Hoods and ventilation", url: "/kitchen-exhaust-hood" },
          { label: "Kitchen ducting", url: "/kitchen-ducting" },
          { label: "Maintenance and repair", url: "/commercial-kitchen-maintenance" },
        ],
      },
    );
  }
  const next = { ...value, header: HEADER, footerGroups };
  await db.update(settings).set({ value: next }).where(eq(settings.key, "navigation"));
  console.log("Header links updated.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
