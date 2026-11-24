/**
 * Adds sample testimonials and switches the homepage testimonials section on, so the section can
 * be seen before real client quotes arrive. Re-running replaces the samples (rows named "Sample
 * Client") and leaves every real testimonial alone. Replace or delete samples in the dashboard
 * (Content → Testimonials), or hide the whole section in Settings → Testimonials. The three
 * reel clips live in public/home/reels.
 *
 *   npm run db:testimonials
 */
import { eq } from "drizzle-orm";

import { env } from "@/config/env";
import { closeDb, db } from "../client";
import { settings, testimonials } from "../schema";
import { isLocalDatabaseUrl } from "../url";

const NAME = "Sample Client";

// Text quotes run 150 to 230 characters so the cards fill their height evenly.
const SAMPLES: { quote: string; role: string; videoUrl?: string }[] = [
  {
    quote:
      "They drew it, built it and had us cooking in nine weeks. Everything was measured on site before steel was cut, and handover landed on the promised date.",
    role: "Restaurant owner · Karachi",
  },
  {
    quote: "The coffee line fits one barista and keeps pace at the morning rush.",
    role: "Café owner · Karachi",
    videoUrl: "/home/reels/barista.mp4",
  },
  {
    quote: "Our banquet kitchen finally works the way the brigade moves.",
    role: "Executive chef · Lahore",
    videoUrl: "/home/reels/chef.mp4",
  },
  {
    quote:
      "One partner for equipment, steelwork and after-sales service. That alone saved us months of chasing three different suppliers, and nothing fell between them.",
    role: "Cloud kitchen founder · Karachi",
  },
  {
    quote:
      "The exhaust hood was tested before handover and the inspector passed it first time. The ducting is tidy, quiet, and the kitchen stays cool even on a full Friday night.",
    role: "Operations manager · Islamabad",
  },
  {
    quote: "Clear quote, no surprises, and the stainless work is better than we imagined.",
    role: "Hotel F&B head · Karachi",
    videoUrl: "/home/reels/fabricator.mp4",
  },
  {
    quote:
      "When an oven failed on a Friday night, an engineer was at the door within hours. That is why we signed a maintenance contract with them for all three branches.",
    role: "Bakery owner · Karachi",
  },
  {
    quote:
      "They planned our canteen around how people actually queue, and lunch service is now twice as fast. The team trained our staff on every machine before they left.",
    role: "Facilities lead · Corporate campus",
  },
];

async function main() {
  if (!isLocalDatabaseUrl(env.DATABASE_URL) && !process.argv.includes("--allow-remote")) {
    throw new Error("Refusing to write to a remote database without --allow-remote.");
  }
  await db.delete(testimonials).where(eq(testimonials.name, NAME));
  await db.insert(testimonials).values(SAMPLES.map((s, i) => ({ ...s, name: NAME, sortOrder: i })));
  console.log(`Added ${SAMPLES.length} sample testimonials.`);
  const value = { enabled: true, heading: "In their words." };
  await db
    .insert(settings)
    .values({ key: "testimonials", value })
    .onDuplicateKeyUpdate({ set: { value, updatedAt: new Date() } });
  console.log("Testimonials section is on.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(closeDb);
