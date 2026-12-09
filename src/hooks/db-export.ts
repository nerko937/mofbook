import { useState } from "react";
import { Alert } from "react-native";
import { serializeDb } from "@/db/maintenance.repository";
import { shareBackupBytes } from "@/files/db-backup-files";

export function useDbExport() {
  const [isExporting, setIsExporting] = useState(false);

  const exportBackup = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const bytes = await serializeDb();
      await shareBackupBytes(bytes);
    } catch {
      Alert.alert("Export failed", "Could not export database backup.");
    } finally {
      setIsExporting(false);
    }
  };

  return {
    isExporting,
    exportBackup,
  };
}
