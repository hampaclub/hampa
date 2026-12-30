import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { navigation } from "@/test/navigation";
import { renderIntl } from "@/test/render";
import { LocaleSwitcher } from "./locale-switcher";

describe("LocaleSwitcher", () => {
  it.each([
    ["fa", "rtl", "فارسی"],
    ["en", "ltr", "English"],
    ["de", "ltr", "Deutsch"],
  ] as const)("marks %s as the current language", (locale, dir, name) => {
    navigation.pathname = `/${locale}`;
    renderIntl(<LocaleSwitcher />, { locale });

    expect(document.documentElement.dir).toBe(dir);
    const current = screen
      .getAllByRole("link")
      .filter((link) => link.getAttribute("aria-current") === "true");
    expect(current.map((link) => link.textContent)).toEqual([name]);
  });

  it("links to the same page in the other languages", () => {
    navigation.pathname = "/fa/events";
    renderIntl(<LocaleSwitcher />, { locale: "fa" });

    const href = (name: string) =>
      screen.getByRole("link", { name }).getAttribute("href");
    expect(href("English")).toBe("/en/events");
    expect(href("Deutsch")).toBe("/de/events");
  });
});
