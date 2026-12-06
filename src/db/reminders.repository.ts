import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { reminders } from "@/db/schema";
import { pickRandomColorIndex } from "@/group-colors";

export function getRemindersQuery() {
  return db
    .select()
    .from(reminders)
    .orderBy(reminders.hour, reminders.minute, reminders.createdAt);
}

export async function addReminder(input: {
  title: string;
  hour: number;
  minute: number;
}): Promise<void> {
  const used = await db
    .select({ colorIndex: reminders.colorIndex })
    .from(reminders);
  const usedIndexes = used.map(({ colorIndex }) => colorIndex);
  const colorIndex =
    pickRandomColorIndex(usedIndexes) ?? pickRandomColorIndex([]) ?? 0;

  await db.insert(reminders).values({ ...input, colorIndex });
}

export async function deleteReminder(reminderId: number): Promise<void> {
  await db.delete(reminders).where(eq(reminders.id, reminderId));
}
