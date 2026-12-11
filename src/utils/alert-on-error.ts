import { Alert } from "react-native";

/**
 * Wraps an action so a failure shows an alert instead of an unhandled rejection.
 * Resolves `true` on success and `false` on failure so callers can skip follow-up steps.
 */
export function alertOnError<A extends unknown[]>(
  title: string,
  action: (...args: A) => unknown,
) {
  return async (...args: A): Promise<boolean> => {
    try {
      await action(...args);
      return true;
    } catch {
      Alert.alert(title, "Please try again.");
      return false;
    }
  };
}
