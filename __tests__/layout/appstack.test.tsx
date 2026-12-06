import { Text } from "react-native";
import { act, userEvent } from "@testing-library/react-native";
import { router } from "expo-router";
import { renderRouter, screen, waitFor } from "expo-router/testing-library";
import AppStack from "@/components/layout/AppStack";

// AppStack is tested against stub routes: no real screens, no DB hooks.
// <AppStack /> without <Screen> children registers every route by itself;
// the real layout only adds titles on top of that.
function renderStack(initialUrl: string) {
  return renderRouter(
    {
      _layout: () => <AppStack />,
      index: () => <Text testID="stub-view-home">home screen</Text>,
      reminders: () => (
        <Text testID="stub-view-reminders">reminders screen</Text>
      ),
      "todos/[id]": () => <Text testID="stub-view-todo">todo screen</Text>,
    },
    { initialUrl },
  );
}

describe("<AppStack /> header buttons", () => {
  test("shows the menu icon on the main path", async () => {
    await renderStack("/");
    expect(screen.getByTestId("stack-btn-menu")).toBeOnTheScreen();
    expect(screen.queryByTestId("stack-btn-back")).not.toBeOnTheScreen();
  });

  test("shows the menu icon on the reminders path", async () => {
    await renderStack("/reminders");
    expect(screen).toHavePathname("/reminders");
    expect(screen.getByTestId("stack-btn-menu")).toBeOnTheScreen();
    expect(screen.queryByTestId("stack-btn-back")).not.toBeOnTheScreen();
  });

  test("swaps the menu icon for a back icon on a todo and back again", async () => {
    const user = userEvent.setup();
    await renderStack("/");
    expect(screen.getByTestId("stack-btn-menu")).toBeOnTheScreen();

    await act(async () => {
      router.push("/todos/42");
    });

    await waitFor(() => expect(screen).toHavePathname("/todos/42"));
    expect(screen.getByTestId("stack-btn-back")).toBeOnTheScreen();
    expect(screen.queryByTestId("stack-btn-menu")).not.toBeOnTheScreen();

    await user.press(screen.getByTestId("stack-btn-back"));
    expect(screen.getByTestId("stack-btn-menu")).toBeOnTheScreen();
    expect(screen.queryByTestId("stack-btn-back")).not.toBeOnTheScreen();
  });
});

describe("<AppStack /> navigation menu", () => {
  test("stays closed until the menu button is pressed", async () => {
    const user = userEvent.setup();
    await renderStack("/");
    expect(screen.queryByTestId("nav-view-menu")).not.toBeOnTheScreen();

    await user.press(screen.getByTestId("stack-btn-menu"));

    expect(screen.getByTestId("nav-view-menu")).toBeOnTheScreen();
    expect(screen.getByTestId("nav-card-todos")).toBeOnTheScreen();
    expect(screen.getByTestId("nav-card-reminders")).toBeOnTheScreen();
  });

  test("hides the menu with the close button", async () => {
    const user = userEvent.setup();
    await renderStack("/");
    await user.press(screen.getByTestId("stack-btn-menu"));
    expect(screen.getByTestId("nav-view-menu")).toBeOnTheScreen();

    await user.press(screen.getByTestId("nav-btn-close"));

    expect(screen.queryByTestId("nav-view-menu")).not.toBeOnTheScreen();
  });

  test("navigates to Reminders and closes the menu when it is selected", async () => {
    const user = userEvent.setup();
    await renderStack("/");
    await user.press(screen.getByTestId("stack-btn-menu"));

    await user.press(screen.getByTestId("nav-card-reminders"));

    await waitFor(() => expect(screen).toHavePathname("/reminders"));
    expect(screen.queryByTestId("nav-view-menu")).not.toBeOnTheScreen();
    expect(screen.getByTestId("stub-view-reminders")).toBeOnTheScreen();
  });

  test("disables the card of the current path", async () => {
    const user = userEvent.setup();
    await renderStack("/reminders");
    await user.press(screen.getByTestId("stack-btn-menu"));

    expect(screen.getByTestId("nav-card-reminders")).toBeDisabled();
    expect(screen.getByTestId("nav-card-todos")).toBeEnabled();
  });
});
