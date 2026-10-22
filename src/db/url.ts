/** Hosts treated as this machine. Reset and seed refuse anything else without an explicit flag. */
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export const isLocalDatabaseUrl = (url: string) => LOCAL_HOSTS.has(new URL(url).hostname);

/** Database name from a mysql:// URL, or "" when the URL names none. */
export const databaseName = (url: string) => decodeURIComponent(new URL(url).pathname.slice(1));
