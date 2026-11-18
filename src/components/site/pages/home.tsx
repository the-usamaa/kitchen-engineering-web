import { Hero } from "@/components/site/home/hero";
import { HeroReveal } from "@/components/site/home/hero-reveal";
import { CategoryRail, type RailItem } from "@/components/site/home/category-rail";
import { FeaturedProducts, type ProductItem } from "@/components/site/home/featured-products";
import { ClientStrip } from "@/components/site/home/client-strip";
import { KitchensBand } from "@/components/site/home/kitchens-band";
import { ProjectsIndex, type ProjectItem } from "@/components/site/home/projects-index";
import { StatsBand } from "@/components/site/home/stats-band";
import { Industries } from "@/components/site/home/industries";
import { Reels } from "@/components/site/home/reels";
import { StartHere } from "@/components/site/home/start-here";
import "@/components/site/home/home.css";
import {
  clientLogos,
  homeCopy,
  placeholderCategories,
  placeholderProducts,
  placeholderProjects,
  placeholderReels,
} from "@/content/home";
import { PRODUCTS_BASE, CASE_STUDIES_BASE, BUILD_PATH } from "@/lib/content/paths";
import { formatPriceRange } from "@/lib/content/price";
import { resolveContact } from "@/lib/site/contact";
import { getHomeData } from "@/lib/site/home-data";
import { JsonLd } from "../json-ld";
import type { CodedPage, CodedPageProps } from "./types";

// Coded page: layout and copy live here and in src/content/home.ts; the dashboard edits
// only URL, status and SEO. Sections fall back to the approved placeholder content until the
// catalogue and case studies have published entries with images.
async function HomePage({ jsonLd }: CodedPageProps) {
  const { categories, products, projects, media, settings } = await getHomeData();
  const contact = resolveContact(settings.contact);
  const url = (id: number | null | undefined) => (id ? (media[id]?.url ?? null) : null);

  const liveCats: RailItem[] = categories
    .filter((c) => url(c.imageId))
    .map((c) => ({
      name: c.name,
      href: c.path,
      image: url(c.imageId),
      alt: media[c.imageId!]?.alt ?? "",
    }));
  const cats: RailItem[] =
    liveCats.length >= 3
      ? liveCats
      : placeholderCategories.map((c) => ({ name: c.name, href: c.href, image: c.image, alt: "" }));

  const liveProducts: ProductItem[] = products
    .filter((p) => url(p.imageId))
    .map((p) => ({
      title: p.title,
      href: p.path,
      image: url(p.imageId),
      hover: url(p.hoverImageId),
      price:
        (p.priceDisplay === "range"
          ? formatPriceRange(p.priceMin, p.priceMax, p.currency)
          : null) ?? homeCopy.featured.priceOnRequest,
    }));
  const prods: ProductItem[] =
    liveProducts.length >= 4
      ? liveProducts
      : placeholderProducts.map((p) => ({
          ...p,
          price: p.price ?? homeCopy.featured.priceOnRequest,
        }));

  const liveProjects: ProjectItem[] = projects
    .filter((p) => url(p.featuredImageId))
    .map((p) => ({
      title: p.title,
      href: p.path,
      image: url(p.featuredImageId),
      alt: media[p.featuredImageId!]?.alt ?? "",
      meta: [p.industry, p.location].filter(Boolean).join(" · "),
    }));
  const projs: ProjectItem[] =
    liveProjects.length >= 2 ? liveProjects : placeholderProjects.map((p) => ({ ...p, alt: "" }));

  const c = homeCopy;
  return (
    <main id="main">
      <HeroReveal />
      <Hero
        slides={c.hero.slides.map((slide, i) => ({
          ...slide,
          ctas: [
            { label: c.hero.shop, href: PRODUCTS_BASE, variant: "light" as const },
            { label: c.hero.build, href: BUILD_PATH, variant: "ghost" as const },
          ]
            .filter((_, n) => (i === 0 ? true : i === 1 ? n === 0 : n === 1))
            .map((cta, _n, all) =>
              all.length === 1 ? { ...cta, variant: "light" as const } : cta,
            ),
        }))}
      />

      <ClientStrip label={c.clients.label} items={clientLogos} />
      <CategoryRail
        items={cats}
        label={c.categories.label}
        heading={c.categories.heading}
        allLabel={c.categories.all}
        allMeta={c.categories.allMeta}
        allHref={PRODUCTS_BASE}
      />
      <FeaturedProducts
        items={prods}
        label={c.featured.label}
        heading={c.featured.heading}
        viewAll={c.featured.viewAll}
        viewAllHref={PRODUCTS_BASE}
        view={c.featured.view}
      />
      <Industries
        label={c.industries.label}
        heading={c.industries.heading}
        allLabel={c.industries.all}
        allHref={CASE_STUDIES_BASE}
        items={c.industries.items}
      />
      <KitchensBand
        label={c.kitchens.label}
        heading={c.kitchens.heading}
        body={c.kitchens.body}
        steps={c.kitchens.steps}
        cta={c.kitchens.cta}
        href={BUILD_PATH}
      />
      <StatsBand label={c.stats.label} heading={c.stats.heading} items={c.stats.items} />
      <ProjectsIndex
        items={projs}
        label={c.projects.label}
        heading={c.projects.heading}
        allLabel={c.projects.all}
        allHref={CASE_STUDIES_BASE}
      />
      <Reels
        label={c.reels.label}
        heading={c.reels.heading}
        play={c.reels.play}
        pause={c.reels.pause}
        items={placeholderReels}
      />
      <StartHere
        label={c.start.label}
        heading={c.start.heading}
        body={c.start.body}
        callLabel={c.start.call}
        phoneDisplay={contact.phoneDisplay}
        phoneTel={contact.phoneTel}
        whatsappNumber={contact.whatsappNumber}
      />
      <JsonLd nodes={jsonLd} />
    </main>
  );
}

export const homePage: CodedPage = {
  Page: HomePage,
  summary:
    "Commercial kitchen equipment supplier and builder in Karachi, delivering across Pakistan.",
};
