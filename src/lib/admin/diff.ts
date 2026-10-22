/** Top-level keys whose values changed, as { key: { from, to } }, for the audit log. */
export function shallowDiff(
  before: unknown,
  after: unknown,
): Record<string, { from: unknown; to: unknown }> {
  const a = (before ?? {}) as Record<string, unknown>;
  const b = (after ?? {}) as Record<string, unknown>;
  const diff: Record<string, { from: unknown; to: unknown }> = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (JSON.stringify(a[key]) !== JSON.stringify(b[key])) diff[key] = { from: a[key], to: b[key] };
  }
  return diff;
}
