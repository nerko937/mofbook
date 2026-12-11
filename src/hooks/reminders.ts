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
import { alertOnError } from "@/utils/alert-on-error";

const NO_REMINDERS: never[] = [];

async function addReminder(input: {
  title: string;
  hour: number;
  minute: number;
}) {
  let reminder;
  try {
    reminder = await insertReminder(input);
  } catch {
    Alert.alert("Couldn't save the reminder", "Please try again.");
    return;
  }
  if (!reminder) return;

  try {
    await scheduleReminder(reminder);
  } catch {
    await cancelReminder(reminder.id).catch(() => {});
    await removeReminder(reminder.id);
    Alert.alert("Couldn't schedule the reminder", "Please try again.");
  }
}

async function removeReminderAndSchedules(reminderId: number) {
  await cancelReminder(reminderId);
  await removeReminder(reminderId);
}

export function useReminders() {
  const { data, updatedAt } = useLiveQuery(getRemindersQuery(), []);

  return {
    fetchedReminders: data ?? NO_REMINDERS,
    isLoading: updatedAt === undefined,
    addReminder,
    deleteReminder: alertOnError(
      "Couldn't delete the reminder",
      removeReminderAndSchedules,
    ),
  };
}
