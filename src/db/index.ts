import BetterSqlite3 from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  sqlite?: InstanceType<typeof BetterSqlite3>;
};

function getSqlitePath(): string {
  const url = process.env.DATABASE_URL ?? "file:./sqlite.db";
  return url.replace(/^file:/, "");
}

if (!globalForDb.sqlite) {
  globalForDb.sqlite = new BetterSqlite3(getSqlitePath());
}

export const db = drizzle(globalForDb.sqlite, { schema });
