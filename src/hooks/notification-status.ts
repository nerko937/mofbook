import { useEffect, useState } from "react";
import { AppState, Linking } from "react-native";
import {
  getPermissionsAsync,
  requestPermissionsAsync,
} from "expo-notifications";
import type { Reminder } from "@/db/schema";
import {
  findRemindersMissingSchedules,
  restoreReminders,
} from "@/notifications/reminder-notifications";
import { alertOnError } from "@/utils/alert-on-error";

export type NagsStatus = "active" | "needsRestore" | "standBy";

function getNagsStatus(
  hasReminders: boolean,
  nagsMissing: boolean,
): NagsStatus {
  if (!hasReminders) return "standBy";
  if (nagsMissing) return "needsRestore";
  return "active";
}

export function useNotificationStatus(reminders: Reminder[]) {
  const [notificationsGranted, setNotificationsGranted] = useState(true);
  const [nagsMissing, setNagsMissing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = () => setRefreshKey((key) => key + 1);

  useEffect(() => {
    (async () => {
      const permission = await getPermissionsAsync();
      if (!permission.granted && permission.canAskAgain) {
        await requestPermissionsAsync();
        refresh();
      }
    })();
  }, []);

  useEffect(() => {
    let isStale = false;
    const check = async () => {
      const { granted } = await getPermissionsAsync();
      const missing = granted
        ? await findRemindersMissingSchedules(reminders)
        : [];
      if (isStale) return;
      setNotificationsGranted(granted);
      setNagsMissing(missing.length > 0);
    };

    check();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") check();
    });
    return () => {
      isStale = true;
      subscription.remove();
    };
  }, [reminders, refreshKey]);

  const enableNotifications = async () => {
    const permission = await getPermissionsAsync();
    if (!permission.canAskAgain) {
      await Linking.openSettings();
      return;
    }
    await requestPermissionsAsync();
    refresh();
  };

  const restoreNags = alertOnError(
    "Couldn't restore follow-up alerts",
    async () => {
      await restoreReminders(reminders);
      refresh();
    },
  );

  return {
    notificationsGranted,
    nagsStatus: getNagsStatus(reminders.length > 0, nagsMissing),
    enableNotifications,
    restoreNags,
  };
}
