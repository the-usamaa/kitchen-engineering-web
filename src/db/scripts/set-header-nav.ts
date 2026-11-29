/**
 * One-off: sets the saved header links to the approved order (five links; Contact is the Get a quote button). Safe to re-run.
 *
 *   npm run db:header-nav
 */
import { eq } from "drizzle-orm";

import { CODED_PAGE_KEYS } from "@/config/constants";
import { env } from "@/config/env";
import { codedPagePath, isServiceChild } from "@/lib/content/paths";
import { closeDb, db } from "../client";
import { settings } from "../schema";
import { seedCodedPages } from "../seed-data/pages";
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
          { label: "Commercial kitchen setup", url: "/services/commercial-kitchen-setup" },
          { label: "Cold rooms", url: "/services/cold-rooms" },
          { label: "Design and layouts", url: "/services/commercial-kitchen-design" },
          { label: "Stainless steel fabrication", url: "/services/stainless-steel-fabrication" },
          { label: "Hoods and ventilation", url: "/services/kitchen-exhaust-hood" },
          { label: "Kitchen ducting", url: "/services/kitchen-ducting" },
          { label: "Maintenance and repair", url: "/services/commercial-kitchen-maintenance" },
          { label: "POS systems", url: "/services/restaurant-pos-system" },
        ],
      },
    );
  }
  // Service pages moved under /services/: rewrite the saved footer links.
  for (const item of footerGroups.flatMap((g) => g.items)) {
    const key = CODED_PAGE_KEYS.find(
      (k) => isServiceChild(k) && item.url === `/${seedCodedPages[k].slug}`,
    );
    if (key) item.url = codedPagePath(key, seedCodedPages[key].slug);
  }
  // Newer service pages join an existing footer "Services" group.
  for (const g of footerGroups.filter((x) => x.heading === "Services")) {
    for (const item of [
      { label: "Cold rooms", url: "/services/cold-rooms" },
      { label: "POS systems", url: "/services/restaurant-pos-system" },
    ]) {
      if (!g.items.some((i) => i.url === item.url)) g.items.push(item);
    }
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
