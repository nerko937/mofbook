import { render, screen, userEvent } from "@testing-library/react-native";
import WelcomeScreen from "@/components/layout/WelcomeScreen";

describe("<WelcomeScreen />", () => {
  test("fresh starting", async () => {
    const user = userEvent.setup();
    const onStartFresh = jest.fn();
    await render(
      <WelcomeScreen onStartFresh={onStartFresh} onImportData={jest.fn()} />,
    );

    await user.press(screen.getByTestId("welcome-btn-start"));

    expect(onStartFresh).toHaveBeenCalledTimes(1);
  });

  test("importing backup", async () => {
    const user = userEvent.setup();
    const onImportData = jest.fn();
    await render(
      <WelcomeScreen onStartFresh={jest.fn()} onImportData={onImportData} />,
    );

    await user.press(screen.getByTestId("welcome-btn-import"));

    expect(onImportData).toHaveBeenCalledTimes(1);
  });
});
