import Link from "next/link";

import { siteFonts } from "@/app/fonts";
import { DEFAULT_WHATSAPP_MESSAGE } from "@/config/site-contact";
import type { MaintenanceState } from "@/db/queries/public/maintenance";
import { buildWhatsAppUrl } from "@/lib/site/whatsapp";
import { KeLogo } from "../motion/ke-logo";
import { KeMotion } from "../motion/ke-motion";
import "../ui/site.css";
import "../motion/ke-motion.css";
import "../motion/site-motion.css";
import "./maintenance.css";

const COPY = {
  maintenance: {
    label: "Scheduled maintenance",
    heading: "We'll be back shortly.",
    message:
      "We're making improvements to the website. Our team is still on the phone and WhatsApp for equipment, quotes and kitchen projects.",
  },
  "coming-soon": {
    label: "Coming soon",
    heading: "A new Kitchen Engineering website is on its way.",
    message:
      "Same people, same workshop, same standards, with a new look. In the meantime, talk to us on WhatsApp or by email.",
  },
} as const;

/** Full-page maintenance / coming-soon screen (Settings → Maintenance mode). */
export function MaintenanceView({
  state,
  contact,
}: {
  state: MaintenanceState;
  contact: { whatsappNumber: string; email: string; phoneTel: string; phoneDisplay: string };
}) {
  const c = COPY[state.mode];
  const heading = state.heading || c.heading;
  const message = state.message || c.message;
  const wa = buildWhatsAppUrl(contact.whatsappNumber, DEFAULT_WHATSAPP_MESSAGE);
  return (
    <div className={`${siteFonts} site mt`}>
      <KeMotion />
      <main id="main" className="mt-main on-dark">
        <canvas className="ke-grid" aria-hidden="true" />
        <div className="mt-in">
          <h1 className="mt-logo">
            <span className="sr-only">Kitchen Engineering</span>
            <KeLogo className="ke-logo--draw" inView height={64} />
          </h1>
          <span className="site-label mt-label">{c.label}</span>
          <h2 className="mt-h ke-words" data-ke-in>
            {heading}
          </h2>
          <p className="mt-p">{message}</p>
          {state.showContact && (
            <div className="mt-cta">
              {wa && (
                <a className="btn btn-primary" href={wa}>
                  <span className="btn-t" data-t="Message us on WhatsApp">
                    <span>Message us on WhatsApp</span>
                  </span>
                  <span className="btn-dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                </a>
              )}
              <a className="btn btn-ghost" href={`mailto:${contact.email}`}>
                <span className="btn-t" data-t={contact.email}>
                  <span>{contact.email}</span>
                </span>
              </a>
            </div>
          )}
          <p className="mt-tel">
            <Link href={`tel:${contact.phoneTel}`}>{contact.phoneDisplay}</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
