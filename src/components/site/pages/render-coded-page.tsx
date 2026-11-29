import { getHomePage, getPageByKey, type PublicPage } from "@/db/queries/public/pages";
import { contentPageJsonLd } from "@/lib/seo/page-seo";
import { getSiteInfo } from "@/lib/seo/site-info";
import { CODED_PAGES } from ".";

/** A coded page with its breadcrumbs and JSON-LD, for both `/slug` and `/services/slug`. */
export async function renderCodedPage(page: PublicPage) {
  const { Page, parentKey } = CODED_PAGES[page.key];
  const [site, home, parentPage] = await Promise.all([
    getSiteInfo(),
    getHomePage(),
    parentKey ? getPageByKey(parentKey) : null,
  ]);
  const parent = parentPage ? { name: parentPage.title, path: parentPage.path } : null;
  const { crumbs, nodes } = contentPageJsonLd(page, site, home?.title ?? site.name, parent);
  return <Page page={page} breadcrumbs={crumbs} jsonLd={nodes} />;
}
