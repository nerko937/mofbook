import { act } from "react";
import { Text } from "react-native";
import { router } from "expo-router";
import { renderRouter, screen, waitFor } from "expo-router/testing-library";
import AppStack from "@/components/layout/AppStack";
import { setupUser } from "../helpers/router";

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

describe("Header buttons", () => {
  test("main path has menu icon", async () => {
    await renderStack("/");
    expect(screen.getByTestId("stack-btn-menu")).toBeOnTheScreen();
    expect(screen.queryByTestId("stack-btn-back")).not.toBeOnTheScreen();
  });

  test("reminders path has menu icon", async () => {
    await renderStack("/reminders");
    expect(screen).toHavePathname("/reminders");
    expect(screen.getByTestId("stack-btn-menu")).toBeOnTheScreen();
    expect(screen.queryByTestId("stack-btn-back")).not.toBeOnTheScreen();
  });

  test("main and todo roundtrip with icons check", async () => {
    const user = setupUser();
    await renderStack("/");
    expect(screen.getByTestId("stack-btn-menu")).toBeOnTheScreen();

    act(() => router.push("/todos/42"));

    await waitFor(() => expect(screen).toHavePathname("/todos/42"));
    expect(screen.getByTestId("stack-btn-back")).toBeOnTheScreen();
    expect(screen.queryByTestId("stack-btn-menu")).not.toBeOnTheScreen();

    await user.press(screen.getByTestId("stack-btn-back"));
    expect(screen.getByTestId("stack-btn-menu")).toBeOnTheScreen();
    expect(screen.queryByTestId("stack-btn-back")).not.toBeOnTheScreen();
  });
});

describe("Navigation menu", () => {
  test("is closed until the menu button is pressed", async () => {
    const user = setupUser();
    await renderStack("/");
    expect(screen.queryByTestId("nav-view-menu")).not.toBeOnTheScreen();

    await user.press(screen.getByTestId("stack-btn-menu"));

    expect(screen.getByTestId("nav-view-menu")).toBeOnTheScreen();
    expect(screen.getByTestId("nav-card-todos")).toBeOnTheScreen();
    expect(screen.getByTestId("nav-card-reminders")).toBeOnTheScreen();
  });

  test("close button hides the menu", async () => {
    const user = setupUser();
    await renderStack("/");
    await user.press(screen.getByTestId("stack-btn-menu"));
    expect(screen.getByTestId("nav-view-menu")).toBeOnTheScreen();

    await user.press(screen.getByTestId("nav-btn-close"));

    expect(screen.queryByTestId("nav-view-menu")).not.toBeOnTheScreen();
  });

  test("selecting Reminders navigates there and closes the menu", async () => {
    const user = setupUser();
    await renderStack("/");
    await user.press(screen.getByTestId("stack-btn-menu"));

    await user.press(screen.getByTestId("nav-card-reminders"));

    await waitFor(() => expect(screen).toHavePathname("/reminders"));
    expect(screen.queryByTestId("nav-view-menu")).not.toBeOnTheScreen();
    expect(screen.getByTestId("stub-view-reminders")).toBeOnTheScreen();
  });

  test("the card of the current path is disabled", async () => {
    const user = setupUser();
    await renderStack("/reminders");
    await user.press(screen.getByTestId("stack-btn-menu"));

    expect(screen.getByTestId("nav-card-reminders")).toBeDisabled();
    expect(screen.getByTestId("nav-card-todos")).toBeEnabled();
  });
});
