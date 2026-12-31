// Decides whether a change is docs-only, so CI and Vercel can skip the expensive work.
// Docs-only means every changed file is under docs/ or a *.md file outside src/ and
// public/, plus at most a package.json whose only change is "version" (every PR bumps it).
// Anything unclear counts as code: when in doubt, run and build everything.
// Plain JavaScript on purpose: CI runs it before setup-node and Vercel before install.
//
//   node scripts/changes.mjs --ci              CI: writes code=true|false to $GITHUB_OUTPUT
//   node scripts/changes.mjs --vercel          Vercel ignoreCommand: exit 0 skips the build
//   node scripts/changes.mjs --base origin/main   local: compares the worktree with the base
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** @param {string} path */
export function isDocsPath(path) {
  if (path.startsWith("src/") || path.startsWith("public/")) return false;
  return path.startsWith("docs/") || path.endsWith(".md");
}

/** @param {string | null} before @param {string | null} after */
export function isVersionOnlyChange(before, after) {
  if (before === null || after === null) return false;
  try {
    const a = JSON.parse(before);
    const b = JSON.parse(after);
    if (typeof a !== "object" || typeof b !== "object" || !a || !b)
      return false;
    delete a.version;
    delete b.version;
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
}

/**
 * @param {string[]} files
 * @param {() => { before: string | null, after: string | null }} readPackageJson
 */
export function isDocsOnly(files, readPackageJson) {
  if (files.length === 0) return false;
  return files.every((file) => {
    if (file === "package.json") {
      const { before, after } = readPackageJson();
      return isVersionOnlyChange(before, after);
    }
    return isDocsPath(file);
  });
}

/** @param {string[]} args */
function git(args) {
  return execFileSync("git", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });
}

/** @param {string[]} args */
function gitOk(args) {
  try {
    git(args);
    return true;
  } catch {
    return false;
  }
}

/** @param {string} rev */
function show(rev) {
  try {
    return git(["show", `${rev}:package.json`]);
  } catch {
    return null;
  }
}

/** @param {string[]} args */
function nulList(args) {
  return git(args).split("\0").filter(Boolean);
}

/** @param {string} base @param {string} head */
function committedChange(base, head) {
  return {
    files: nulList(["diff", "--name-only", "--no-renames", "-z", base, head]),
    readPackageJson: () => ({ before: show(base), after: show(head) }),
  };
}

/** @param {string} sha */
function hasCommit(sha) {
  return gitOk(["cat-file", "-e", `${sha}^{commit}`]);
}

// Production (main is squash-only): everything since the last successful deployment,
// else the last commit. A preview never uses the last commit alone: the version bump is
// always a PR's last commit, so that would skip the preview of every code PR.
/** @param {NodeJS.ProcessEnv} env */
function vercelBase(env) {
  const previous = env.VERCEL_GIT_PREVIOUS_SHA ?? "";
  if (/^[0-9a-f]{7,40}$/.test(previous) && hasCommit(previous)) return previous;
  if (env.VERCEL_ENV === "production")
    return hasCommit("HEAD^") ? "HEAD^" : null;
  if (!gitOk(["fetch", "--quiet", "--depth=50", "origin", "main"])) return null;
  try {
    return git(["merge-base", "FETCH_HEAD", "HEAD"]).trim() || null;
  } catch {
    return null;
  }
}

/** @param {string} ref */
function localChange(ref) {
  const base = git(["merge-base", ref, "HEAD"]).trim();
  const files = new Set([
    ...nulList(["diff", "--name-only", "--no-renames", "-z", base]),
    ...nulList(["ls-files", "--others", "--exclude-standard", "-z"]),
  ]);
  return {
    files: [...files],
    readPackageJson: () => ({
      before: show(base),
      after: existsSync("package.json")
        ? readFileSync("package.json", "utf8")
        : null,
    }),
  };
}

/** @param {{ files: string[], readPackageJson: () => { before: string | null, after: string | null } }} change */
function report(change) {
  const docsOnly = isDocsOnly(change.files, change.readPackageJson);
  console.log(`Changed files:\n${change.files.join("\n") || "(none)"}`);
  console.log(docsOnly ? "Docs-only change." : "Code change.");
  return docsOnly;
}

/** @param {string[]} argv @param {NodeJS.ProcessEnv} env */
function main(argv, env) {
  const mode = argv[0];
  if (mode === "--ci") {
    let code = true;
    try {
      code = !report(committedChange("HEAD^1", "HEAD"));
    } catch (error) {
      console.log(
        `Could not classify the change, running everything: ${error}`,
      );
    }
    if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `code=${code}\n`);
    return 0;
  }
  if (mode === "--vercel") {
    try {
      const base = vercelBase(env);
      if (base === null) {
        console.log("No base commit to compare with: building.");
        return 1;
      }
      if (report(committedChange(base, "HEAD"))) {
        console.log("Skipping the Vercel build.");
        return 0;
      }
    } catch (error) {
      console.log(`Could not classify the change, building: ${error}`);
    }
    return 1;
  }
  if (mode === "--base" && argv[1]) {
    report(localChange(argv[1]));
    return 0;
  }
  console.error(
    "usage: node scripts/changes.mjs --ci | --vercel | --base <ref>",
  );
  return 2;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv.slice(2), process.env));
}
