import Image from "next/image";
import Link from "next/link";

import { blogCopy as copy } from "@/content/blog";
import { BLOG_BASE } from "@/lib/content/paths";
import type { TocItem } from "@/lib/content/headings";
import { splitForCta } from "@/lib/content/split-html";
import { ArrowIcon } from "../ui/icons";
import { KitCard } from "../listing/kit-card";
import { Reveal } from "../ui/reveal";
import { BlogCta } from "./archive-view";
import { BlogCard, type BlogCardData } from "./blog-card";
import { ShareLinks } from "./share-links";
import "../case-studies/case-studies.css";
import "../listing/listing.css";
import "./blog.css";

export type PostViewProps = {
  title: string;
  homeName: string;
  listName: string;
  category: string | null;
  dateLabel: string | null;
  dateTime: string | null;
  minutes: number;
  author: string | null;
  excerpt: string | null;
  cover: { url: string; alt: string } | null;
  /** Sanitized rich text with ids on its headings. */
  html: string;
  toc: TocItem[];
  tags: string[];
  url: string;
  related: BlogCardData[];
  whatsapp: { number: string; message: string };
};

function Title({ text }: { text: string }) {
  const i = text.lastIndexOf(" ");
  if (i < 0) return <b>{text}</b>;
  return (
    <>
      {text.slice(0, i)} <b>{text.slice(i + 1)}</b>
    </>
  );
}

export function PostView(p: PostViewProps) {
  const meta = [
    p.dateLabel,
    copy.archive.minutes(p.minutes),
    p.author ? `${copy.post.by} ${p.author}` : null,
  ].filter(Boolean) as string[];
  return (
    <main id="main" className="cs-page bl-page on-dark">
      <article>
        <header className="bl-head">
          <div className="glow" />
          <div className="dots" />
          <div className="site-wrap">
            <nav className="bl-crumbs cs-up" aria-label="Breadcrumb">
              <Link href="/">{p.homeName}</Link>
              <span aria-hidden="true">/</span>
              <Link href={BLOG_BASE}>{p.listName}</Link>
            </nav>
            {p.category && (
              <span
                className="site-label sq cs-up"
                style={{ "--d": "60ms" } as React.CSSProperties}
              >
                {p.category}
              </span>
            )}
            <h1 className="cs-h1 bl-h1 cs-up" style={{ "--d": "120ms" } as React.CSSProperties}>
              <Title text={p.title} />
            </h1>
            {p.excerpt && (
              <p className="bl-lede cs-up" style={{ "--d": "180ms" } as React.CSSProperties}>
                {p.excerpt}
              </p>
            )}
            <p className="bl-meta cs-up" style={{ "--d": "240ms" } as React.CSSProperties}>
              {p.dateTime ? (
                <>
                  <time dateTime={p.dateTime}>{meta[0]}</time>
                  {meta.slice(1).map((m) => (
                    <span key={m}>{m}</span>
                  ))}
                </>
              ) : (
                meta.map((m) => <span key={m}>{m}</span>)
              )}
            </p>
          </div>
        </header>

        <div className="bl-read">
          <div className="site-wrap">
            {p.cover && (
              <figure className="bl-cover">
                <Image
                  src={p.cover.url}
                  alt={p.cover.alt}
                  fill
                  priority
                  sizes="(max-width: 1200px) 100vw, 1200px"
                />
              </figure>
            )}
            <div className="bl-layout">
              {p.toc.length > 1 && (
                <aside className="bl-toc" aria-label={copy.post.toc}>
                  <span className="site-label sq">{copy.post.toc}</span>
                  <ol>
                    {p.toc.map((t) => (
                      <li key={t.id} className={t.level === 3 ? "sub" : undefined}>
                        <a href={`#${t.id}`}>{t.text}</a>
                      </li>
                    ))}
                  </ol>
                </aside>
              )}
              <div className="bl-main">
                {/* A kitchen-build call to action between the parts of a long article. */}
                {splitForCta(p.html).flatMap((part, i) => [
                  ...(i > 0
                    ? [<KitCard key={`kit-${i}`} whatsappNumber={p.whatsapp.number} />]
                    : []),
                  <div
                    key={`part-${i}`}
                    className="bl-body"
                    dangerouslySetInnerHTML={{ __html: part }}
                  />,
                ])}
                {p.tags.length > 0 && (
                  <ul className="bl-tags" aria-label={copy.post.tags}>
                    {p.tags.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                )}
                <ShareLinks
                  url={p.url}
                  title={p.title}
                  labels={{
                    share: copy.post.share,
                    whatsapp: copy.post.shareWhatsApp,
                    copy: copy.post.copy,
                    copied: copy.post.copied,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {p.related.length > 0 && (
          <section className="bl-rel" aria-labelledby="bl-rel-h">
            <div className="site-wrap">
              <div className="head">
                <h2 className="h2" id="bl-rel-h">
                  {copy.post.related}
                </h2>
                <Link href={BLOG_BASE} className="site-link">
                  {copy.post.allPosts} <ArrowIcon />
                </Link>
              </div>
              <Reveal className="bl-grid">
                {p.related.slice(0, 3).map((c) => (
                  <BlogCard key={c.href} card={c} sizes="(max-width: 640px) 100vw, 33vw" />
                ))}
              </Reveal>
            </div>
          </section>
        )}

        <BlogCta whatsapp={p.whatsapp} />
      </article>
    </main>
  );
}
