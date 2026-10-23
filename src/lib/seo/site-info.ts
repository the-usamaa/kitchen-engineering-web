import "server-only";

import { getPublicMedia } from "@/db/queries/public/media";
import { getPublicSettings } from "@/db/queries/public/settings";
import { siteContext } from "./page-metadata";
import { organizationNode, websiteNode, type SiteInfo } from "./json-ld";

/** Organization details for structured data, from Settings. */
export async function getSiteInfo(): Promise<SiteInfo> {
  const settings = await getPublicSettings();
  const logoId = settings.general.logoLightId;
  const logo = logoId ? (await getPublicMedia([logoId]))[logoId] : undefined;
  const site = siteContext(settings);
  return {
    url: site.url,
    name: site.name,
    description: settings.general.tagline || undefined,
    logoUrl: logo?.url ?? null,
    email: settings.contact.email || undefined,
    phone: settings.contact.phone || undefined,
    address: {
      lines: settings.contact.addressLines,
      city: settings.contact.city,
      country: settings.contact.country,
    },
    sameAs: settings.social.links.map((link) => link.url),
  };
}

/** Organization + WebSite: the nodes every page's graph starts with. */
export function siteNodes(site: SiteInfo) {
  return [organizationNode(site), websiteNode(site)];
}
