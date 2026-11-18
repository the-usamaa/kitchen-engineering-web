import { LEGAL_UPDATED, type LegalSection } from "@/content/legal";
import { PAGE_IMAGES } from "@/content/pages";
import { getPublicSettings } from "@/db/queries/public/settings";
import { resolveContact } from "@/lib/site/contact";
import { JsonLd } from "../json-ld";
import { Headline, PageHero } from "./blocks";
import type { CodedPageProps } from "./types";

type LegalCopy = {
  title: readonly [string, string, string];
  lede: string;
  sections: LegalSection[];
  contactHeading: string;
  contactLede: string;
};

/** Shared layout for the Privacy and Terms pages: contents list beside numbered sections. */
export async function LegalPage({
  copy,
  breadcrumbs,
  jsonLd,
}: { copy: LegalCopy } & Pick<CodedPageProps, "breadcrumbs" | "jsonLd">) {
  const contact = resolveContact((await getPublicSettings()).contact);
  return (
    <main id="main" className="pg">
      <JsonLd nodes={jsonLd} />
      <PageHero
        short
        image={PAGE_IMAGES.aboutHero}
        alt="Stainless steel kitchen equipment in the Kitchen Engineering workshop"
        breadcrumbs={breadcrumbs}
        title={<Headline parts={copy.title} />}
        lede={copy.lede}
      />
      <section className="sec" style={{ paddingTop: 72 }}>
        <div className="site-wrap">
          <div className="lg-layout">
            <aside className="lg-toc" aria-label="Contents">
              <span className="site-label sq">Contents</span>
              <ol>
                {copy.sections.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`}>{s.heading}</a>
                  </li>
                ))}
                <li>
                  <a href="#contact">{copy.contactHeading}</a>
                </li>
              </ol>
              <p className="lg-updated">Last updated {LEGAL_UPDATED}</p>
            </aside>
            <div className="lg-body">
              {copy.sections.map((s, i) => (
                <section key={s.id} id={s.id} className="lg-sec">
                  <h2>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    {s.heading}
                  </h2>
                  {s.body.map((block, k) =>
                    typeof block === "string" ? (
                      <p key={k}>{block}</p>
                    ) : (
                      <ul key={k}>
                        {block.list.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    ),
                  )}
                </section>
              ))}
              <section id="contact" className="lg-sec lg-contact">
                <h2>
                  <span>{String(copy.sections.length + 1).padStart(2, "0")}</span>
                  {copy.contactHeading}
                </h2>
                <p>{copy.contactLede}</p>
                <ul>
                  <li>
                    Email: <a href={`mailto:${contact.email}`}>{contact.email}</a>
                  </li>
                  <li>
                    Phone: <a href={`tel:${contact.phoneTel}`}>{contact.phoneDisplay}</a>
                  </li>
                  <li>Address: {contact.location}</li>
                </ul>
              </section>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
