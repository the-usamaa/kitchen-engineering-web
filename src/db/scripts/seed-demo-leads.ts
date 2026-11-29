/**
 * Adds ~120 days of made-up enquiries and WhatsApp/call/email clicks so the dashboard
 * overview has realistic volume to show. Local databases only; marks every row with
 * ipHash "demo:*" so `--clear` can remove exactly these rows again.
 *
 * Run: npm run db:demo-leads            (add)
 *      npm run db:demo-leads -- --clear (remove)
 */
import { createHash } from "node:crypto";

import { and, eq, isNull, like } from "drizzle-orm";

import { env } from "@/config/env";
import type { EnquiryStatus, EnquiryType, LeadEventType } from "@/config/constants";
import { closeDb, db } from "@/db/client";
import { enquiries, leadEvents, productCategories, products } from "@/db/schema";
import { isLocalDatabaseUrl } from "@/db/url";

const DAYS = 120;
const DAY_MS = 24 * 60 * 60 * 1000;

// Deterministic pseudo-random numbers so repeated runs look the same.
let state = 42;
const random = () => {
  state = (state * 1664525 + 1013904223) % 2 ** 32;
  return state / 2 ** 32;
};
const pick = <T>(items: readonly T[]) => items[Math.floor(random() * items.length)];
const weighted = <T>(items: readonly [T, number][]) => {
  const total = items.reduce((sum, [, w]) => sum + w, 0);
  let roll = random() * total;
  for (const [item, w] of items) if ((roll -= w) <= 0) return item;
  return items[0][0];
};

const NAMES = [
  "Ayesha Khan",
  "Bilal Ahmed",
  "Sara Malik",
  "Usman Tariq",
  "Hira Sheikh",
  "Faisal Qureshi",
  "Zainab Raza",
  "Hamza Iqbal",
  "Mahnoor Ali",
  "Omar Siddiqui",
  "Fatima Noor",
  "Ali Hassan",
];
const COMPANIES = [
  null,
  null,
  "Chai Point",
  "Karachi Grill House",
  "Lahore Bakers",
  "Brew Lab Café",
  "Pearl Continental",
  "Student Biryani",
  "Kolachi",
  "Gloria Jean's franchise",
];
const CITIES = [
  "Karachi",
  "Karachi",
  "Karachi",
  "Lahore",
  "Lahore",
  "Islamabad",
  "Faisalabad",
  "Multan",
];
const MESSAGES = [
  "Please share a quotation and delivery time.",
  "We are opening a new outlet next month and need a full kitchen setup.",
  "Is this available in stock? Need two units.",
  "Can your team visit our site for measurements?",
  "Looking for after-sales service and warranty details.",
];
const SOURCES: [
  { utmSource: string | null; utmMedium: string | null; referrer: string | null },
  number,
][] = [
  [{ utmSource: null, utmMedium: null, referrer: "https://www.google.com/" }, 9],
  [{ utmSource: null, utmMedium: null, referrer: null }, 5],
  [{ utmSource: "facebook", utmMedium: "paid_social", referrer: null }, 4],
  [{ utmSource: "instagram", utmMedium: "social", referrer: null }, 3],
  [{ utmSource: null, utmMedium: null, referrer: "https://www.bing.com/" }, 1],
  [{ utmSource: null, utmMedium: null, referrer: "https://foodpanda.pk/" }, 1],
];
// Leads cluster in Karachi business hours (UTC+5), heavier Mon–Sat.
const HOURS: [number, number][] = [
  [9, 3],
  [10, 6],
  [11, 8],
  [12, 7],
  [13, 4],
  [14, 6],
  [15, 7],
  [16, 6],
  [17, 4],
  [18, 3],
  [19, 3],
  [20, 4],
  [21, 3],
  [22, 2],
  [23, 1],
  [0, 1],
  [8, 1],
];

const demoHash = (i: number) => createHash("sha256").update(`demo:${i}`).digest("hex").slice(0, 59);
const DEMO_PREFIX = "demo:";

async function main() {
  if (!isLocalDatabaseUrl(env.DATABASE_URL)) {
    throw new Error("Refusing to add demo leads to a non-local database.");
  }

  if (process.argv.includes("--clear")) {
    await db.delete(enquiries).where(like(enquiries.ipHash, `${DEMO_PREFIX}%`));
    await db.delete(leadEvents).where(like(leadEvents.ipHash, `${DEMO_PREFIX}%`));
    console.log("Removed demo leads.");
    return;
  }

  const catalogue = await db
    .select({ id: products.id, slug: products.slug, category: productCategories.slug })
    .from(products)
    .innerJoin(productCategories, eq(products.categoryId, productCategories.id))
    .where(and(eq(products.status, "published"), isNull(products.deletedAt)));
  if (catalogue.length === 0) throw new Error("Seed the catalogue first (npm run db:seed).");
  // A few products get most of the attention, as in real catalogues.
  const popular: [(typeof catalogue)[number], number][] = catalogue.map((p, i) => [
    p,
    i < 4 ? 8 - i * 1.5 : 1,
  ]);

  const site = env.NEXT_PUBLIC_SITE_URL;
  const now = Date.now();
  const enquiryRows: (typeof enquiries.$inferInsert)[] = [];
  const eventRows: (typeof leadEvents.$inferInsert)[] = [];
  let n = 0;

  for (let day = DAYS - 1; day >= 0; day--) {
    const date = new Date(now - day * DAY_MS);
    const weekday = (new Date(date.getTime() + 5 * 3600_000).getUTCDay() + 6) % 7;
    // Gentle growth over the period plus a weekly rhythm.
    const growth = 0.6 + (1 - day / DAYS) * 0.9;
    const rhythm = weekday === 6 ? 0.35 : weekday === 5 ? 0.8 : 1;
    const volume = Math.round((2 + random() * 4) * growth * rhythm);

    for (let k = 0; k < volume; k++) {
      const hour = weighted(HOURS);
      const pktMidnight =
        Math.floor((date.getTime() + 5 * 3600_000) / DAY_MS) * DAY_MS - 5 * 3600_000;
      const createdAt = new Date(pktMidnight + hour * 3600_000 + Math.floor(random() * 3600_000));
      if (createdAt.getTime() > now) continue;

      const product = random() < 0.65 ? weighted(popular) : null;
      const sourcePage = product
        ? `${site}/products/${product.category}/${product.slug}`
        : `${site}${pick(["/", "/services/commercial-kitchen-setup", "/contact", "/products", "/faqs", "/case-studies"])}`;
      const source = weighted(SOURCES);
      const attribution = {
        productId: product?.id ?? null,
        sourcePage,
        referrer: source.referrer,
        utmSource: source.utmSource,
        utmMedium: source.utmMedium,
        ipHash: `${DEMO_PREFIX}${demoHash(n++)}`,
        createdAt,
        updatedAt: createdAt,
      };

      const channel = weighted<"enquiry" | LeadEventType>([
        ["enquiry", 4],
        ["whatsapp_click", 5],
        ["phone_click", 2],
        ["email_click", 1],
      ]);
      if (channel !== "enquiry") {
        eventRows.push({ type: channel, ...attribution });
        continue;
      }
      const age = day;
      const status: EnquiryStatus =
        random() < 0.06
          ? "spam"
          : age < 2
            ? weighted<EnquiryStatus>([
                ["new", 6],
                ["read", 2],
                ["replied", 1],
              ])
            : age < 10
              ? weighted<EnquiryStatus>([
                  ["new", 1],
                  ["read", 3],
                  ["replied", 5],
                ])
              : weighted<EnquiryStatus>([
                  ["read", 2],
                  ["replied", 7],
                ]);
      const type: EnquiryType = product
        ? "product"
        : weighted<EnquiryType>([
            ["general", 3],
            ["b2b", 2],
          ]);
      enquiryRows.push({
        type,
        status,
        name: pick(NAMES),
        email: `demo${n}@example.com`,
        phone: "+92 300 0000000",
        company: pick(COMPANIES),
        city: pick(CITIES),
        message: pick(MESSAGES),
        ...attribution,
      });
    }
  }

  for (let i = 0; i < enquiryRows.length; i += 500) {
    await db.insert(enquiries).values(enquiryRows.slice(i, i + 500));
  }
  for (let i = 0; i < eventRows.length; i += 500) {
    await db.insert(leadEvents).values(eventRows.slice(i, i + 500));
  }
  console.log(`Added ${enquiryRows.length} demo enquiries and ${eventRows.length} demo clicks.`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(closeDb);
