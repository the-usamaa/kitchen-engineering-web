import { afterEach, describe, expect, it, vi } from "vitest";

import { isLocalDatabaseUrl, isTestDatabaseName } from "./url";

afterEach(() => vi.unstubAllEnvs());

describe("isLocalDatabaseUrl (guards db:reset and db:seed)", () => {
  it("accepts a development database on this machine", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(isLocalDatabaseUrl("mysql://ke:pw@127.0.0.1:3306/kitchen_engineering")).toBe(true);
    expect(isLocalDatabaseUrl("mysql://ke:pw@localhost/kitchen_engineering")).toBe(true);
  });

  it("refuses remote hosts, Hostinger-named databases and production processes", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(isLocalDatabaseUrl("mysql://u:pw@srv1980.hstgr.io:3306/u217069425_ke")).toBe(false);
    // On the Hostinger server the production database is on 127.0.0.1 too.
    expect(isLocalDatabaseUrl("mysql://u:pw@127.0.0.1:3306/u217069425_ke")).toBe(false);
    vi.stubEnv("NODE_ENV", "production");
    expect(isLocalDatabaseUrl("mysql://ke:pw@127.0.0.1:3306/kitchen_engineering")).toBe(false);
  });
});

describe("isTestDatabaseName (guards the test helper, which drops every table)", () => {
  it.each(["ke_test", "ke_test_ab12cd", "u217069425_ke_test"])("accepts %s", (name) => {
    expect(isTestDatabaseName(name)).toBe(true);
  });

  it.each(["kitchen_engineering", "u217069425_ke", "u217069425_ke_prod", "notke_test"])(
    "refuses %s",
    (name) => {
      expect(isTestDatabaseName(name)).toBe(false);
    },
  );
});
