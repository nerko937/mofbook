import { File, Paths } from "expo-file-system";
import { shareAsync } from "expo-sharing";

export async function pickBackupBytes(): Promise<Uint8Array | null> {
  const picked = await File.pickFileAsync();
  if (picked.canceled || !picked.result) return null;

  return picked.result.bytes();
}

export async function shareBackupBytes(bytes: Uint8Array): Promise<void> {
  const tempFile = new File(Paths.cache, `mofbook-backup-${Date.now()}.db`);
  tempFile.create();
  await tempFile.write(bytes);

  try {
    await shareAsync(tempFile.uri, {
      mimeType: "application/x-sqlite3",
      UTI: "public.database",
    });
  } finally {
    if (tempFile.exists) tempFile.delete();
  }
}
