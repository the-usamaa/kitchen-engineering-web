import Image from "next/image";
import Link from "next/link";

import { Reveal } from "../ui/reveal";
import { ArrowIcon } from "../ui/icons";
import { BtnLabel } from "../ui/site-button";

export type ProductItem = {
  title: string;
  href: string;
  image: string | null;
  hover: string | null;
  price: string;
};

export function FeaturedProducts({
  items,
  label,
  heading,
  viewAll,
  viewAllHref,
  view,
}: {
  items: ProductItem[];
  label: string;
  heading: string;
  viewAll: string;
  viewAllHref: string;
  view: string;
}) {
  if (items.length === 0) return null;
  return (
    <section className="sec sec-silver" aria-labelledby="prod-h">
      <div className="site-wrap">
        <Reveal className="sec-head">
          <div>
            <span className="site-label">{label}</span>
            <h2 className="h2" id="prod-h">
              {heading}
            </h2>
          </div>
          <Link href={viewAllHref} className="site-link">
            {viewAll} <ArrowIcon />
          </Link>
        </Reveal>
        <Reveal className="prods">
          {items.map((p) => (
            <Link key={p.href + p.title} href={p.href} className="prod" data-cursor="">
              <div className="img">
                {p.image && (
                  <Image src={p.image} alt={p.title} fill sizes="(max-width: 1080px) 50vw, 24vw" />
                )}
                {p.hover && (
                  <Image
                    className="alt"
                    src={p.hover}
                    alt=""
                    fill
                    sizes="(max-width: 1080px) 50vw, 24vw"
                  />
                )}
                <span className="view" aria-hidden="true">
                  <span className="btn btn-light">
                    <BtnLabel>{view}</BtnLabel>
                    <ArrowIcon />
                  </span>
                </span>
              </div>
              <h3>{p.title}</h3>
              <div className="price">{p.price}</div>
            </Link>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
