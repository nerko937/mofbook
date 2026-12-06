import { screen } from "expo-router/testing-library";
import { renderApp, setupUser } from "./helpers/router";
import { useReminders } from "@/hooks/reminders";
import { getPermissionsAsync, requestPermissionsAsync } from "expo-notifications";
import { Linking } from "react-native";
jest.mock("@/hooks/reminders", () => ({
  useReminders: jest.fn(),
}));

const mockUseReminders = jest.mocked(useReminders);

describe("<Reminders />", () => {
  beforeEach(() => {
    mockUseReminders.mockReturnValue({
      fetchedReminders: [],
      isLoading: false,
      addReminder: jest.fn(),
      deleteReminder: jest.fn(),
    });
  });

  test("add reminder", async () => {
    const addReminder = jest.fn();
    mockUseReminders.mockReturnValue({
      fetchedReminders: [],
      isLoading: false,
      addReminder,
      deleteReminder: jest.fn(),
    });

    const user = setupUser();
    await renderApp("/reminders");
    expect(screen.queryAllByTestId("reminder-row")).toHaveLength(0);

    await user.type(screen.getByTestId("reminder-title-input"), "new reminder");
    await user.type(screen.getByTestId("reminder-time-input"), "1200");
    await user.press(screen.getByTestId("reminder-btn-submit"));

    expect(addReminder).toHaveBeenCalledWith({
      title: "new reminder",
      hour: 12,
      minute: 0
    });
  });

  test("renders stored reminders", async () => {
    const reminders = [
      { id: 42, title: "new reminder 1", hour: 12, minute: 0, colorIndex: 0, createdAt: "2026-01-01" },
      { id: 43, title: "new reminder 2", hour: 14, minute: 0, colorIndex: 1, createdAt: "2026-01-01" },
    ]
    mockUseReminders.mockReturnValue({
      fetchedReminders: reminders,
      isLoading: false,
      addReminder: jest.fn(),
      deleteReminder: jest.fn(),
    });

    await renderApp("/reminders");
    const rows = screen.getAllByTestId("reminder-row")
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent(
      "new reminder 112:00Every day",
    );
    expect(rows[1]).toHaveTextContent(
      "new reminder 214:00Every day",
    );
  });

  test("delete reminder", async () => {
    const reminder = { id: 42, title: "new reminder 1", hour: 12, minute: 0, colorIndex: 0, createdAt: "2026-01-01" }
    const deleteReminder = jest.fn()
    mockUseReminders.mockReturnValue({
      fetchedReminders: [reminder],
      isLoading: false,
      addReminder: jest.fn(),
      deleteReminder,
    });

    const user = setupUser();
    await renderApp("/reminders");
    const openDeleteModal = screen.getByTestId("reminder-btn-delete");
    await user.press(openDeleteModal);
    await user.press(screen.getByTestId("delconf-btn-dismiss"));
    expect(deleteReminder).not.toHaveBeenCalled();

    await user.press(openDeleteModal);
    await user.press(screen.getByTestId("delconf-btn-confirm"));
    expect(deleteReminder).toHaveBeenCalledWith(42);
  });

  test("shows ok notifcation statuses", async () => {
    mockUseReminders.mockReturnValue({
      fetchedReminders: [{ id: 42, title: "new reminder 1", hour: 12, minute: 0, colorIndex: 0, createdAt: "2026-01-01" }],
      isLoading: false,
      addReminder: jest.fn(),
      deleteReminder: jest.fn(),
    });
    await renderApp("/reminders");

    expect(screen.getByTestId("status-card-maintext")).toHaveTextContent(
      "All reminders activeEverything is set up and running normally."
    )
    expect(screen.getByTestId("status-card-notifications")).toHaveTextContent(
      "App notificationsEnabled"
    )
    expect(screen.getByTestId("status-card-nags")).toHaveTextContent(
      "Follow-up alertsActive"
    )
  })

  test("shows warning notifcation statuses and handling action buttons", async () => {
    mockUseReminders.mockReturnValue({
      fetchedReminders: [{ id: 42, title: "new reminder 1", hour: 12, minute: 0, colorIndex: 0, createdAt: "2026-01-01" }],
      isLoading: false,
      addReminder: jest.fn(),
      deleteReminder: jest.fn(),
    });
    const openSettings = jest.spyOn(Linking, "openSettings").mockResolvedValue();
    jest.mocked(getPermissionsAsync).mockResolvedValueOnce({
      granted: false,
      canAskAgain: false,
    } as any)
    jest.mocked(requestPermissionsAsync).mockResolvedValueOnce({
      granted: false,
    } as any)
    const user = setupUser();
    await renderApp("/reminders");

    expect(screen.getByTestId("status-card-maintext")).toHaveTextContent(
      "Action neededSome reminder settings need your attention."
    )
    expect(screen.getByTestId("status-card-notifications")).toHaveTextContent(
      "App notificationsTurned offTurn On"
    )
    expect(screen.getByTestId("status-card-nags")).toHaveTextContent(
      "Follow-up alertsActive"
    )

    // Also add nags restore button later
    await user.press(screen.getByTestId("status-btn-notificationsenable"))
    expect(openSettings).toHaveBeenCalled()
  })

  test("shows standby notifcation statuses", async () => {
    await renderApp("/reminders");

    expect(screen.getByTestId("status-card-maintext")).toHaveTextContent(
      "No reminders setAdd a daily reminder below to get started."
    )
    expect(screen.getByTestId("status-card-notifications")).toHaveTextContent(
      "App notificationsEnabled"
    )
    expect(screen.getByTestId("status-card-nags")).toHaveTextContent(
      "Follow-up alertsStandby"
    )
  })
});
