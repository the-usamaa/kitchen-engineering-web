import { Hero } from "@/components/site/home/hero";
import { HeroReveal } from "@/components/site/home/hero-reveal";
import { FeaturedProducts, type ProductItem } from "@/components/site/home/featured-products";
import { ServicesRow } from "@/components/site/home/services-row";
import { ClientStrip } from "@/components/site/home/client-strip";
import { ProcessFilm } from "@/components/site/home/process-film";
import { ProjectsIndex, type ProjectItem } from "@/components/site/home/projects-index";
import { StatsBand } from "@/components/site/home/stats-band";
import { Industries } from "@/components/site/home/industries";
import { Testimonials, type TestimonialItem } from "@/components/site/home/testimonials";
import { StartHere } from "@/components/site/home/start-here";
import "@/components/site/home/home.css";
import { clientLogos, homeCopy, placeholderProducts, placeholderProjects } from "@/content/home";
import { PRODUCTS_BASE, CASE_STUDIES_BASE } from "@/lib/content/paths";
import { formatPriceRange } from "@/lib/content/price";
import { resolveContact } from "@/lib/site/contact";
import { getHomeData } from "@/lib/site/home-data";
import { parseVideoUrl } from "@/lib/content/video";
import { JsonLd } from "../json-ld";
import type { CodedPage, CodedPageProps } from "./types";

// Coded page: layout and copy live here and in src/content/home.ts; the dashboard edits
// only URL, status and SEO. Sections fall back to the approved placeholder content until the
// catalogue and case studies have published entries with images.
async function HomePage({ jsonLd }: CodedPageProps) {
  const { products, projects, testimonials, media, settings } = await getHomeData();
  const contact = resolveContact(settings.contact);
  const url = (id: number | null | undefined) => (id ? (media[id]?.url ?? null) : null);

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

  const quotes: TestimonialItem[] = settings.testimonials.enabled
    ? testimonials.map((t) => ({
        quote: t.quote,
        name: t.name,
        role: t.role,
        image: url(t.imageId),
        video: t.videoUrl ? parseVideoUrl(t.videoUrl) : null,
      }))
    : [];

  const c = homeCopy;
  return (
    <main id="main">
      <HeroReveal />
      <Hero
        slides={c.hero.slides.map((slide) => ({
          ...slide,
          ctas: [{ ...slide.cta, variant: "light" as const }],
        }))}
      />

      <ClientStrip label={c.clients.label} items={clientLogos} />
      <ServicesRow
        label={c.services.label}
        heading={c.services.heading}
        lede={c.services.lede}
        allLabel={c.services.all}
        allHref="/services"
        items={c.services.items}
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
      {/* The "Need the whole kitchen?" band (KitchensBand) is kept in the codebase but hidden for
          now: the process film below tells the same story. */}
      <ProcessFilm src={c.process.src} poster={c.process.poster} />
      <StatsBand label={c.stats.label} heading={c.stats.heading} items={c.stats.items} />
      <ProjectsIndex
        items={projs}
        label={c.projects.label}
        heading={c.projects.heading}
        allLabel={c.projects.all}
        allHref={CASE_STUDIES_BASE}
      />
      <Testimonials
        label={c.reels.label}
        heading={settings.testimonials.heading || c.reels.heading}
        items={quotes}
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
