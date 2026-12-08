import type { Reminder } from "@/db/schema";

type ReminderId = Pick<Reminder, "id">;

const scheduledIds = new Set<number>();

export async function scheduleReminder({ id }: ReminderId) {
  scheduledIds.add(id);
}

export async function cancelReminder(reminderId: number) {
  scheduledIds.delete(reminderId);
}

export async function findRemindersMissingSchedules(reminders: ReminderId[]) {
  return reminders
    .filter(({ id }) => !scheduledIds.has(id))
    .map(({ id }) => id);
}

export async function restoreReminders(reminders: ReminderId[]) {
  for (const { id } of reminders) scheduledIds.add(id);
}
