import * as SQLite from "expo-sqlite";
import { migrate } from "drizzle-orm/expo-sqlite/migrator";
import migrations from "@/db/drizzle/migrations";
import { db, sqlite } from "@/db/client";

export type BootState = "welcome" | "migrating" | "ready";

export function getBootState(): BootState {
  const table = sqlite.getFirstSync<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type='table' AND name='__drizzle_migrations';",
  );
  if (!table) return "welcome";

  const latestBundled = migrations.journal.entries.at(-1);
  if (!latestBundled) return "ready";

  const lastApplied = sqlite.getFirstSync<{ created_at: number }>(
    "SELECT created_at FROM __drizzle_migrations ORDER BY created_at DESC LIMIT 1;",
  );

  return !lastApplied || Number(lastApplied.created_at) < latestBundled.when
    ? "migrating"
    : "ready";
}

export async function runMigrations(): Promise<void> {
  await migrate(db, migrations);
}

export async function serializeDb(): Promise<Uint8Array> {
  await sqlite.execAsync("PRAGMA wal_checkpoint(TRUNCATE);");
  return sqlite.serializeAsync();
}

export async function restoreDbFromBytes(bytes: Uint8Array): Promise<void> {
  const tempDb = await SQLite.deserializeDatabaseAsync(bytes);
  try {
    await SQLite.backupDatabaseAsync({
      sourceDatabase: tempDb,
      destDatabase: sqlite,
    });
  } finally {
    await tempDb.closeAsync();
  }
}
