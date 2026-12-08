import { Alert } from "react-native";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import {
  addReminder as insertReminder,
  deleteReminder as removeReminder,
  getRemindersQuery,
} from "@/db/reminders.repository";
import {
  cancelReminder,
  scheduleReminder,
} from "@/notifications/reminder-notifications";

const NO_REMINDERS: never[] = [];

async function addReminder(input: {
  title: string;
  hour: number;
  minute: number;
}) {
  const reminder = await insertReminder(input);
  if (!reminder) return;

  try {
    await scheduleReminder(reminder);
  } catch {
    await cancelReminder(reminder.id).catch(() => {});
    await removeReminder(reminder.id);
    Alert.alert("Couldn't schedule the reminder", "Please try again.");
  }
}

async function deleteReminder(reminderId: number) {
  await cancelReminder(reminderId);
  await removeReminder(reminderId);
}

export function useReminders() {
  const { data, updatedAt } = useLiveQuery(getRemindersQuery(), []);

  return {
    fetchedReminders: data ?? NO_REMINDERS,
    isLoading: updatedAt === undefined,
    addReminder,
    deleteReminder,
  };
}
