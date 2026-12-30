import { afterAll, beforeEach } from "vitest";
import { resetDb, testDb } from "./reset";

beforeEach(resetDb);
afterAll(() => testDb.end());
