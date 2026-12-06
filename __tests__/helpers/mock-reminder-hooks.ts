import { useReminders } from "@/hooks/reminders";

// Only configures the hook. The test file must still declare
// `jest.mock("@/hooks/reminders", ...)` itself, see mock-todo-hooks.ts.

export function mockReminders(
  overrides: Partial<ReturnType<typeof useReminders>> = {},
) {
  jest.mocked(useReminders).mockReturnValue({
    fetchedReminders: [],
    isLoading: false,
    addReminder: jest.fn(),
    deleteReminder: jest.fn(),
    ...overrides,
  });
}
