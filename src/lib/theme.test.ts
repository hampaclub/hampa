import { describe, expect, it } from "vitest";
import {
  isThemeMode,
  resolveDark,
  THEME_MODES,
  THEME_STORAGE_KEY,
  themeInitScript,
  type ThemeMode,
} from "./theme";

describe("isThemeMode", () => {
  it.each(THEME_MODES)("accepts %s", (mode) => {
    expect(isThemeMode(mode)).toBe(true);
  });

  it.each(["", "auto", "Dark", null, undefined, 1])("rejects %s", (value) => {
    expect(isThemeMode(value)).toBe(false);
  });
});

describe("resolveDark", () => {
  it.each<[ThemeMode, boolean, boolean]>([
    ["light", false, false],
    ["light", true, false],
    ["dark", false, true],
    ["dark", true, true],
    ["system", false, false],
    ["system", true, true],
  ])("%s with system dark=%s is dark=%s", (mode, systemDark, expected) => {
    expect(resolveDark(mode, systemDark)).toBe(expected);
  });
});

// Runs the inline <head> script against a fake document, the way a browser would.
function runInitScript(options: {
  stored?: string | null;
  systemDark?: boolean;
  storageThrows?: boolean;
}) {
  const classes = new Set<string>();
  const document = {
    documentElement: {
      classList: {
        toggle: (name: string, on: boolean) =>
          on ? classes.add(name) : classes.delete(name),
      },
    },
  };
  const localStorage = {
    getItem: (key: string) => {
      if (options.storageThrows) throw new Error("storage blocked");
      return key === THEME_STORAGE_KEY ? (options.stored ?? null) : null;
    },
  };
  const matchMedia = () => ({ matches: options.systemDark ?? false });
  new Function("document", "localStorage", "matchMedia", themeInitScript)(
    document,
    localStorage,
    matchMedia,
  );
  return classes.has("dark");
}

describe("themeInitScript", () => {
  it("uses the stored dark choice", () => {
    expect(runInitScript({ stored: "dark", systemDark: false })).toBe(true);
  });

  it("uses the stored light choice even when the system is dark", () => {
    expect(runInitScript({ stored: "light", systemDark: true })).toBe(false);
  });

  it("follows the system when nothing is stored", () => {
    expect(runInitScript({ stored: null, systemDark: true })).toBe(true);
    expect(runInitScript({ stored: null, systemDark: false })).toBe(false);
  });

  it("follows the system for the stored value 'system'", () => {
    expect(runInitScript({ stored: "system", systemDark: true })).toBe(true);
  });

  it("does not throw when storage is blocked", () => {
    expect(() =>
      runInitScript({ storageThrows: true, systemDark: true }),
    ).not.toThrow();
  });
});
