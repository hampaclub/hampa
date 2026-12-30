import postgres from "postgres";
import { testDatabase } from "./guard";

// `prepare: false` matches production, where the pooler (port 6543) needs it.
export function connectTestDb(max = 10) {
  return postgres({
    ...testDatabase(process.env.TEST_DATABASE_URL),
    max,
    prepare: false,
    onnotice: () => {},
  });
}
