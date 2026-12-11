import { userEvent } from "@testing-library/react-native";
import { screen } from "expo-router/testing-library";
import { renderApp } from "./helpers/router";
import { useDbExport } from "@/hooks/db-export";

jest.mock("@/hooks/db-export", () => ({
  useDbExport: jest.fn(),
}));

describe("<Export />", () => {
  test("exports backup", async () => {
    const exportBackup = jest.fn();
    jest.mocked(useDbExport).mockReturnValue({
      exportBackup,
    });

    const user = userEvent.setup();
    await renderApp("/export");
    await user.press(screen.getByTestId("export-btn-export"));
    expect(exportBackup).toHaveBeenCalled();
  });
});
