import { describe, expect, it } from "vitest";
import { directionOf, routing } from "./routing";

describe("routing", () => {
  it("defaults to Persian", () => {
    expect(routing.defaultLocale).toBe("fa");
  });

  it("offers exactly fa, en and de", () => {
    expect([...routing.locales].sort()).toEqual(["de", "en", "fa"]);
  });

  it("always prefixes the locale, so shared links are unambiguous", () => {
    expect(routing.localePrefix).toBe("always");
  });
});

describe("directionOf", () => {
  it("is right-to-left for Persian", () => {
    expect(directionOf("fa")).toBe("rtl");
  });

  it.each(["en", "de"] as const)("is left-to-right for %s", (locale) => {
    expect(directionOf(locale)).toBe("ltr");
  });
});
