import { jsonLdGraph, serializeJsonLd } from "@/lib/seo/json-ld";

type Node = Record<string, unknown> | null | undefined;

/** Server-rendered JSON-LD graph (docs/03). */
export function JsonLd({ nodes }: { nodes: Node[] }) {
  return (
    <script
      type="application/ld+json"
      // Escaped by serializeJsonLd: "<" can't close the script tag.
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLdGraph(nodes)) }}
    />
  );
}
