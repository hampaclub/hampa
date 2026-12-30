import { afterAll, beforeEach } from "vitest";
import { resetDb, testDb } from "./reset";

beforeEach(resetDb);
// Seconds. Without a limit, a connection that is still opening can block the close.
afterAll(() => testDb.end({ timeout: 2 }));
