import Link from "next/link";
import type { ReactNode } from "react";

import { homeCopy } from "@/content/home";
import type { ResolvedContact } from "@/lib/site/contact";
import { DEFAULT_WHATSAPP_MESSAGE } from "@/config/site-contact";
import { SocialIcon } from "../ui/icons";
import { WhatsAppLink } from "../ui/whatsapp-link";

type Group = { heading: string; items: { label: string; href: string }[] };
type Social = { network: string; url: string };

const PLACEHOLDER_SOCIALS: Social[] = [
  { network: "instagram", url: "https://www.instagram.com/" },
  { network: "facebook", url: "https://www.facebook.com/" },
  { network: "linkedin", url: "https://www.linkedin.com/" },
  { network: "youtube", url: "https://www.youtube.com/" },
];

/** Raised panel on the dark ground: logo and tagline, link lists, contact, legal, socials. */
export function SiteFooter({
  groups,
  contact,
  socials,
  logoSlot,
}: {
  groups: Group[];
  contact: ResolvedContact;
  socials: Social[];
  logoSlot: ReactNode;
}) {
  const lists = (groups.length ? groups : (homeCopy.footer.groups as unknown as Group[])).slice(
    0,
    2,
  );
  const nets = socials.length ? socials : PLACEHOLDER_SOCIALS;
  const [a, b, c] = homeCopy.footer.tagline;
  return (
    <div className="end end-foot on-dark">
      <div>
        <footer className="foot">
          <div className="top">
            <div className="brand">
              {logoSlot}
              <p className="tag">
                {a}
                <em>{b}</em>
                {c.startsWith(",") ? (
                  <>
                    ,<br />
                    {c.slice(1).trim()}
                  </>
                ) : (
                  c
                )}
              </p>
            </div>
            {lists.map((g) => (
              <div key={g.heading}>
                <h2>{g.heading}</h2>
                <ul>
                  {g.items.map((i) => (
                    <li key={i.label + i.href}>
                      <Link href={i.href}>{i.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <h2>Contact</h2>
              <ul>
                <li>
                  <a href={`tel:${contact.phoneTel}`}>{contact.phoneDisplay}</a>
                </li>
                <li>
                  <WhatsAppLink number={contact.whatsappNumber} message={DEFAULT_WHATSAPP_MESSAGE}>
                    WhatsApp
                  </WhatsAppLink>
                </li>
                <li>
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </li>
                <li>{contact.location}</li>
              </ul>
            </div>
          </div>
          <div className="bottom">
            <span>
              © {new Date().getFullYear()} Kitchen Engineering
              <span className="credit">
                {" · "}Rebranded by <a href="mailto:puranastudioo@gmail.com">Purana Studioo</a>
              </span>
            </span>
            <nav aria-label="Legal">
              <Link href="/privacy-policy">Privacy</Link>
              <Link href="/terms">Terms</Link>
            </nav>
            <div className="socials">
              {nets.map((s) => (
                <a
                  key={s.network}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.network[0].toUpperCase() + s.network.slice(1)}
                >
                  <SocialIcon network={s.network} />
                </a>
              ))}
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
