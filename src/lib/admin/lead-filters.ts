import { ENQUIRY_STATUSES, ENQUIRY_TYPES, LEAD_EVENT_TYPES } from "@/config/constants";
import type { EnquiryFilters, LeadEventFilters } from "@/db/queries/leads";
import { parseDateRange } from "@/lib/utils/date-range";
import { pageParam } from "@/lib/utils/search-params";

type Params = Record<string, string | string[] | undefined> | URLSearchParams;

const read = (params: Params, key: string) => {
  const value = params instanceof URLSearchParams ? params.get(key) : params[key];
  return (Array.isArray(value) ? value[0] : value) ?? undefined;
};
const pick = <T extends string>(allowed: readonly T[], value: string | undefined) =>
  (allowed as readonly string[]).includes(value ?? "") ? (value as T) : undefined;

/** Same filter parsing for the list pages and their CSV exports, so they always match. */
export function enquiryFiltersFrom(params: Params) {
  const raw = {
    q: read(params, "q")?.slice(0, 100) ?? "",
    status: read(params, "status") ?? "",
    type: read(params, "type") ?? "",
    from: read(params, "from") ?? "",
    to: read(params, "to") ?? "",
  };
  const filters: EnquiryFilters = {
    q: raw.q || undefined,
    status: pick(ENQUIRY_STATUSES, raw.status),
    type: pick(ENQUIRY_TYPES, raw.type),
    ...parseDateRange(raw.from, raw.to),
  };
  return { raw, filters, page: pageParam(read(params, "page")) };
}

export function leadEventFiltersFrom(params: Params) {
  const raw = {
    q: read(params, "q")?.slice(0, 100) ?? "",
    type: read(params, "type") ?? "",
    from: read(params, "from") ?? "",
    to: read(params, "to") ?? "",
  };
  const filters: LeadEventFilters = {
    q: raw.q || undefined,
    type: pick(LEAD_EVENT_TYPES, raw.type),
    ...parseDateRange(raw.from, raw.to),
  };
  return { raw, filters, page: pageParam(read(params, "page")) };
}

/** Query string of the active filters (no page), for export links and pagination. */
export function filterQuery(raw: Record<string, string>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(raw)) if (value) search.set(key, value);
  const text = search.toString();
  return text ? `?${text}` : "";
}
