import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";
import { flatten, icuArguments } from "../../scripts/check-i18n.mts";
import de from "./messages/de.json";
import en from "./messages/en.json";
import fa from "./messages/fa.json";

// check:i18n proves every locale has the same keys and ICU arguments. This proves each
// message actually formats: valid ICU syntax, and no key falls back to its own name.
const catalogues = { fa, en, de } as const;

// One sample value per argument type that ICU messages here can take.
const SAMPLE = 3;

describe.each(Object.entries(catalogues))("%s messages", (locale, messages) => {
  const t = createTranslator({
    locale,
    messages,
    timeZone: "Europe/Berlin",
    onError(error) {
      throw error;
    },
  });
  const entries = [...flatten(messages)].filter(
    (entry): entry is [string, string] => typeof entry[1] === "string",
  );

  it.each(entries)("formats %s", (key, message) => {
    const values = Object.fromEntries(
      [...icuArguments(message)].map((name) => [name, SAMPLE]),
    );
    // Keys are only known at runtime here, so next-intl's typed key union can't apply.
    const text = (t as (key: string, values: object) => string)(key, values);

    expect(text.trim()).not.toBe("");
    expect(text).not.toBe(key);
    expect(text).not.toMatch(/\{\s*\w+/);
  });
});
