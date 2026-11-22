import Image from "next/image";

import { caseStudyCopy } from "@/content/case-studies";

type Img = { url: string; alt: string };

/**
 * Edge-to-edge before / after using the KE motion kit's `ke-compare` (docs/08-motion.md): the
 * kit adds the handle, labels and keyboard-accessible range input, and nudges the divider once
 * when it scrolls into view. The first image is "after", the second "before".
 */
export function BeforeAfter({ before, after }: { before: Img; after: Img }) {
  const c = caseStudyCopy.study.beforeAfter;
  return (
    <section className="cs-ba-sec" aria-label={c.label}>
      <div
        className="ke-compare cs-ba"
        data-ke-in
        data-ke-before={c.before}
        data-ke-after={c.after}
      >
        <Image src={after.url} alt={after.alt} fill sizes="100vw" />
        <Image src={before.url} alt={before.alt} fill sizes="100vw" />
      </div>
    </section>
  );
}
