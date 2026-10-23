/**
 * Name of the unique index a write collided with (MySQL/MariaDB ER_DUP_ENTRY, 1062), or
 * null for any other error. Drizzle wraps driver errors, so the cause chain is searched.
 * MySQL 8 names the key "table.index", MariaDB just "index"; both give "index".
 */
export function duplicateKeyIndex(error: unknown): string | null {
  for (let e = error; e && typeof e === "object"; e = (e as { cause?: unknown }).cause) {
    const { errno, sqlMessage } = e as { errno?: unknown; sqlMessage?: unknown };
    if (errno === 1062) {
      const key = /for key '([^']+)'/.exec(String(sqlMessage ?? ""))?.[1] ?? "";
      return key.slice(key.lastIndexOf(".") + 1);
    }
  }
  return null;
}
