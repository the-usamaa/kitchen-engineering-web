import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

import { productPageCopy as copy } from "@/content/product-page";
import type { Availability, CtaMode } from "@/config/constants";
import type { ProductFeature, Specification } from "@/lib/validation/catalogue";
import { FeaturedProducts, type ProductItem } from "../home/featured-products";
import { ArrowIcon, WhatsAppIcon } from "../ui/icons";
import { Reveal } from "../ui/reveal";
import { BtnLabel } from "../ui/site-button";
import { WhatsAppLink } from "../ui/whatsapp-link";
import { BuyBar } from "./buy-bar";
import { DimsFigure } from "./dims-figure";
import { ProductGallery, type GalleryImage } from "./gallery";
import { QuoteDialog } from "./quote-dialog";

/** The most views the product gallery shows. */
const MAX_GALLERY = 6;

type Img = { url: string; alt: string };

const KITCHEN_SETUP_PATH = "/commercial-kitchen-setup";

export type ProductViewProps = {
  id: number;
  title: string;
  sku: string | null;
  category: { name: string; path: string };
  shortDescription: string | null;
  images: GalleryImage[];
  availability: Availability;
  /** Formatted range, or null for "Price on request". */
  price: string | null;
  ctaMode: CtaMode;
  externalUrl: string | null;
  overviewHeading: string | null;
  overviewIntro: string | null;
  features: (ProductFeature & { image: Img | null })[];
  /** Sanitized rich text. */
  descriptionHtml: string | null;
  specifications: Specification[];
  dims: {
    width: number | null;
    depth: number | null;
    height: number | null;
    weight: number | null;
  };
  dimsDrawing: Img | null;
  related: ProductItem[];
  whatsapp: { number: string; message: string };
  turnstileSiteKey: string | null;
};

/** The product detail template: hero, Overview, Specifications, related products. */
export function ProductView(p: ProductViewProps) {
  const tiles = p.features.slice(0, 3);
  // The gallery also carries the overview images, so every photo can be browsed up top.
  // At most MAX_GALLERY views in all: the product's own photos first, then overview images.
  const images: GalleryImage[] = p.images.slice(0, MAX_GALLERY);
  for (const f of tiles) {
    if (images.length >= MAX_GALLERY) break;
    if (f.image && !images.some((i) => i.url === f.image!.url)) {
      images.push({ url: f.image.url, alt: f.image.alt || f.title });
    }
  }
  const main = p.images[0]?.url ?? null;
  const priceLine = p.price ?? copy.price.onRequest;
  const quote = p.ctaMode !== "whatsapp" && p.ctaMode !== "buy_link";
  const whatsapp = p.ctaMode === "enquiry_and_whatsapp" || p.ctaMode === "whatsapp";
  const highlights = p.specifications.filter((s) => s.highlight).slice(0, 3);
  const groups = specGroups(p.specifications, p.dims);
  const hasDims = Boolean(p.dimsDrawing || p.dims.width || p.dims.height || p.dims.depth);
  const hasOverview = Boolean(
    p.overviewHeading || p.overviewIntro || tiles.length || p.descriptionHtml,
  );
  const sections: { href: string; label: string }[] = [];
  if (hasOverview) sections.push({ href: "#overview", label: copy.sections.overview });
  if (groups.length) sections.push({ href: "#specs", label: copy.sections.specs });

  const waButton = (className: string, label?: string) => (
    <WhatsAppLink
      number={p.whatsapp.number}
      message={p.whatsapp.message}
      productId={p.id}
      className={className}
      ariaLabel={label ? undefined : `WhatsApp about the ${p.title}`}
    >
      <WhatsAppIcon />
      {label && <BtnLabel>{label}</BtnLabel>}
    </WhatsAppLink>
  );

  return (
    <main id="main" className="pd">
      <section className="pd-hero on-dark" aria-labelledby="pd-h">
        <div className="site-wrap">
          <ProductGallery
            images={images}
            title={p.title}
            badge={
              <span className="stock" data-state={p.availability}>
                <i aria-hidden="true" />
                {copy.availability[p.availability]}
              </span>
            }
          />

          <div className="info">
            <div className="rise" style={{ "--i": 0 } as CSSProperties}>
              <Link className="back" href={p.category.path}>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="square"
                  aria-hidden="true"
                >
                  <path d="M19 12H5M11 6l-6 6 6 6" />
                </svg>
                {p.category.name}
              </Link>
              <h1 id="pd-h">{p.title}</h1>
            </div>
            {p.shortDescription && (
              <p className="lede rise" style={{ "--i": 1 } as CSSProperties}>
                {p.shortDescription}
              </p>
            )}

            {highlights.length > 0 && (
              <dl
                className="keys rise"
                style={{ "--i": 2, "--n": highlights.length } as CSSProperties}
              >
                {highlights.map((s) => (
                  <div key={s.label}>
                    <dt>{s.label}</dt>
                    <dd>
                      {s.value}
                      {s.unit && <small>{s.unit}</small>}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="price rise" style={{ "--i": 3 } as CSSProperties}>
              <div className="amt">
                {p.price ? <PriceAmount value={p.price} /> : copy.price.onRequest}
              </div>
              <span className="note">
                {p.price ? copy.price.rangeNote : copy.price.requestNote}
              </span>
            </div>

            <div className="ctas rise" id="heroCtas" style={{ "--i": 4 } as CSSProperties}>
              {quote && (
                <button type="button" className="btn btn-primary" data-quote="">
                  <BtnLabel>{copy.ctas.quote}</BtnLabel>
                  <ArrowIcon />
                </button>
              )}
              {p.ctaMode === "buy_link" && p.externalUrl && (
                <a className="btn btn-primary" href={p.externalUrl} target="_blank" rel="noopener">
                  <BtnLabel>{copy.ctas.buy}</BtnLabel>
                  <ArrowIcon />
                </a>
              )}
              {whatsapp &&
                waButton(
                  p.ctaMode === "whatsapp" ? "btn btn-primary" : "btn btn-ghost",
                  copy.ctas.whatsapp,
                )}
            </div>

            <ul className="trust rise" style={{ "--i": 5 } as CSSProperties}>
              {copy.trust.map((t, n) => (
                <li key={t}>
                  {TRUST_ICONS[n]}
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {hasOverview && (
        <section className="sec" id="overview" aria-labelledby="ov-h">
          <div className="site-wrap">
            <Reveal className="ov-head">
              <div>
                <span className="site-label">{copy.sections.overview}</span>
                <h2 className="h2" id="ov-h">
                  {p.overviewHeading || p.title}
                </h2>
              </div>
              {p.overviewIntro && <p>{p.overviewIntro}</p>}
            </Reveal>

            {tiles.length > 0 && (
              <ul className="feats">
                {tiles.map((f, n) => (
                  <li key={f.title + n}>
                    <Reveal className="feat" delay={n * 90}>
                      <div className="ph">
                        {f.image && (
                          <Image
                            src={f.image.url}
                            alt={f.image.alt || f.title}
                            fill
                            sizes="(max-width: 420px) 100vw, (max-width: 760px) 50vw, 32vw"
                          />
                        )}
                      </div>
                      <h3>{f.title}</h3>
                      {f.text && <p>{f.text}</p>}
                    </Reveal>
                  </li>
                ))}
              </ul>
            )}

            <Reveal>
              <div className="more">
                <div className="body">
                  {p.descriptionHtml && (
                    <div className="rt" dangerouslySetInnerHTML={{ __html: p.descriptionHtml }} />
                  )}
                  <div>
                    <h3>{copy.shared.shippingHeading}</h3>
                    <p>
                      {copy.shared.shipping}{" "}
                      <Link href={KITCHEN_SETUP_PATH}>{copy.shared.kitchenLink}</Link>.
                    </p>
                  </div>
                  <div>
                    <h3>{copy.shared.serviceHeading}</h3>
                    <p>{copy.shared.service}</p>
                  </div>
                  <div>
                    <h3>{copy.shared.priceHeading}</h3>
                    <p>{p.price ? copy.shared.priceRange : copy.shared.priceRequest}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {groups.length > 0 && (
        <section className="sec sec-silver" id="specs" aria-labelledby="sp-h">
          <div className="site-wrap">
            <Reveal className="sec-head">
              <div>
                <span className="site-label">{copy.sections.specs}</span>
                <h2 className="h2" id="sp-h">
                  {copy.sections.specsHeading}
                </h2>
              </div>
            </Reveal>
            <div className={hasDims ? "sp-grid" : "sp-grid no-dims"}>
              {hasDims && (
                <Reveal>
                  <DimsFigure
                    width={p.dims.width}
                    depth={p.dims.depth}
                    height={p.dims.height}
                    drawing={p.dimsDrawing}
                    caption={copy.sections.dimsCaption}
                    title={p.title}
                  />
                </Reveal>
              )}
              <div className="sp-groups">
                {groups.map((g, n) => (
                  <Reveal key={g.name} className="sp-group" delay={n * 70}>
                    <h3>{g.name}</h3>
                    <table>
                      <tbody>
                        {g.rows.map((r) => (
                          <tr key={r.label}>
                            <th scope="row">{r.label}</th>
                            <td>{r.unit ? `${r.value} ${r.unit}` : r.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {p.related.length > 0 && (
        <div id="related" className="pd-related">
          <FeaturedProducts
            items={p.related}
            label={copy.sections.related}
            heading={copy.sections.relatedHeading}
            viewAll={copy.sections.relatedAll(p.category.name)}
            viewAllHref={p.category.path}
            view={copy.sections.relatedView}
          />
        </div>
      )}

      <BuyBar watch="#heroCtas" title={p.title} priceLine={priceLine} image={main} links={sections}>
        {whatsapp && p.ctaMode !== "whatsapp" && waButton("btn btn-ghost btn-sm btn-icon")}
        {quote ? (
          <button type="button" className="btn btn-primary btn-sm" data-quote="">
            <BtnLabel>{copy.ctas.quote}</BtnLabel>
          </button>
        ) : p.ctaMode === "buy_link" && p.externalUrl ? (
          <a className="btn btn-primary btn-sm" href={p.externalUrl} target="_blank" rel="noopener">
            <BtnLabel>{copy.ctas.buy}</BtnLabel>
          </a>
        ) : (
          waButton("btn btn-primary btn-sm", copy.ctas.whatsapp)
        )}
      </BuyBar>

      {quote && (
        <QuoteDialog
          productId={p.id}
          title={p.title}
          meta={[p.sku, p.category.name].filter(Boolean).join(" · ")}
          priceLine={p.price ? `${p.price}, machine only` : copy.price.onRequest}
          image={main}
          whatsappNumber={p.whatsapp.number}
          whatsappMessage={p.whatsapp.message}
          turnstileSiteKey={p.turnstileSiteKey}
        />
      )}
    </main>
  );
}

/** "PKR 485,000 – 640,000" → small currency label + figures. */
function PriceAmount({ value }: { value: string }) {
  const [cur, ...rest] = value.split(" ");
  return (
    <>
      <span className="cur">{cur}</span>
      {rest.join(" ")}
    </>
  );
}

/** Spec rows grouped in first-seen order, plus a Size and weight group from the dimension fields. */
function specGroups(rows: Specification[], dims: ProductViewProps["dims"]) {
  const groups = new Map<string, Specification[]>();
  for (const row of rows) {
    const name = row.group?.trim() || "General";
    groups.set(name, [...(groups.get(name) ?? []), row]);
  }
  const size: Specification[] = [];
  const has = (label: string) => rows.some((r) => r.label.toLowerCase() === label.toLowerCase());
  const add = (label: string, value: number | null, unit: string) => {
    if (value && !has(label)) size.push({ label, value: value.toLocaleString("en-PK"), unit });
  };
  add("Width", dims.width, "mm");
  add("Depth", dims.depth, "mm");
  add("Height", dims.height, "mm");
  add("Weight", dims.weight, "kg");
  if (size.length) {
    const name = copy.sections.sizeGroup;
    groups.set(name, [...(groups.get(name) ?? []), ...size]);
  }
  return [...groups].map(([name, list]) => ({ name, rows: list }));
}

const icon = (d: ReactNode) => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="square"
    aria-hidden="true"
  >
    {d}
  </svg>
);
const TRUST_ICONS = [
  icon(
    <>
      <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
      <circle cx="7" cy="18" r="1.6" />
      <circle cx="17" cy="18" r="1.6" />
    </>,
  ),
  icon(
    <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />,
  ),
  icon(<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />),
];
