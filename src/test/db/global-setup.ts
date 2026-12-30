import { readFile } from "node:fs/promises";
import { connectTestDb } from "./client";

// Once per run: start from an empty database, so a leftover from an earlier run or branch
// can't make a test pass. H1 adds the migrations after the shim.
//
// Every worktree uses the same database, so a run holds a lock until it ends and a second
// run waits. The lock belongs to this connection: a crashed run releases it by itself.
export default async function setup() {
  const sql = connectTestDb(1);
  try {
    await sql`select pg_advisory_lock(hashtext('hampa_test'))`;
    await sql.unsafe(`
      drop schema if exists public cascade;
      drop schema if exists auth cascade;
      drop schema if exists storage cascade;
      drop schema if exists drizzle cascade;
      create schema public;
    `);
    const shim = new URL("./supabase-shim.sql", import.meta.url);
    await sql.unsafe(await readFile(shim, "utf8"));
  } catch (error) {
    await sql.end();
    if ((error as { code?: string }).code === "ECONNREFUSED") {
      throw new Error("The test database isn't running. Run `pnpm test:db`.", {
        cause: error,
      });
    }
    throw error;
  }
  return () => sql.end();
}
