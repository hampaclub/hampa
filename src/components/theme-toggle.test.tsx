import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import en from "@/i18n/messages/en.json";
import fa from "@/i18n/messages/fa.json";
import { THEME_STORAGE_KEY } from "@/lib/theme";
import { renderIntl } from "@/test/render";
import { ThemeToggle } from "./theme-toggle";

const isChecked = (name: string) =>
  screen.getByRole("radio", { name }).getAttribute("aria-checked");
const isDark = () => document.documentElement.classList.contains("dark");

describe.each([
  ["fa", fa.theme],
  ["en", en.theme],
] as const)("ThemeToggle in %s", (locale, text) => {
  it("follows the system until the member chooses", () => {
    renderIntl(<ThemeToggle />, { locale });
    expect(screen.getByRole("radiogroup", { name: text.label })).toBeTruthy();
    expect(isChecked(text.system)).toBe("true");
  });

  it("switches to dark and remembers it", async () => {
    renderIntl(<ThemeToggle />, { locale });
    await userEvent.click(screen.getByRole("radio", { name: text.dark }));

    expect(isChecked(text.dark)).toBe("true");
    expect(isDark()).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });

  it("forgets the choice when set back to system", async () => {
    renderIntl(<ThemeToggle />, { locale });
    await userEvent.click(screen.getByRole("radio", { name: text.dark }));
    await userEvent.click(screen.getByRole("radio", { name: text.system }));

    expect(isDark()).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });
});
