import { describe, expect, it } from "vitest";

import {
  applyOverride,
  breadcrumbNode,
  faqNode,
  organizationNode,
  productNode,
  serializeJsonLd,
  type SiteInfo,
} from "./json-ld";

const site: SiteInfo = { url: "https://kitchenengineering.com.pk", name: "Kitchen Engineering" };

const product = {
  path: "/products/coffee/espresso",
  name: "Espresso One",
  imageUrls: ["/media-local/e.jpg"],
  priceDisplay: "range" as const,
  priceMin: 100_000,
  priceMax: 150_000,
  currency: "PKR",
  availability: "in_stock" as const,
};

describe("JSON-LD builders", () => {
  it("adds an Offer only when a real price is shown", () => {
    expect(productNode(site, product).offers).toMatchObject({
      "@type": "AggregateOffer",
      lowPrice: 100_000,
      highPrice: 150_000,
      priceCurrency: "PKR",
    });
    expect(productNode(site, { ...product, priceMax: 100_000 }).offers).toMatchObject({
      "@type": "Offer",
      price: 100_000,
    });
    expect(productNode(site, { ...product, priceDisplay: "on_request" })).not.toHaveProperty(
      "offers",
    );
    expect(productNode(site, product).image).toEqual([
      "https://kitchenengineering.com.pk/media-local/e.jpg",
    ]);
  });

  it("is a LocalBusiness only when there is an address", () => {
    expect(organizationNode(site)["@type"]).toBe("Organization");
    const local = organizationNode({
      ...site,
      address: { lines: ["Plot 1", ""], city: "Karachi", country: "Pakistan" },
    });
    expect(local).toMatchObject({
      "@type": "LocalBusiness",
      address: { streetAddress: "Plot 1", addressLocality: "Karachi" },
    });
  });

  it("turns FAQ answers into text and skips empty ones", () => {
    const node = faqNode([
      {
        question: "Do you deliver?",
        answer: "<p>Yes, <strong>across</strong> Pakistan &amp; more.</p>",
      },
      { question: "Empty", answer: "<p></p>" },
    ]);
    expect(node).toEqual({
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Do you deliver?",
          acceptedAnswer: { "@type": "Answer", text: "Yes, across Pakistan & more." },
        },
      ],
    });
    expect(faqNode([])).toBeNull();
  });

  it("numbers breadcrumbs with absolute URLs", () => {
    expect(breadcrumbNode(site, [{ name: "Home", path: "/" }]).itemListElement).toEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://kitchenengineering.com.pk/",
      },
    ]);
  });

  it("merges the editor override but keeps the node's @id and drops @context", () => {
    const node = productNode(site, product);
    const merged = applyOverride(node, {
      "@context": "https://evil.example",
      "@id": "x",
      brand: { "@type": "Brand", name: "Rational" },
      name: "Espresso One Pro",
    });
    expect(merged).toMatchObject({ name: "Espresso One Pro", brand: { name: "Rational" } });
    expect(merged["@id"]).toBe(node["@id"]);
    expect(merged).not.toHaveProperty("@context");
    expect(applyOverride(node, null)).toBe(node);
  });

  it("escapes < so stored text can't close the script tag", () => {
    expect(serializeJsonLd({ name: "</script><script>alert(1)</script>" })).not.toContain("<");
  });
});
