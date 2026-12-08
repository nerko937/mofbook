jest.mock("react-native-reanimated", () =>
  require("react-native-reanimated/mock"),
);
jest.mock("@/global.css", () => ({}));
jest.mock(
  "lucide-nativewind",
  () =>
    new Proxy(
      {},
      { get: (_, name) => (name === "__esModule" ? false : () => null) },
    ),
);

// The real list needs native reanimated/gesture-handler, see the mock module
jest.mock("react-native-reorderable-list", () =>
  require("./__tests__/helpers/reorderable-list-mock"),
);

jest.mock("expo-notifications", () => ({
  getPermissionsAsync: jest
    .fn()
    .mockResolvedValue({ granted: true, canAskAgain: true }),
  requestPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
}));
