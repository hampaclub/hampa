import { afterEach, describe, expect, it } from "vitest";
import { resetDb, testDb } from "./reset";

async function countUsers() {
  const [row] = await testDb`select count(*)::int as n from auth.users`;
  return row.n;
}

describe("test database", () => {
  it("is the local test database", async () => {
    const [row] = await testDb`select current_database() as name`;
    expect(row.name).toBe("hampa_test");
  });

  // Two identical tests: the second only passes if the reset ran in between.
  it.each([1, 2])("starts every test empty (%i)", async () => {
    expect(await countUsers()).toBe(0);
    await testDb`insert into auth.users (email) values ('test-a@example.invalid')`;
    expect(await countUsers()).toBe(1);
  });

  it("gives parallel callers their own connection", async () => {
    // Reserved connections stay taken until released, so this doesn't depend on timing.
    const callers = await Promise.all(
      Array.from({ length: 5 }, () => testDb.reserve()),
    );
    const pids = await Promise.all(
      callers.map(async (caller) => {
        const [row] = await caller`select pg_backend_pid() as pid`;
        return row.pid;
      }),
    );
    for (const caller of callers) caller.release();
    expect(new Set(pids).size).toBe(5);
  });
});

describe("resetDb and row security", () => {
  afterEach(async () => {
    await testDb`drop table if exists public.test_notes`;
  });

  async function makeNotes() {
    await testDb`create table public.test_notes (id serial primary key, body text)`;
    await testDb`insert into public.test_notes (body) values ('test-note')`;
  }

  function readAs(role: "anon" | "authenticated" | "service_role") {
    return testDb.begin(async (tx) => {
      await tx.unsafe(`set local role ${role}`);
      return tx`select * from public.test_notes`;
    });
  }

  it("empties tables it has never heard of and restarts their ids", async () => {
    await makeNotes();
    await resetDb();
    const [row] =
      await testDb`insert into public.test_notes (body) values ('test-b') returning id`;
    expect(row.id).toBe(1);
    expect(await testDb`select * from public.test_notes`).toHaveLength(1);
  });

  // Without this, a table that forgot row security would look safe in tests.
  it("lets anon read a table without row security, as Supabase does", async () => {
    await makeNotes();
    expect(await readAs("anon")).toHaveLength(1);
  });

  it("hides rows from anon and authenticated once row security is on", async () => {
    await makeNotes();
    await testDb`alter table public.test_notes enable row level security`;
    expect(await readAs("anon")).toHaveLength(0);
    expect(await readAs("authenticated")).toHaveLength(0);
    expect(await readAs("service_role")).toHaveLength(1);
  });
});
