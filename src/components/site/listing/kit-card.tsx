import { listingCopy } from "@/content/listing";
import { BUILD_PATH } from "@/lib/content/paths";
import { ArrowIcon, WhatsAppIcon } from "../ui/icons";
import { BtnLabel, SiteButton } from "../ui/site-button";
import { WhatsAppLink } from "../ui/whatsapp-link";

/** In-grid kitchen-build card: a drawn floor plan instead of the photo used by the home band. */
export function KitCard({ whatsappNumber }: { whatsappNumber: string }) {
  const copy = listingCopy.kit;
  return (
    <aside className="kit" aria-labelledby="kit-h">
      <div>
        <span className="site-label">{copy.label}</span>
        <h2 id="kit-h">{copy.heading}</h2>
        <ul>
          {copy.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <div className="acts">
          <SiteButton href={BUILD_PATH} variant="primary" icon={<ArrowIcon />}>
            {copy.cta}
          </SiteButton>
          <WhatsAppLink number={whatsappNumber} message={copy.message} className="btn btn-ghost">
            <WhatsAppIcon />
            <BtnLabel>{copy.whatsapp}</BtnLabel>
          </WhatsAppLink>
        </div>
      </div>
      <div className="plan-wrap">
        <svg className="plan" viewBox="0 0 480 300" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M20 20h440v260H20z" />
            <path d="M20 120h90M190 20v60M300 280v-70" />
          </g>
          <g strokeWidth="1.2">
            <rect className="eq hot" x="30" y="30" width="150" height="40" />
            <rect className="eq" x="200" y="30" width="120" height="40" />
            <rect className="eq" x="340" y="30" width="110" height="80" />
            <rect className="eq" x="30" y="140" width="40" height="130" />
            <rect className="eq" x="150" y="140" width="160" height="50" />
            <rect className="eq" x="330" y="220" width="120" height="50" />
            <rect className="eq hot" x="150" y="230" width="60" height="40" />
          </g>
          <path className="flow" d="M395 120v60H230v-20M180 165H80M230 190v40" />
          <g className="t">
            <text x="40" y="54">
              HOT LINE
            </text>
            <text x="210" y="54">
              PREP
            </text>
            <text x="350" y="74">
              COLD ROOM
            </text>
            <text x="36" y="206" transform="rotate(-90 50 206)">
              STORAGE
            </text>
            <text x="160" y="170">
              PASS · SERVICE
            </text>
            <text x="340" y="250">
              WASH
            </text>
            <text x="158" y="254">
              FRYERS
            </text>
          </g>
          <g fill="var(--crimson)">
            <rect x="16" y="16" width="8" height="8" />
            <rect x="456" y="276" width="8" height="8" />
          </g>
        </svg>
      </div>
    </aside>
  );
}
