import { useTodo, useTodoItems, useTodos } from "@/hooks/todos";
import { makeTodo } from "./fixtures";

// These helpers only configure the hooks. Each test file must still declare
// `jest.mock("@/hooks/todos", ...)` itself so that babel-jest hoists it above
// the imports (the real hooks would open the native database).

type Overrides<T extends (...args: never[]) => unknown> = Partial<
  ReturnType<T>
>;

export function mockTodos(overrides: Overrides<typeof useTodos> = {}) {
  jest.mocked(useTodos).mockReturnValue({
    fetchedTodos: [],
    headersByTodoId: new Map(),
    addTodo: jest.fn(),
    isLoading: false,
    ...overrides,
  });
}

export function mockTodo(overrides: Overrides<typeof useTodo> = {}) {
  jest.mocked(useTodo).mockReturnValue({
    getTodo: jest.fn().mockResolvedValue(makeTodo()),
    deleteTodo: jest.fn(),
    ...overrides,
  });
}

export function mockTodoItems(overrides: Overrides<typeof useTodoItems> = {}) {
  jest.mocked(useTodoItems).mockReturnValue({
    fetchedItems: [],
    isLoading: false,
    addTodoItem: jest.fn(),
    addTodoHeader: jest.fn(),
    moveTodoItem: jest.fn(),
    deleteTodoItems: jest.fn(),
    ...overrides,
  });
}
