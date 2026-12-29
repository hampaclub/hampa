// Fails when a server-only env value ends up in what the browser downloads. Runs after
// `next build`: every non-NEXT_PUBLIC_ variable in .env.ci has a distinctive dummy value,
// so finding that value in .next/static or a prerendered page means a leak.
// Also fails when .env.example names a server-only variable that has no dummy in .env.ci,
// so a new secret can't skip the check. Prints variable names only, never values.
// Runs with plain `node` (Node 22 strips types), so keep to erasable TS syntax only.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MIN_LENGTH = 8;

export function parseEnv(text: string): Map<string, string> {
  const env = new Map<string, string>();
  for (const line of text.split("\n")) {
    const match = /^\s*([A-Z][A-Z0-9_]*)\s*=\s*(.*?)\s*(#.*)?$/.exec(line);
    if (match) env.set(match[1], match[2]);
  }
  return env;
}

export function isServerOnly(name: string): boolean {
  return !name.startsWith("NEXT_PUBLIC_");
}

export function missingDummies(
  example: Map<string, string>,
  ci: Map<string, string>,
): string[] {
  return [...example.keys()]
    .filter(isServerOnly)
    .filter((name) => (ci.get(name) ?? "").length < MIN_LENGTH);
}

// Files the browser can receive: client bundles and prerendered pages and payloads.
export function clientFiles(nextDir: string): string[] {
  const roots = [join(nextDir, "static"), join(nextDir, "server", "app")];
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (dir.startsWith(roots[0]) || /\.(html|rsc|body)$/.test(name)) {
        out.push(path);
      }
    }
  };
  for (const root of roots) if (existsSync(root)) walk(root);
  return out;
}

// The scan only proves something if the build ran with the .env.ci dummies: CI loads them
// into the job environment; locally `pnpm build:ci` builds with them and runs this check. Names whose dummy isn't in
// process.env mean the build used other values (or none), so a pass would prove nothing.
export function notLoaded(
  ci: Map<string, string>,
  env: Record<string, string | undefined>,
): string[] {
  return [...ci]
    .filter(([name, value]) => isServerOnly(name) && value.length >= MIN_LENGTH)
    .filter(([name, value]) => env[name] !== value)
    .map(([name]) => name);
}

export function findLeaks(
  ci: Map<string, string>,
  files: { path: string; text: string }[],
): { name: string; path: string }[] {
  const secrets = [...ci].filter(
    ([name, value]) => isServerOnly(name) && value.length >= MIN_LENGTH,
  );
  return files.flatMap(({ path, text }) =>
    secrets
      .filter(([, value]) => text.includes(value))
      .map(([name]) => ({ name, path })),
  );
}

function main() {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const nextDir = join(root, ".next");
  const ci = parseEnv(readFileSync(join(root, ".env.ci"), "utf8"));
  const example = parseEnv(readFileSync(join(root, ".env.example"), "utf8"));
  const problems: string[] = [];

  for (const name of missingDummies(example, ci)) {
    problems.push(
      `.env.ci has no dummy value for ${name} (needed for the leak check)`,
    );
  }

  const unloaded = notLoaded(ci, process.env);
  if (unloaded.length > 0) {
    problems.push(
      `the .env.ci dummies are not loaded (${unloaded.join(", ")}): run "pnpm build:ci" locally (it builds with .env.ci and runs this check), or load .env.ci for both the build and this check, as CI does`,
    );
  } else if (!existsSync(nextDir)) {
    problems.push("no .next folder: run `pnpm build` first");
  } else {
    const files = clientFiles(nextDir).map((path) => ({
      path,
      text: readFileSync(path, "utf8"),
    }));
    for (const leak of findLeaks(ci, files)) {
      problems.push(
        `${leak.name} reaches the browser in ${leak.path.slice(root.length + 1)}`,
      );
    }
    if (problems.length === 0) {
      console.log(
        `client env check passed: ${files.length} files, ${[...ci.keys()].filter(isServerOnly).length} server-only variables`,
      );
    }
  }

  if (problems.length > 0) {
    for (const problem of problems)
      console.error(`client env check: ${problem}`);
    process.exit(1);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
