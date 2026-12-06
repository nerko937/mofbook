import { readdirSync, readFileSync } from "node:fs";
import { sqlite } from "@/db/client";

// Requires `jest.mock("@/db/client")` in the test file. The mocked client is
// better-sqlite3, but it is typed as expo-sqlite.
const exec = (sql: string) =>
  (sqlite as unknown as { exec: (sql: string) => void }).exec(sql);

const MIGRATIONS_DIR = "src/db/drizzle";
const TABLES = ["todo_items", "todos", "reminders"];

/** Applies the real migrations to the in-memory database. Call once. */
export function migrateDb() {
  for (const file of readdirSync(MIGRATIONS_DIR).filter((f) =>
    f.endsWith(".sql"),
  )) {
    const migration = readFileSync(`${MIGRATIONS_DIR}/${file}`, "utf8");
    for (const statement of migration.split("--> statement-breakpoint")) {
      exec(statement);
    }
  }
}

/** Empties every table and restarts the autoincrement ids at 1. */
export function resetDb() {
  for (const table of TABLES) exec(`DELETE FROM ${table}`);
  exec("DELETE FROM sqlite_sequence");
}
