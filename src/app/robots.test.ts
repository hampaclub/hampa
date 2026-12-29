import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import robots from "./robots";

describe("robots.txt", () => {
  it("blocks every crawler from every path until launch", () => {
    expect(robots()).toEqual({ rules: { userAgent: "*", disallow: "/" } });
  });
});

describe("next.config redirects", () => {
  it("sends /favicon.ico to the app icon, permanently", async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];
    expect(redirects).toContainEqual({
      source: "/favicon.ico",
      destination: "/icon.svg",
      permanent: true,
    });
  });
});
