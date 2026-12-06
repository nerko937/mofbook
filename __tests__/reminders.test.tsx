import { Linking } from "react-native";
import {
  getPermissionsAsync,
  requestPermissionsAsync,
  type NotificationPermissionsStatus,
} from "expo-notifications";
import { userEvent } from "@testing-library/react-native";
import { screen } from "expo-router/testing-library";
import { makeReminder } from "./helpers/fixtures";
import { mockReminders } from "./helpers/mock-reminder-hooks";
import { renderApp } from "./helpers/router";

jest.mock("@/hooks/reminders", () => ({
  useReminders: jest.fn(),
}));

const permissions = (status: Partial<NotificationPermissionsStatus>) =>
  status as NotificationPermissionsStatus;

describe("<Reminders />", () => {
  beforeEach(() => {
    mockReminders();
  });

  test("adds a reminder", async () => {
    const addReminder = jest.fn();
    mockReminders({ addReminder });

    const user = userEvent.setup();
    await renderApp("/reminders");
    expect(screen.queryAllByTestId("reminder-row")).toHaveLength(0);

    await user.type(screen.getByTestId("reminder-title-input"), "new reminder");
    await user.type(screen.getByTestId("reminder-time-input"), "1200");
    await user.press(screen.getByTestId("reminder-btn-submit"));

    expect(addReminder).toHaveBeenCalledWith({
      title: "new reminder",
      hour: 12,
      minute: 0,
    });
  });

  test("renders stored reminders", async () => {
    mockReminders({
      fetchedReminders: [
        makeReminder({ id: 42, title: "new reminder 1", hour: 12 }),
        makeReminder({ id: 43, title: "new reminder 2", hour: 14 }),
      ],
    });

    await renderApp("/reminders");

    const rows = screen.getAllByTestId("reminder-row");
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent("new reminder 112:00Every day");
    expect(rows[1]).toHaveTextContent("new reminder 214:00Every day");
  });

  test("deletes a reminder only after confirmation", async () => {
    const deleteReminder = jest.fn();
    mockReminders({
      fetchedReminders: [makeReminder({ id: 42 })],
      deleteReminder,
    });

    const user = userEvent.setup();
    await renderApp("/reminders");
    const openDeleteModal = screen.getByTestId("reminder-btn-delete");
    await user.press(openDeleteModal);
    await user.press(screen.getByTestId("delconf-btn-dismiss"));
    expect(deleteReminder).not.toHaveBeenCalled();

    await user.press(openDeleteModal);
    await user.press(screen.getByTestId("delconf-btn-confirm"));
    expect(deleteReminder).toHaveBeenCalledWith(42);
  });

  test("shows ok notification statuses", async () => {
    mockReminders({ fetchedReminders: [makeReminder()] });

    await renderApp("/reminders");

    expect(screen.getByTestId("status-card-maintext")).toHaveTextContent(
      "All reminders activeEverything is set up and running normally.",
    );
    expect(screen.getByTestId("status-card-notifications")).toHaveTextContent(
      "App notificationsEnabled",
    );
    expect(screen.getByTestId("status-card-nags")).toHaveTextContent(
      "Follow-up alertsActive",
    );
  });

  test("shows warning notification statuses and handles the action buttons", async () => {
    mockReminders({ fetchedReminders: [makeReminder()] });
    const openSettings = jest
      .spyOn(Linking, "openSettings")
      .mockResolvedValue();
    jest
      .mocked(getPermissionsAsync)
      .mockResolvedValueOnce(
        permissions({ granted: false, canAskAgain: false }),
      );
    jest
      .mocked(requestPermissionsAsync)
      .mockResolvedValueOnce(permissions({ granted: false }));

    const user = userEvent.setup();
    await renderApp("/reminders");

    expect(screen.getByTestId("status-card-maintext")).toHaveTextContent(
      "Action neededSome reminder settings need your attention.",
    );
    expect(screen.getByTestId("status-card-notifications")).toHaveTextContent(
      "App notificationsTurned offTurn On",
    );
    expect(screen.getByTestId("status-card-nags")).toHaveTextContent(
      "Follow-up alertsActive",
    );

    // Also add nags restore button later
    await user.press(screen.getByTestId("status-btn-notifications-enable"));
    expect(openSettings).toHaveBeenCalled();
  });

  test("shows standby notification statuses", async () => {
    await renderApp("/reminders");

    expect(screen.getByTestId("status-card-maintext")).toHaveTextContent(
      "No reminders setAdd a daily reminder below to get started.",
    );
    expect(screen.getByTestId("status-card-notifications")).toHaveTextContent(
      "App notificationsEnabled",
    );
    expect(screen.getByTestId("status-card-nags")).toHaveTextContent(
      "Follow-up alertsStandby",
    );
  });
});
