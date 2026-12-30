// The only door to a database in tests. Previews share the production database, so a test
// that wipes tables must be unable to reach anything but the local test database.
export type TestDatabase = {
  host: "localhost";
  port: number;
  database: "hampa_test";
  username: string;
  password: string;
};

const HINT =
  "Start it with `pnpm test:db`, then set TEST_DATABASE_URL to the address it prints.";

// Returns separate fields, never the URL: the driver also reads PGHOST-style variables and
// query parameters, and explicit fields win over both. Errors never repeat the URL, because
// it may hold a password.
export function testDatabase(url: string | undefined): TestDatabase {
  if (!url) throw new Error(`TEST_DATABASE_URL is not set. ${HINT}`);

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error("TEST_DATABASE_URL is not a valid address.");
  }

  if (!["postgres:", "postgresql:"].includes(parsed.protocol)) {
    throw new Error("TEST_DATABASE_URL must start with postgres://.");
  }
  if (parsed.hostname !== "localhost") {
    throw new Error("Refused: tests only run against localhost.");
  }
  if (parsed.pathname !== "/hampa_test") {
    throw new Error("Refused: the test database must be named hampa_test.");
  }
  if (parsed.search) {
    throw new Error("Refused: TEST_DATABASE_URL can't have parameters.");
  }

  return {
    host: "localhost",
    port: Number(parsed.port || 5432),
    database: "hampa_test",
    username: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
  };
}
