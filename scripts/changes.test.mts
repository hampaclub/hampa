import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { isDocsOnly, isDocsPath, isVersionOnlyChange } from "./changes.mjs";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "changes.mjs");
const pkg = (version: string, extra: Record<string, unknown> = {}) =>
  JSON.stringify(
    { name: "hampa", version, scripts: { dev: "next dev" }, ...extra },
    null,
    2,
  );

describe("isDocsPath", () => {
  it("accepts docs/ and Markdown files", () => {
    for (const path of [
      "docs/engineering/10-build-plan.md",
      "docs/.obsidian/app.json",
      "README.md",
      "CHANGELOG.md",
      ".opencode/skills/self-review/SKILL.md",
      "docs/changes/۱۴۰۵-یادداشت.md",
    ]) {
      expect(isDocsPath(path), path).toBe(true);
    }
  });

  it("treats everything else as code, including Markdown the app ships", () => {
    for (const path of [
      "package.json",
      "pnpm-lock.yaml",
      "vercel.json",
      ".github/workflows/ci.yml",
      "scripts/changes.mjs",
      "src/app/page.tsx",
      "src/content/rules.md",
      "public/notes.md",
      "docs.ts",
    ]) {
      expect(isDocsPath(path), path).toBe(false);
    }
  });
});

describe("isVersionOnlyChange", () => {
  it("is true when only the version differs", () => {
    expect(isVersionOnlyChange(pkg("0.2.7"), pkg("0.2.8"))).toBe(true);
  });

  it("is false for any other change, a missing side or invalid JSON", () => {
    expect(
      isVersionOnlyChange(pkg("0.2.7"), pkg("0.2.8", { private: true })),
    ).toBe(false);
    expect(isVersionOnlyChange(null, pkg("0.2.8"))).toBe(false);
    expect(isVersionOnlyChange(pkg("0.2.7"), null)).toBe(false);
    expect(isVersionOnlyChange(pkg("0.2.7"), "{ not json")).toBe(false);
    expect(isVersionOnlyChange("null", "null")).toBe(false);
  });
});

describe("isDocsOnly", () => {
  const bump = () => ({ before: pkg("0.2.7"), after: pkg("0.2.8") });

  it("accepts docs plus a version bump", () => {
    expect(
      isDocsOnly(["docs/a.md", "CHANGELOG.md", "package.json"], bump),
    ).toBe(true);
  });

  it("rejects a code file, a real package.json change or an empty change", () => {
    expect(isDocsOnly(["docs/a.md", "src/x.ts"], bump)).toBe(false);
    expect(
      isDocsOnly(["package.json"], () => ({
        before: pkg("0.2.7"),
        after: pkg("0.2.8", { dependencies: { zod: "^4" } }),
      })),
    ).toBe(false);
    expect(isDocsOnly([], bump)).toBe(false);
  });
});

// End to end against real throwaway repositories: main has one code commit, then a branch.
function repo() {
  const dir = mkdtempSync(join(tmpdir(), "hampa-changes-"));
  const run = (...args: string[]) =>
    execFileSync(
      "git",
      [
        "-c",
        "user.name=test-bot",
        "-c",
        "user.email=test-bot@example.invalid",
        ...args,
      ],
      {
        cwd: dir,
        encoding: "utf8",
      },
    ).trim();
  const write = (path: string, text: string) => {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  };
  const commit = (message: string) => {
    run("add", "-A");
    run("commit", "-q", "-m", message);
    return run("rev-parse", "HEAD");
  };
  run("init", "-q", "-b", "main");
  write("package.json", pkg("0.2.7"));
  write("src/app.ts", "export const a = 1;\n");
  write("docs/README.md", "# Docs\n");
  const root = commit("initial");
  const cli = (args: string[], env: Record<string, string> = {}) => {
    const out = join(dir, ".git", "gh-output");
    writeFileSync(out, "");
    const result = spawnSync("node", [SCRIPT, ...args], {
      cwd: dir,
      encoding: "utf8",
      // The real environment minus anything that would steer the script.
      env: {
        ...process.env,
        VERCEL_ENV: "",
        VERCEL_GIT_PREVIOUS_SHA: "",
        GITHUB_OUTPUT: out,
        ...env,
      },
    });
    return {
      status: result.status,
      stdout: result.stdout,
      output: readFileSync(out, "utf8"),
    };
  };
  return { dir, run, write, commit, root, cli };
}

describe("changes.mjs --ci", () => {
  it("writes code=false for docs plus a version bump, code=true otherwise", () => {
    const r = repo();
    r.write("docs/README.md", "# Docs\n\nMore.\n");
    r.write("package.json", pkg("0.2.8"));
    r.commit("docs");
    expect(r.cli(["--ci"])).toMatchObject({
      status: 0,
      output: "code=false\n",
    });

    r.write("src/app.ts", "export const a = 2;\n");
    r.commit("code");
    expect(r.cli(["--ci"])).toMatchObject({ status: 0, output: "code=true\n" });
  });

  it("counts a file moved from src/ into docs/ as code", () => {
    const r = repo();
    r.run("mv", "src/app.ts", "docs/app.md");
    r.commit("move");
    expect(r.cli(["--ci"]).output).toBe("code=true\n");
  });

  it("runs everything when git can't classify (no parent commit)", () => {
    const r = repo();
    expect(r.cli(["--ci"])).toMatchObject({ status: 0, output: "code=true\n" });
  });
});

describe("changes.mjs --vercel", () => {
  it("skips production for a docs-only commit and builds for code", () => {
    const r = repo();
    r.write("docs/README.md", "# Docs\n\nMore.\n");
    r.write("package.json", pkg("0.2.8"));
    r.commit("docs");
    expect(r.cli(["--vercel"], { VERCEL_ENV: "production" }).status).toBe(0);

    r.write("src/app.ts", "export const a = 2;\n");
    r.commit("code");
    expect(r.cli(["--vercel"], { VERCEL_ENV: "production" }).status).toBe(1);
  });

  it("compares with the last successful deployment, not just the last commit", () => {
    const r = repo();
    r.write("src/app.ts", "export const a = 2;\n");
    r.commit("code");
    r.write("docs/README.md", "# Docs\n\nMore.\n");
    r.commit("docs");
    const env = { VERCEL_ENV: "production", VERCEL_GIT_PREVIOUS_SHA: r.root };
    expect(r.cli(["--vercel"], env).status).toBe(1);
  });

  it("builds a code PR's preview although its last commit is only the version bump", () => {
    const r = repo();
    r.run("checkout", "-q", "-b", "feat/x");
    r.write("src/app.ts", "export const a = 2;\n");
    r.commit("feat");
    r.write("package.json", pkg("0.3.0"));
    r.write("CHANGELOG.md", "## 0.3.0\n");
    r.commit("bump");
    // No origin to fetch main from and no previous deployment: build.
    expect(r.cli(["--vercel"], { VERCEL_ENV: "preview" }).status).toBe(1);
    // With the branch's previous deployment, the range includes the code commit.
    expect(
      r.cli(["--vercel"], {
        VERCEL_ENV: "preview",
        VERCEL_GIT_PREVIOUS_SHA: r.root,
      }).status,
    ).toBe(1);
  });

  it("skips a preview when only docs changed since its last deployment", () => {
    const r = repo();
    r.run("checkout", "-q", "-b", "feat/x");
    r.write("src/app.ts", "export const a = 2;\n");
    const deployed = r.commit("feat");
    r.write("docs/README.md", "# Docs\n\nMore.\n");
    r.write("package.json", pkg("0.3.0"));
    r.commit("docs");
    const env = { VERCEL_ENV: "preview", VERCEL_GIT_PREVIOUS_SHA: deployed };
    expect(r.cli(["--vercel"], env).status).toBe(0);
  });

  it("skips a docs PR's preview when main can be fetched", () => {
    const main = repo();
    const pr = repo();
    pr.run("remote", "add", "origin", main.dir);
    pr.run("fetch", "-q", "origin", "main");
    pr.run("checkout", "-q", "-B", "docs/x", "origin/main");
    pr.write("docs/README.md", "# Docs\n\nMore.\n");
    pr.write("package.json", pkg("0.2.8"));
    pr.commit("docs");
    expect(pr.cli(["--vercel"], { VERCEL_ENV: "preview" }).status).toBe(0);
  });

  it("builds when the previous deployment's commit is unknown or malformed", () => {
    const r = repo();
    r.write("docs/README.md", "# Docs\n\nMore.\n");
    r.commit("docs");
    for (const sha of ["0".repeat(40), "--output=x"]) {
      expect(
        r.cli(["--vercel"], {
          VERCEL_ENV: "preview",
          VERCEL_GIT_PREVIOUS_SHA: sha,
        }).status,
      ).toBe(1);
    }
  });
});

describe("changes.mjs --base", () => {
  it("includes uncommitted and untracked files", () => {
    const r = repo();
    r.run("checkout", "-q", "-b", "docs/x");
    r.write("docs/new.md", "# New\n");
    expect(r.cli(["--base", "main"]).stdout).toContain("Docs-only change.");
    r.write("src/new.ts", "export {};\n");
    expect(r.cli(["--base", "main"]).stdout).toContain("Code change.");
  });
});
