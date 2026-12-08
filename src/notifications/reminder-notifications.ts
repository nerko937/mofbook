import {
  AndroidImportance,
  SchedulableTriggerInputTypes,
  addNotificationResponseReceivedListener,
  cancelScheduledNotificationAsync,
  dismissNotificationAsync,
  getAllScheduledNotificationsAsync,
  getPermissionsAsync,
  getPresentedNotificationsAsync,
  registerTaskAsync,
  scheduleNotificationAsync,
  setNotificationCategoryAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
  type NotificationContentInput,
  type NotificationResponse,
  type NotificationTaskPayload,
} from "expo-notifications";
import { defineTask } from "expo-task-manager";
import type { Reminder } from "@/db/schema";

type ReminderSchedule = Pick<Reminder, "id" | "title" | "hour" | "minute">;

const CHANNEL_ID = "reminders";
const CATEGORY_ID = "REMINDER_ACTIONS";
const ACTION_TASK = "REMINDER_ACTION_TASK";

const NAG_COUNT = 12;
const NAG_INTERVAL_MS = 10 * 60_000;

const ACCEPT_ACTION = "ACCEPT";
// Android shows at most 3 action buttons
const SNOOZE_ACTIONS = [
  { identifier: "SNOOZE_30", buttonTitle: "+30m", minutes: 30 },
  { identifier: "SNOOZE_60", buttonTitle: "+1h", minutes: 60 },
];

const dailyId = (reminderId: number) => `rem-${reminderId}-daily`;
const nagIds = (reminderId: number) =>
  Array.from(
    { length: NAG_COUNT },
    (_, index) => `rem-${reminderId}-nag-${index + 1}`,
  );

// Public API

/** Must run at module scope, the background task runs without components. */
export function initReminderNotifications() {
  setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });

  setup().catch(() => {});

  defineTask<NotificationTaskPayload>(ACTION_TASK, async ({ data }) => {
    if (data && "actionIdentifier" in data) await handleResponse(data);
  });

  // Not supported in Expo Go
  registerTaskAsync(ACTION_TASK).catch(() => {});

  addNotificationResponseReceivedListener(handleResponse);
}

/** Daily notification plus follow-ups after its next occurrence. */
export function scheduleReminder(reminder: ReminderSchedule) {
  return track(async () => {
    const { granted } = await getPermissionsAsync();
    if (!granted) return;

    await scheduleNotificationAsync({
      identifier: dailyId(reminder.id),
      content: buildContent(reminder),
      trigger: {
        type: SchedulableTriggerInputTypes.DAILY,
        hour: reminder.hour,
        minute: reminder.minute,
        channelId: CHANNEL_ID,
      },
    });
    await scheduleNextNags(reminder);
  });
}

export async function cancelReminder(reminderId: number) {
  await Promise.all(
    [dailyId(reminderId), ...nagIds(reminderId)].map((identifier) =>
      cancelScheduledNotificationAsync(identifier),
    ),
  );
  await dismissBanners(reminderId);
}

/** Ids of reminders that lack their daily notification or all follow-ups. */
export async function findRemindersMissingSchedules(
  reminders: ReminderSchedule[],
) {
  // Don't report schedules that are still being created
  await Promise.allSettled([...inFlight]);
  const scheduled = await getAllScheduledNotificationsAsync();
  const ids = new Set(scheduled.map(({ identifier }) => identifier));

  return reminders
    .filter(
      ({ id }) =>
        !ids.has(dailyId(id)) || !nagIds(id).some((nagId) => ids.has(nagId)),
    )
    .map(({ id }) => id);
}

/** Reschedules only what is missing, so active snoozes stay untouched. */
export async function restoreReminders(reminders: ReminderSchedule[]) {
  const missing = new Set(await findRemindersMissingSchedules(reminders));
  await Promise.all(
    reminders.filter(({ id }) => missing.has(id)).map(scheduleReminder),
  );
}

// Internals

const inFlight = new Set<Promise<unknown>>();

function track<T>(work: () => Promise<T>) {
  const promise = work();
  inFlight.add(promise);
  promise.finally(() => inFlight.delete(promise)).catch(() => {});
  return promise;
}

/** Next `hour:minute` strictly after `now`. */
function nextOccurrence({ hour, minute }: ReminderSchedule, now = new Date()) {
  const next = new Date(now);
  next.setHours(hour, minute, 0, 0);
  if (next.getTime() <= now.getTime()) next.setDate(next.getDate() + 1);
  return next;
}

function buildContent(reminder: ReminderSchedule): NotificationContentInput {
  return {
    title: reminder.title,
    categoryIdentifier: CATEGORY_ID,
    threadIdentifier: `reminder-${reminder.id}`,
    // Keeps the notification in the tray after a tap. Android only, expo does
    // not support autoDismiss on iOS, so iOS support may need in-app
    // notifications that redirect to the app on tap.
    autoDismiss: false,
    data: {
      reminderId: reminder.id,
      title: reminder.title,
      hour: reminder.hour,
      minute: reminder.minute,
    },
  };
}

/** Replaces all follow-ups in place, the first one firing at `firstAt`. */
async function scheduleNags(reminder: ReminderSchedule, firstAt: number) {
  await Promise.all(
    nagIds(reminder.id).map((identifier, index) =>
      scheduleNotificationAsync({
        identifier,
        content: buildContent(reminder),
        trigger: {
          type: SchedulableTriggerInputTypes.DATE,
          date: firstAt + index * NAG_INTERVAL_MS,
          channelId: CHANNEL_ID,
        },
      }),
    ),
  );
}

function scheduleNextNags(reminder: ReminderSchedule) {
  return scheduleNags(
    reminder,
    nextOccurrence(reminder).getTime() + NAG_INTERVAL_MS,
  );
}

async function dismissBanners(reminderId: number) {
  const presented = await getPresentedNotificationsAsync();
  await Promise.all(
    presented
      .filter(
        ({ request }) =>
          Number(request.content.data?.reminderId) === reminderId,
      )
      .map(({ request }) => dismissNotificationAsync(request.identifier)),
  );
}

function parseReminder(data: unknown): ReminderSchedule | null {
  if (typeof data !== "object" || data === null) return null;
  const { reminderId, title, hour, minute } = data as Record<string, unknown>;
  const reminder = {
    id: Number(reminderId),
    title: String(title ?? "Reminder"),
    hour: Number(hour),
    minute: Number(minute),
  };
  const isValid = [reminder.id, reminder.hour, reminder.minute].every(
    Number.isInteger,
  );
  return isValid ? reminder : null;
}

let lastHandledKey = "";

async function handleResponse({
  actionIdentifier,
  notification,
}: NotificationResponse) {
  const reminder = parseReminder(notification.request.content.data);
  if (!reminder) return;

  // Foreground listener and background task may both receive the same tap
  const key = `${notification.request.identifier}|${notification.date}|${actionIdentifier}`;
  if (key === lastHandledKey) return;
  lastHandledKey = key;

  const snooze = SNOOZE_ACTIONS.find(
    ({ identifier }) => identifier === actionIdentifier,
  );
  if (actionIdentifier === ACCEPT_ACTION) {
    await scheduleNextNags(reminder);
  } else if (snooze) {
    await scheduleNags(reminder, Date.now() + snooze.minutes * 60_000);
  } else {
    return;
  }
  await dismissBanners(reminder.id);
}

async function setup() {
  await setNotificationChannelAsync(CHANNEL_ID, {
    name: "Reminders",
    importance: AndroidImportance.HIGH,
  });
  await setNotificationCategoryAsync(CATEGORY_ID, [
    {
      identifier: ACCEPT_ACTION,
      buttonTitle: "Accept",
      options: { opensAppToForeground: false },
    },
    ...SNOOZE_ACTIONS.map(({ identifier, buttonTitle }) => ({
      identifier,
      buttonTitle,
      options: { opensAppToForeground: false },
    })),
  ]);
}
