import { Alert } from "react-native";
import { alertOnError } from "@/utils/alert-on-error";

describe("alertOnError", () => {
  beforeEach(() => {
    jest.spyOn(Alert, "alert").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("returns true and stays silent when the action succeeds", async () => {
    const action = jest.fn().mockResolvedValue(undefined);
    const wrapped = alertOnError("Failed", action);

    await expect(wrapped("a", 1)).resolves.toBe(true);
    expect(action).toHaveBeenCalledWith("a", 1);
    expect(Alert.alert).not.toHaveBeenCalled();
  });

  test("returns false and alerts when the action rejects", async () => {
    const wrapped = alertOnError(
      "Failed",
      jest.fn().mockRejectedValue(new Error("db")),
    );

    await expect(wrapped()).resolves.toBe(false);
    expect(Alert.alert).toHaveBeenCalledWith("Failed", "Please try again.");
  });

  test("catches synchronous throws too", async () => {
    const wrapped = alertOnError("Failed", () => {
      throw new Error("sync");
    });

    await expect(wrapped()).resolves.toBe(false);
    expect(Alert.alert).toHaveBeenCalled();
  });
});
