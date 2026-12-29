import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BRAND, BRAND_DARK_BACKGROUND } from "./brand";

const tokens = readFileSync(
  join(process.cwd(), "src/styles/tokens.css"),
  "utf8",
);

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

describe("brand palette", () => {
  it.each(Object.entries(BRAND))(
    "tokens.css defines --brand-%s as in brand.ts",
    (name, hex) => {
      expect(tokens).toContain(`--brand-${name}: ${hex};`);
    },
  );

  it("uses the dark background from tokens.css for the dark theme colour", () => {
    const dark = tokens.slice(tokens.indexOf(".dark {"));
    expect(dark).toContain(`--background: ${BRAND_DARK_BACKGROUND};`);
  });

  it("keeps raw hex colours out of components and pages", () => {
    const offenders = filesUnder(join(process.cwd(), "src"))
      .filter((f) => /\.(tsx?|css)$/.test(f))
      .filter((f) => !/(tokens\.css|brand\.ts|\.test\.tsx?)$/.test(f))
      .filter((f) => /#[0-9a-f]{3,8}\b/i.test(readFileSync(f, "utf8")));
    expect(offenders).toEqual([]);
  });
});
