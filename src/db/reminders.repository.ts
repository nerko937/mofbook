import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { reminders, type Reminder } from "@/db/schema";
import { pickColorIndex } from "@/styles/item-colors";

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
}): Promise<Reminder | undefined> {
  const used = await db
    .select({ colorIndex: reminders.colorIndex })
    .from(reminders);
  const usedIndexes = used.map(({ colorIndex }) => colorIndex);
  const colorIndex = pickColorIndex(usedIndexes);

  const [reminder] = await db
    .insert(reminders)
    .values({ ...input, colorIndex })
    .returning();
  return reminder;
}

export async function deleteReminder(reminderId: number): Promise<void> {
  await db.delete(reminders).where(eq(reminders.id, reminderId));
}
