/** Hosts treated as this machine. Reset and seed refuse anything else without an explicit flag. */
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** Hostinger names every database u<account id>_<name>; on the server it is also on localhost. */
const HOSTINGER_DATABASE = /^u\d+_/;

/**
 * A development database on this machine: a local host, not a Hostinger-named database and
 * not a production process. The host alone isn't enough, since the app on Hostinger also
 * reaches its production database on 127.0.0.1.
 */
export const isLocalDatabaseUrl = (url: string) =>
  LOCAL_HOSTS.has(new URL(url).hostname) &&
  !HOSTINGER_DATABASE.test(databaseName(url)) &&
  process.env.NODE_ENV !== "production";

/** Database name from a mysql:// URL, or "" when the URL names none. */
export const databaseName = (url: string) => decodeURIComponent(new URL(url).pathname.slice(1));

/** Names the test helper may wipe: ke_test, ke_test_<suffix> or <prefix>_ke_test (hPanel). */
export const isTestDatabaseName = (name: string) => /(^|_)ke_test(_\w+)?$/.test(name);
