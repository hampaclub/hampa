// `pnpm test:smoke`: starts the built app and checks it over HTTP: redirects, language and
// direction, noindex, 404 and the health check. Needs `pnpm build` first.
// Security headers join in H9. Runs with plain `node`: erasable TS syntax only.
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const { version } = JSON.parse(readFileSync(`${root}/package.json`, "utf8"));

if (!existsSync(`${root}/.next/BUILD_ID`)) {
  console.error("smoke: no build found. Run `pnpm build` first.");
  process.exit(1);
}

// A free port, so a running `pnpm dev` is never the app under test.
const port = await new Promise<number>((resolve) => {
  const server = createServer().listen(0, "127.0.0.1", () => {
    const address = server.address();
    server.close(() =>
      resolve(typeof address === "object" ? address!.port : 0),
    );
  });
});
const base = `http://127.0.0.1:${port}`;

let output = "";
const app = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "-H",
    "127.0.0.1",
    "-p",
    `${port}`,
  ],
  { cwd: root, stdio: ["ignore", "pipe", "pipe"] },
);
app.stdout.on("data", (chunk) => (output += chunk));
app.stderr.on("data", (chunk) => (output += chunk));

const get = (path: string, headers: Record<string, string> = {}) =>
  fetch(base + path, {
    headers,
    redirect: "manual",
    signal: AbortSignal.timeout(10_000),
  });

async function waitUntilReady() {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (app.exitCode !== null) break;
    if (
      await get("/api/health").then(
        (r) => r.ok,
        () => false,
      )
    )
      return;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`the app didn't start:\n${output}`);
}

const failures: string[] = [];
let passed = 0;
function check(name: string, actual: unknown, expected: unknown) {
  if (actual === expected) passed++;
  else failures.push(`${name}: expected ${expected}, got ${actual}`);
}

async function redirects(
  path: string,
  status: number,
  target: string,
  headers?: Record<string, string>,
) {
  const response = await get(path, headers);
  const location = response.headers.get("location");
  check(`${path} status`, response.status, status);
  check(`${path} target`, location && new URL(location, base).pathname, target);
}

try {
  await waitUntilReady();

  await redirects("/", 307, "/fa");
  await redirects("/", 307, "/en", { "accept-language": "en" });
  await redirects("/favicon.ico", 308, "/icon.svg");

  for (const [locale, dir] of [
    ["fa", "rtl"],
    ["en", "ltr"],
    ["de", "ltr"],
  ]) {
    const response = await get(`/${locale}`);
    const html = await response.text();
    const tag = /<html[^>]*>/.exec(html)?.[0] ?? "";
    check(`/${locale} status`, response.status, 200);
    check(`/${locale} lang`, tag.includes(`lang="${locale}"`), true);
    check(`/${locale} dir`, tag.includes(`dir="${dir}"`), true);
    check(
      `/${locale} noindex`,
      /<meta name="robots" content="noindex/.test(html),
      true,
    );
  }

  check("stray file", (await get("/no-such-file.txt")).status, 404);
  check("unknown page", (await get("/fa/no-such-page")).status, 404);

  const robots = await get("/robots.txt");
  check("robots.txt", /^Disallow: \/$/m.test(await robots.text()), true);

  const health = await get("/api/health");
  const body = await health.json();
  check("health status", body.status, "ok");
  check("health version", body.version, version);
  check("health cache", health.headers.get("cache-control"), "no-store");
} catch (error) {
  failures.push(String(error));
} finally {
  app.kill();
}

if (failures.length > 0) {
  for (const failure of failures) console.error(`smoke: ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`smoke check passed: ${passed} checks`);
}
