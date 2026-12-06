import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import {
  addReminder,
  deleteReminder,
  getRemindersQuery,
} from "@/db/reminders.repository";

const NO_REMINDERS: never[] = [];

export function useReminders() {
  const { data, updatedAt } = useLiveQuery(getRemindersQuery(), []);

  return {
    fetchedReminders: data ?? NO_REMINDERS,
    isLoading: updatedAt === undefined,
    addReminder,
    deleteReminder,
  };
}
