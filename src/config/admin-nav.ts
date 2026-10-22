import type { UserRole } from "@/config/constants";

export type AdminNavItem = {
  label: string;
  href: string;
  roles: readonly UserRole[];
};

const ALL: readonly UserRole[] = ["admin", "editor"];
const ADMIN: readonly UserRole[] = ["admin"];

/** Sidebar order follows the Phase 4 build order. Editors never see admin-only items. */
export const ADMIN_NAV: { heading: string; items: AdminNavItem[] }[] = [
  { heading: "Overview", items: [{ label: "Dashboard", href: "/admin", roles: ALL }] },
  {
    heading: "Content",
    items: [
      { label: "Pages", href: "/admin/pages", roles: ALL },
      { label: "Case studies", href: "/admin/case-studies", roles: ALL },
      { label: "Products", href: "/admin/products", roles: ALL },
      { label: "Categories", href: "/admin/categories", roles: ALL },
      { label: "Media", href: "/admin/media", roles: ALL },
    ],
  },
  {
    heading: "Leads",
    items: [
      { label: "Enquiries", href: "/admin/enquiries", roles: ALL },
      { label: "WhatsApp & calls", href: "/admin/lead-events", roles: ALL },
    ],
  },
  {
    heading: "Site",
    items: [
      { label: "Settings", href: "/admin/settings", roles: ADMIN },
      { label: "Redirects", href: "/admin/redirects", roles: ADMIN },
      { label: "Users", href: "/admin/users", roles: ADMIN },
    ],
  },
];

export const ADMIN_NAV_ITEMS = ADMIN_NAV.flatMap((group) => group.items);

/** Extra labels for routes that are not sidebar items. */
export const ADMIN_ROUTE_LABELS: Record<string, string> = {
  "/admin/account": "Account",
  ...Object.fromEntries(ADMIN_NAV_ITEMS.map((item) => [item.href, item.label])),
};

export function findNavItem(pathname: string): AdminNavItem | undefined {
  return ADMIN_NAV_ITEMS.filter((item) => item.href !== "/admin").find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
}
