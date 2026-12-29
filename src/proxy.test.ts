import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import proxy, { config } from "./proxy";

// The matcher is a path-to-regexp pattern made only of a regex group, so it reads the
// same as an anchored RegExp.
const matcher = new RegExp(`^${config.matcher}$`);

function request(path: string, headers: Record<string, string> = {}) {
  return new NextRequest(new URL(path, "https://hampaclub.com"), { headers });
}

function redirectPath(response: Response) {
  const location = response.headers.get("location");
  return location ? new URL(location).pathname : null;
}

describe("proxy matcher", () => {
  it.each(["/", "/fa", "/en/events", "/de/u/test-member"])(
    "runs for the page %s",
    (path) => {
      expect(matcher.test(path)).toBe(true);
    },
  );

  it.each([
    "/api/health",
    "/trpc/event.byId",
    "/_next/static/chunk.js",
    "/_vercel/insights/script.js",
    "/favicon.ico",
    "/icon.svg",
    "/robots.txt",
  ])("skips %s", (path) => {
    expect(matcher.test(path)).toBe(false);
  });
});

describe("proxy locale redirects", () => {
  it("sends / to Persian by default", async () => {
    const response = await proxy(request("/"));
    expect(redirectPath(response)).toBe("/fa");
  });

  it("follows the browser language when there is no cookie", async () => {
    const response = await proxy(
      request("/", { "accept-language": "en-GB,en;q=0.9" }),
    );
    expect(redirectPath(response)).toBe("/en");
  });

  it("prefers the language cookie over the browser language", async () => {
    const response = await proxy(
      request("/", { "accept-language": "en", cookie: "NEXT_LOCALE=de" }),
    );
    expect(redirectPath(response)).toBe("/de");
  });

  it("falls back to Persian for a language Hampa doesn't offer", async () => {
    const response = await proxy(request("/", { "accept-language": "fr" }));
    expect(redirectPath(response)).toBe("/fa");
  });

  it("does not redirect a path that already has a locale", async () => {
    const response = await proxy(request("/en"));
    expect(redirectPath(response)).toBeNull();
  });
});
