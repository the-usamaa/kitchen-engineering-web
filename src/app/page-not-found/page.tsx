import { notFound } from "next/navigation";

/**
 * The proxy rewrites URLs with no live content here. notFound() runs while the route is
 * prerendered, so it is served as a static page with a real 404 status, which a page
 * that streams can no longer send.
 */
export default function PageNotFound() {
  notFound();
}
