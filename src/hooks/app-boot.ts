import { useEffect, useState } from "react";
import { Alert } from "react-native";
import {
  getPermissionsAsync,
  requestPermissionsAsync,
} from "expo-notifications";
import {
  getBootState,
  restoreDbFromBytes,
  runMigrations,
  type BootState,
} from "@/db/maintenance.repository";
import { getRemindersQuery } from "@/db/reminders.repository";
import { pickBackupBytes } from "@/files/db-backup-files";
import { scheduleReminder } from "@/notifications/reminder-notifications";

export function useAppBoot() {
  const [bootState, setBootState] = useState<BootState>(() => getBootState());
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (bootState !== "migrating") return;

    const migrateOnUpdate = async () => {
      try {
        await runMigrations();
        setBootState("ready");
      } catch (e) {
        setError(e instanceof Error ? e : new Error(String(e)));
      }
    };

    migrateOnUpdate();
  }, [bootState]);

  const startFresh = async () => {
    try {
      await runMigrations();
      setBootState("ready");
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
    }
  };

  const importData = async () => {
    try {
      const bytes = await pickBackupBytes();
      if (!bytes) return;

      await restoreDbFromBytes(bytes);
      await runMigrations();
    } catch {
      Alert.alert("Import failed", "Selected file is not a valid backup.");
      return;
    }

    await recreateNotifications();
    setBootState("ready");
  };

  return {
    bootState,
    error,
    startFresh,
    importData,
  };
}

async function recreateNotifications() {
  try {
    let { granted, canAskAgain } = await getPermissionsAsync();
    if (!granted && canAskAgain) {
      ({ granted } = await requestPermissionsAsync());
    }
    const reminders = await getRemindersQuery();
    await Promise.all(reminders.map(scheduleReminder));
  } catch {}
}
