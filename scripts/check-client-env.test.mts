import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  clientFiles,
  findLeaks,
  isServerOnly,
  missingDummies,
  notLoaded,
  parseEnv,
} from "./check-client-env.mts";

describe("parseEnv", () => {
  it("reads KEY=value lines and ignores comments and blanks", () => {
    const env = parseEnv(
      "# comment\n\nCRON_SECRET=ci-dummy-cron  # note\nNEXT_PUBLIC_APP_URL=http://x\n",
    );
    expect([...env]).toEqual([
      ["CRON_SECRET", "ci-dummy-cron"],
      ["NEXT_PUBLIC_APP_URL", "http://x"],
    ]);
  });

  it("keeps empty values, as .env.example has", () => {
    expect(parseEnv("DATABASE_URL=   # pooler").get("DATABASE_URL")).toBe("");
  });
});

describe("isServerOnly", () => {
  it("treats NEXT_PUBLIC_ variables as public", () => {
    expect(isServerOnly("NEXT_PUBLIC_SUPABASE_ANON_KEY")).toBe(false);
  });

  it("treats everything else as server-only", () => {
    expect(isServerOnly("SUPABASE_SERVICE_ROLE_KEY")).toBe(true);
  });
});

describe("missingDummies", () => {
  it("lists server-only names from .env.example without a dummy in .env.ci", () => {
    const example = parseEnv(
      "NEXT_PUBLIC_APP_URL=\nCRON_SECRET=\nRESEND_API_KEY=\n",
    );
    const ci = parseEnv("CRON_SECRET=ci-dummy-cron-secret\n");
    expect(missingDummies(example, ci)).toEqual(["RESEND_API_KEY"]);
  });

  it("does not accept a value too short to search for", () => {
    expect(
      missingDummies(parseEnv("CRON_SECRET=\n"), parseEnv("CRON_SECRET=abc\n")),
    ).toEqual(["CRON_SECRET"]);
  });
});

describe("notLoaded", () => {
  const ci = parseEnv(
    "NEXT_PUBLIC_APP_URL=http://localhost:3000\nCRON_SECRET=ci-dummy-cron-secret\n",
  );

  it("is empty when the dummies are in the environment", () => {
    expect(notLoaded(ci, { CRON_SECRET: "ci-dummy-cron-secret" })).toEqual([]);
  });

  it("names server-only variables whose dummy is missing or replaced", () => {
    expect(notLoaded(ci, {})).toEqual(["CRON_SECRET"]);
    expect(notLoaded(ci, { CRON_SECRET: "a-real-looking-value" })).toEqual([
      "CRON_SECRET",
    ]);
  });
});

describe("findLeaks", () => {
  const ci = parseEnv(
    "NEXT_PUBLIC_APP_URL=http://localhost:3000\nCRON_SECRET=ci-dummy-cron-secret\n",
  );

  it("finds a server-only value in a client file", () => {
    const leaks = findLeaks(ci, [
      { path: "chunk.js", text: 'x="ci-dummy-cron-secret"' },
    ]);
    expect(leaks).toEqual([{ name: "CRON_SECRET", path: "chunk.js" }]);
  });

  it("ignores public values, which are meant to be in the bundle", () => {
    const leaks = findLeaks(ci, [
      { path: "chunk.js", text: 'u="http://localhost:3000"' },
    ]);
    expect(leaks).toEqual([]);
  });
});

describe("clientFiles", () => {
  it("takes every static file, and only pages and payloads from server/app", () => {
    const next = mkdtempSync(join(tmpdir(), "hampa-next-"));
    mkdirSync(join(next, "static", "chunks"), { recursive: true });
    mkdirSync(join(next, "server", "app", "fa"), { recursive: true });
    writeFileSync(join(next, "static", "chunks", "a.js"), "");
    writeFileSync(join(next, "server", "app", "fa.html"), "");
    writeFileSync(join(next, "server", "app", "fa", "page.rsc"), "");
    writeFileSync(join(next, "server", "app", "page.js"), "");

    const names = clientFiles(next).map((f) => f.slice(next.length + 1));
    expect(names.sort()).toEqual(
      [
        join("server", "app", "fa", "page.rsc"),
        join("server", "app", "fa.html"),
        join("static", "chunks", "a.js"),
      ].sort(),
    );
  });
});
