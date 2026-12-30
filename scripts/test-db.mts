// `pnpm test:db`: starts the local test database (postgres:16 in Docker) and waits until it
// answers. Used by developers, agents and CI. Takes no arguments on purpose, so allowing it
// doesn't allow other Docker commands.
import { spawnSync } from "node:child_process";

const NAME = "hampa-test";
const PORT = 54329;

function docker(...args: string[]) {
  const result = spawnSync("docker", args, { encoding: "utf8" });
  if (result.error) fail("Docker isn't installed.");
  return result;
}

function fail(message: string): never {
  console.error(`test database: ${message}`);
  process.exit(1);
}

if (docker("info").status !== 0) fail("Docker isn't running. Start it first.");

const exists = docker("container", "inspect", NAME).status === 0;
const started = exists
  ? docker("start", NAME)
  : // Only reachable from this machine. The password protects nothing: the data is fake.
    docker(
      ...["run", "-d", "--name", NAME, "-p", `127.0.0.1:${PORT}:5432`],
      ...["-e", "POSTGRES_PASSWORD=postgres", "-e", "POSTGRES_DB=hampa_test"],
      "postgres:16",
    );
if (started.status !== 0) fail(started.stderr.trim());

// Over TCP: during its first start Postgres already answers on the socket, then restarts.
const isReady = () =>
  docker("exec", NAME, "pg_isready", "-q", "-h", "127.0.0.1").status === 0;
const deadline = Date.now() + 30_000;
while (!isReady()) {
  if (Date.now() > deadline) fail(`no answer. See: docker logs ${NAME}`);
  await new Promise((resolve) => setTimeout(resolve, 250));
}

console.log(`Test database is running. Then:

export TEST_DATABASE_URL=postgres://postgres:postgres@localhost:${PORT}/hampa_test
pnpm test:int`);
