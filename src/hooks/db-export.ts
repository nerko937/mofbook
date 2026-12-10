import { Alert } from "react-native";
import { serializeDb } from "@/db/maintenance.repository";
import { shareBackupBytes } from "@/files/db-backup-files";

export function useDbExport() {
  const exportBackup = async () => {
    try {
      const bytes = await serializeDb();
      await shareBackupBytes(bytes);
    } catch {
      Alert.alert("Export failed", "Could not export database backup.");
    }
  };

  return {
    exportBackup,
  };
}
