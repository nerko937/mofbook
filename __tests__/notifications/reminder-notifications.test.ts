import {
  addNotificationResponseReceivedListener,
  cancelScheduledNotificationAsync,
  dismissNotificationAsync,
  getAllScheduledNotificationsAsync,
  getPermissionsAsync,
  getPresentedNotificationsAsync,
  scheduleNotificationAsync,
  type NotificationPermissionsStatus,
  type NotificationRequest,
  type NotificationResponse,
} from "expo-notifications";
import {
  cancelReminder,
  findRemindersMissingSchedules,
  initReminderNotifications,
  restoreReminders,
  scheduleReminder,
} from "@/notifications/reminder-notifications";

jest.mock("expo-notifications", () => ({
  SchedulableTriggerInputTypes: { DAILY: "daily", DATE: "date" },
  AndroidImportance: { HIGH: 4 },
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn().mockResolvedValue(null),
  setNotificationCategoryAsync: jest.fn().mockResolvedValue([]),
  getPermissionsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn().mockResolvedValue(""),
  cancelScheduledNotificationAsync: jest.fn().mockResolvedValue(undefined),
  getAllScheduledNotificationsAsync: jest.fn(),
  getPresentedNotificationsAsync: jest.fn(),
  dismissNotificationAsync: jest.fn().mockResolvedValue(undefined),
  registerTaskAsync: jest.fn().mockResolvedValue(null),
  addNotificationResponseReceivedListener: jest.fn(),
}));
jest.mock("expo-task-manager", () => ({ defineTask: jest.fn() }));

// Captured before clearMocks wipes the calls
initReminderNotifications();
const respond = jest.mocked(addNotificationResponseReceivedListener).mock
  .calls[0]![0];

const reminder = { id: 1, title: "Pills", hour: 8, minute: 30 };
const reminderData = {
  reminderId: reminder.id,
  title: reminder.title,
  hour: reminder.hour,
  minute: reminder.minute,
};
const MINUTE = 60_000;

const permissions = (status: Partial<NotificationPermissionsStatus>) =>
  status as NotificationPermissionsStatus;

const scheduledRequests = () =>
  jest.mocked(scheduleNotificationAsync).mock.calls.map(([request]) => request);

const nagTimes = (reminderId = 1) =>
  scheduledRequests()
    .filter(({ identifier }) =>
      identifier?.startsWith(`rem-${reminderId}-nag-`),
    )
    .map(({ trigger }) => new Date((trigger as { date: number }).date));

const local = (time: string) => new Date(`2026-01-10T${time}`);

let tapCount = 0;
function tap(actionIdentifier: string, data: object = reminderData) {
  tapCount += 1;
  return respond({
    actionIdentifier,
    notification: {
      date: tapCount,
      request: { identifier: "rem-1-nag-1", content: { data } },
    },
  } as unknown as NotificationResponse);
}

describe("reminder notifications", () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: local("09:00") });
    jest
      .mocked(getPermissionsAsync)
      .mockResolvedValue(permissions({ granted: true }));
    jest.mocked(scheduleNotificationAsync).mockResolvedValue("");
    jest.mocked(getAllScheduledNotificationsAsync).mockResolvedValue([]);
    jest.mocked(getPresentedNotificationsAsync).mockResolvedValue([]);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test("schedules a daily notification and 12 follow-ups after the next occurrence", async () => {
    await scheduleReminder(reminder);

    const [daily] = scheduledRequests();
    expect(daily).toMatchObject({
      identifier: "rem-1-daily",
      content: {
        title: "Pills",
        threadIdentifier: "reminder-1",
        autoDismiss: false,
      },
      trigger: { hour: 8, minute: 30 },
    });
    expect(daily?.content.body).toBeUndefined();

    // 08:30 already passed today, so it starts tomorrow
    const times = nagTimes();
    expect(times).toHaveLength(12);
    expect(times[0]).toEqual(new Date("2026-01-11T08:40"));
    expect(times[11]).toEqual(new Date("2026-01-11T10:30"));
  });

  test("does not schedule without notification permission", async () => {
    jest
      .mocked(getPermissionsAsync)
      .mockResolvedValue(permissions({ granted: false }));

    await scheduleReminder(reminder);

    expect(scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  test("cancels everything of a reminder and dismisses its banners", async () => {
    const banner = (reminderId: number, identifier: string) =>
      ({
        request: { identifier, content: { data: { reminderId } } },
      }) as never;
    jest
      .mocked(getPresentedNotificationsAsync)
      .mockResolvedValue([banner(1, "shown-1"), banner(2, "shown-2")]);

    await cancelReminder(1);

    const cancelled = jest
      .mocked(cancelScheduledNotificationAsync)
      .mock.calls.map(([identifier]) => identifier);
    expect(cancelled).toHaveLength(13);
    expect(cancelled).toContain("rem-1-daily");
    expect(cancelled).toContain("rem-1-nag-12");
    expect(dismissNotificationAsync).toHaveBeenCalledTimes(1);
    expect(dismissNotificationAsync).toHaveBeenCalledWith("shown-1");
  });

  test("accepting moves the follow-ups to the next occurrence", async () => {
    tap("ACCEPT");

    const times = nagTimes();
    expect(times).toHaveLength(12);
    expect(times[0]).toEqual(new Date("2026-01-11T08:40"));
  });

  test.each([
    ["SNOOZE_30", 30],
    ["SNOOZE_60", 60],
  ])("%s shifts the follow-ups", async (actionIdentifier, minutes) => {
    tap(actionIdentifier);

    const times = nagTimes();
    expect(times).toHaveLength(12);
    expect(times[0]).toEqual(
      new Date(local("09:00").getTime() + minutes * MINUTE),
    );
    expect(times[1]).toEqual(
      new Date(local("09:00").getTime() + (minutes + 10) * MINUTE),
    );
  });

  test("a plain tap on the notification schedules nothing", async () => {
    tap("expo.modules.notifications.actions.DEFAULT");

    expect(scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  test("ignores a response without reminder data", async () => {
    tap("ACCEPT", {});

    expect(scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  test("handles the same response only once", async () => {
    const response = {
      actionIdentifier: "ACCEPT",
      notification: {
        date: 999,
        request: { identifier: "rem-1-nag-1", content: { data: reminderData } },
      },
    } as unknown as NotificationResponse;

    respond(response);
    respond(response);

    expect(nagTimes()).toHaveLength(12);
  });

  test("reports schedules only after pending scheduling has finished", async () => {
    const scheduled: NotificationRequest[] = [];
    jest
      .mocked(scheduleNotificationAsync)
      .mockImplementation(async (request) => {
        await Promise.resolve();
        scheduled.push({
          identifier: request.identifier,
        } as NotificationRequest);
        return request.identifier ?? "";
      });
    jest
      .mocked(getAllScheduledNotificationsAsync)
      .mockImplementation(async () => [...scheduled]);

    const scheduling = scheduleReminder(reminder);
    const missing = await findRemindersMissingSchedules([reminder]);
    await scheduling;

    expect(missing).toEqual([]);
  });

  test("restores only the reminders with missing schedules", async () => {
    const scheduled = (identifier: string) =>
      ({ identifier }) as NotificationRequest;
    jest
      .mocked(getAllScheduledNotificationsAsync)
      .mockResolvedValue([
        scheduled("rem-1-daily"),
        scheduled("rem-1-nag-3"),
        scheduled("rem-2-daily"),
      ]);
    const reminders = [1, 2, 3].map((id) => ({ ...reminder, id }));

    expect(await findRemindersMissingSchedules(reminders)).toEqual([2, 3]);

    await restoreReminders(reminders);

    const scheduledIds = scheduledRequests().map(
      ({ identifier }) => identifier,
    );
    expect(scheduledIds).toContain("rem-2-daily");
    expect(scheduledIds).toContain("rem-3-nag-1");
    expect(scheduledIds.some((id) => id?.startsWith("rem-1-"))).toBe(false);
  });
});
