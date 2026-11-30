/**
 * Public pages render on request and may block (no static shell): each page reads its
 * record before anything streams, so a missing one returns a real 404 status and a
 * wrong category a real 308 (docs/03) instead of a 200 with noindex. The reads are
 * tagged `use cache` entries, so repeat requests are served from memory.
 * Nothing touches the database at build time, so a deploy never depends on reaching it.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { siteFonts } from "@/app/fonts";
import { CookieBanner } from "@/components/site/chrome/analytics";
import { TrackingTags } from "@/components/site/chrome/tracking-tags";
import { FloatingWhatsApp } from "@/components/site/chrome/floating-whatsapp";
import { KeLogo } from "@/components/site/motion/ke-logo";
import { PageLoader } from "@/components/site/motion/page-loader";
import { KeMotion } from "@/components/site/motion/ke-motion";
import { TouchHover } from "@/components/site/motion/touch-hover";
import { SiteCursor } from "@/components/site/ui/site-cursor";
import { SiteFooter } from "@/components/site/chrome/site-footer";
import { SiteHeader } from "@/components/site/chrome/site-header";
import "@/components/site/chrome/chrome.css";
import "@/components/site/ui/site.css";
import "@/components/site/motion/ke-motion.css";
import "@/components/site/motion/site-motion.css";
import { env } from "@/config/env";
import { DEFAULT_WHATSAPP_MESSAGE } from "@/config/site-contact";
import { homeCopy } from "@/content/home";
import { getMaintenanceState } from "@/db/queries/public/maintenance";
import { getPublicSettings } from "@/db/queries/public/settings";
import { getCurrentSession } from "@/lib/auth/session";
import { MaintenanceView } from "@/components/site/maintenance/maintenance-view";
import { verificationMetadata } from "@/lib/seo/verification";
import { resolveContact } from "@/lib/site/contact";

export const instant = false;

/** Search Console and Bing site-verification tags (Settings → Analytics), on every public page. */
export async function generateMetadata(): Promise<Metadata> {
  return verificationMetadata((await getPublicSettings()).analytics);
}

// Runs before first paint: marks JS as available (reveals hide only then).
const EARLY_SCRIPT = `document.documentElement.classList.add('js');`;

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  await connection();
  const settings = await getPublicSettings();
  const contact = resolveContact(settings.contact);
  // Maintenance mode: the proxy already served visitors without a session cookie; this checks
  // the session for real, so a made-up cookie sees the maintenance page too. Admins see the
  // site with a reminder bar.
  const maintenance = await getMaintenanceState();
  const adminSession = maintenance.enabled ? await getCurrentSession() : null;
  if (maintenance.enabled && !adminSession) {
    return (
      <>
        <TrackingTags settings={settings} />
        <MaintenanceView state={maintenance} contact={contact} />
      </>
    );
  }
  const nav = settings.navigation.header.length
    ? settings.navigation.header.map((n) => ({ label: n.label, href: n.url }))
    : [...homeCopy.nav];
  const cta = settings.navigation.headerCta
    ? { label: settings.navigation.headerCta.label, href: settings.navigation.headerCta.url }
    : homeCopy.headerCta;

  return (
    <div className={`${siteFonts} site flex min-h-full flex-1 flex-col`}>
      <script dangerouslySetInnerHTML={{ __html: EARLY_SCRIPT }} />
      {maintenance.enabled && (
        <div className="mt-bar" role="status">
          <span>
            Maintenance mode is ON: visitors see the maintenance page. Only you can see this site.
          </span>
          <Link href="/admin/settings/maintenance">Turn off</Link>
        </div>
      )}
      <PageLoader />
      <SiteCursor />
      <KeMotion />
      <TouchHover />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteHeader
        nav={nav}
        cta={cta}
        logoSlot={<KeLogo className="ke-logo--load" />}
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
        logoSlot={<KeLogo />}
      />
      <TrackingTags settings={settings} />
      <CookieBanner
        enabled={
          !env.NEXT_PUBLIC_NOINDEX &&
          Boolean(settings.analytics.ga4MeasurementId || settings.analytics.clarityProjectId)
        }
        banner={settings.cookieBanner}
      />
      <FloatingWhatsApp
        number={contact.whatsappNumber}
        message={DEFAULT_WHATSAPP_MESSAGE}
        hideWhen="#wa-big"
      />
    </div>
  );
}
