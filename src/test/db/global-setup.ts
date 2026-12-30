import { readFile } from "node:fs/promises";
import { connectTestDb } from "./client";

// Once per run: start from an empty database, so a leftover from an earlier run or branch
// can't make a test pass. H1 adds the migrations after the shim.
export default async function setup() {
  const sql = connectTestDb(1);
  try {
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
    if ((error as { code?: string }).code === "ECONNREFUSED") {
      throw new Error("The test database isn't running. Run `pnpm test:db`.", {
        cause: error,
      });
    }
    throw error;
  } finally {
    await sql.end();
  }
}
