/**
 * Public pages render on request and may block (no static shell): each page reads its
 * record before anything streams, so a missing one returns a real 404 status and a
 * wrong category a real 308 (docs/03) instead of a 200 with noindex. The reads are
 * tagged `use cache` entries, so repeat requests are served from memory.
 * Nothing touches the database at build time, so a deploy never depends on reaching it.
 */
import { connection } from "next/server";

import { siteFonts } from "@/app/fonts";
import { FloatingWhatsApp } from "@/components/site/chrome/floating-whatsapp";
import { SiteCursor } from "@/components/site/ui/site-cursor";
import { Preloader } from "@/components/site/ui/preloader";
import { PRELOADER_EARLY_SCRIPT } from "@/components/site/ui/preloader-script";
import { SiteFooter } from "@/components/site/chrome/site-footer";
import { SiteHeader, type Logo } from "@/components/site/chrome/site-header";
import "@/components/site/chrome/chrome.css";
import "@/components/site/ui/site.css";
import { DEFAULT_WHATSAPP_MESSAGE, FALLBACK_LOGO } from "@/config/site-contact";
import { homeCopy } from "@/content/home";
import { getPublicMedia } from "@/db/queries/public/media";
import { getPublicSettings } from "@/db/queries/public/settings";
import { resolveContact } from "@/lib/site/contact";

export const instant = false;

// Runs before first paint: marks JS as available (reveals hide only then).
const EARLY_SCRIPT = `document.documentElement.classList.add('js');${PRELOADER_EARLY_SCRIPT}`;

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  await connection();
  const settings = await getPublicSettings();
  const logoId = settings.general.logoDarkId;
  const media = await getPublicMedia([logoId]);
  const m = logoId ? media[logoId] : undefined;
  const logo: Logo = m
    ? {
        src: m.url,
        width: m.width ?? FALLBACK_LOGO.width,
        height: m.height ?? FALLBACK_LOGO.height,
      }
    : FALLBACK_LOGO;
  const contact = resolveContact(settings.contact);
  const nav = settings.navigation.header.length
    ? settings.navigation.header.map((n) => ({ label: n.label, href: n.url }))
    : [...homeCopy.nav];
  const cta = settings.navigation.headerCta
    ? { label: settings.navigation.headerCta.label, href: settings.navigation.headerCta.url }
    : homeCopy.headerCta;

  return (
    <div className={`${siteFonts} site flex min-h-full flex-1 flex-col`}>
      <script dangerouslySetInnerHTML={{ __html: EARLY_SCRIPT }} />
      <Preloader />
      <SiteCursor />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteHeader
        nav={nav}
        cta={cta}
        logo={logo}
        whatsappNumber={contact.whatsappNumber}
        whatsappMessage={DEFAULT_WHATSAPP_MESSAGE}
        phoneTel={contact.phoneTel}
      />
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter
        groups={settings.navigation.footerGroups.map((g) => ({
          heading: g.heading,
          items: g.items.map((i) => ({ label: i.label, href: i.url })),
        }))}
        contact={contact}
        socials={settings.social.links}
        logo={logo}
      />
      <FloatingWhatsApp
        number={contact.whatsappNumber}
        message={DEFAULT_WHATSAPP_MESSAGE}
        hideWhen="#wa-big"
      />
    </div>
  );
}
