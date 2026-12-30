import { connectTestDb } from "./client";

export const testDb = connectTestDb();

// Empties every table a test can write to. The list comes from the catalog, so a new table
// is covered without touching this file. storage.buckets stays: migrations fill it.
// H1 reseeds Berlin here.
export async function resetDb() {
  const tables = await testDb<{ name: string }[]>`
    select format('%I.%I', schemaname, tablename) as name
    from pg_tables
    where schemaname = 'public' or (schemaname = 'auth' and tablename = 'users')
  `;
  const names = tables.map((table) => table.name).join(", ");
  await testDb.unsafe(`truncate ${names} restart identity cascade`);
}
