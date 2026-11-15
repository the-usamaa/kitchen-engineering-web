/**
 * Public pages render on request and may block (no static shell): each page reads its
 * record before anything streams, so a missing one returns a real 404 status and a
 * wrong category a real 308 (docs/03) instead of a 200 with noindex. The reads are
 * tagged `use cache` entries, so repeat requests are served from memory.
 * Nothing touches the database at build time, so a deploy never depends on reaching it.
 */
import { siteFonts } from "@/app/fonts";
import "@/components/site/ui/site.css";

export const instant = false;

/** Lets CSS hide scroll-reveal content only when JavaScript runs (it reveals it again). */
const markJs = "document.documentElement.classList.add('js')";

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <div className={`${siteFonts} site flex min-h-full flex-1 flex-col`}>
      <script dangerouslySetInnerHTML={{ __html: markJs }} />
      {children}
    </div>
  );
}
