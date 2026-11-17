type HeaderOptions = {
  hideAfter?: number;
  glassAfter?: number;
  minDelta?: number;
  locked?: boolean;
};

/**
 * Site header on scroll: glass once past the top; hides while scrolling down past
 * `hideAfter`, returns on any scroll up. `hidden: null` means "leave it as it is" (a tiny
 * movement). Never hidden near the top or while `locked` (the mobile menu is open).
 */
export function headerState(
  prevY: number,
  y: number,
  { hideAfter = 160, glassAfter = 30, minDelta = 6, locked = false }: HeaderOptions = {},
): { glass: boolean; hidden: boolean | null } {
  const glass = y > glassAfter;
  if (locked || y <= hideAfter) return { glass, hidden: false };
  if (Math.abs(y - prevY) < minDelta) return { glass, hidden: null };
  return { glass, hidden: y > prevY };
}

/** How far through a pinned section the page has scrolled, 0–1 (0 when it cannot scroll). */
export function scrollProgress(
  sectionTop: number,
  sectionHeight: number,
  viewport: number,
): number {
  const range = sectionHeight - viewport;
  if (range <= 0) return 0;
  return Math.min(1, Math.max(0, -sectionTop / range));
}

export function splitWords(text: string): string[] {
  return text
    .split(" ")
    .map((w) => w.trim())
    .filter(Boolean);
}
