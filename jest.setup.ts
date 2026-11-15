jest.mock("@/global.css", () => ({}));
jest.mock("lucide-nativewind", () => new Proxy({}, { get: (_, name) => (name === "__esModule" ? false : () => null) }));
