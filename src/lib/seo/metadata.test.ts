import { describe, expect, it } from "vitest";

import { buildMetadata, type MetadataInput } from "./metadata";

const site: MetadataInput["site"] = {
  url: "https://kitchenengineering.com.pk",
  name: "Kitchen Engineering",
  titleTemplate: "%s | Kitchen Engineering",
  defaultDescription: "Commercial kitchens across Pakistan.",
  indexable: true,
};

describe("buildMetadata", () => {
  it("uses the title template, fallbacks and an absolute canonical", () => {
    const meta = buildMetadata({
      title: "Deck ovens",
      seo: {},
      path: "/products/deck-ovens",
      descriptionFallbacks: [null, "Stone-deck ovens for bakeries."],
      image: { url: "/media-local/a.jpg", width: 1200, height: 630, alt: "Oven" },
      site,
    });
    expect(meta.title).toEqual({ absolute: "Deck ovens | Kitchen Engineering" });
    expect(meta.description).toBe("Stone-deck ovens for bakeries.");
    expect(meta.alternates?.canonical).toBe(
      "https://kitchenengineering.com.pk/products/deck-ovens",
    );
    expect(meta.openGraph).toMatchObject({
      title: "Deck ovens | Kitchen Engineering",
      images: [{ url: "https://kitchenengineering.com.pk/media-local/a.jpg", width: 1200 }],
    });
    expect(meta.robots).toEqual({ index: true, follow: true });
  });

  it("honours overrides and never indexes when the site switch is off", () => {
    const meta = buildMetadata({
      title: "About",
      seo: {
        seoTitle: "About Kitchen Engineering",
        seoDescription: "Who we are.",
        canonicalUrl: "https://example.com/about",
        ogTitle: "Meet us",
        robotsIndex: true,
        robotsFollow: false,
      },
      path: "/about",
      image: null,
      site: { ...site, indexable: false },
    });
    expect(meta.title).toEqual({ absolute: "About Kitchen Engineering" });
    expect(meta.alternates?.canonical).toBe("https://example.com/about");
    expect(meta.openGraph).toMatchObject({ title: "Meet us", description: "Who we are." });
    expect(meta.robots).toEqual({ index: false, follow: false });
    expect(meta.twitter).toMatchObject({ card: "summary" });
  });

  it("falls back to the site description", () => {
    const meta = buildMetadata({ title: "Terms", seo: {}, path: "/terms", image: null, site });
    expect(meta.description).toBe("Commercial kitchens across Pakistan.");
  });
});
