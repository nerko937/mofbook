import { screen, waitFor } from "expo-router/testing-library";
import { useTodoItems, useTodo, useTodos } from "@/hooks/todos";
import { renderApp, setupUser } from "./helpers/router";

jest.mock("@/hooks/todos", () => ({
  useTodos: jest.fn(),
  useTodo: jest.fn(),
  useTodoItems: jest.fn(),
}));

const mockUseTodos = jest.mocked(useTodos);
const mockUseTodo = jest.mocked(useTodo);
const mockUseTodoItems = jest.mocked(useTodoItems);

describe("<Index />", () => {
  beforeEach(() => {
    mockUseTodos.mockReturnValue({
      fetchedTodos: [],
      headersByTodoId: new Map(),
      addTodo: jest.fn(),
      isLoading: false,
    });
    mockUseTodo.mockReturnValue({
      getTodo: jest.fn(),
      deleteTodo: jest.fn(),
    });
    mockUseTodoItems.mockReturnValue({
      fetchedItems: [],
      isLoading: false,
      addTodoItem: jest.fn(),
      addTodoHeader: jest.fn(),
      ensureFirstHeader: jest.fn(),
      moveTodoItem: jest.fn(),
      deleteTodoItems: jest.fn(),
    });
  });

  test("add todo", async () => {
    const addTodo = jest.fn();
    mockUseTodos.mockReturnValue({
      fetchedTodos: [],
      headersByTodoId: new Map(),
      addTodo,
      isLoading: false,
    });

    const user = setupUser();
    await renderApp("/");
    expect(screen.queryAllByTestId("todo-row")).toHaveLength(0);

    await user.type(screen.getByTestId("text-submitter-input"), "new todo");
    await user.press(screen.getByTestId("text-submitter-btn-submit"));

    expect(addTodo).toHaveBeenCalledWith("new todo");
  });

  test("renders a stored todo with its groups and navigates to its details", async () => {
    const todo = { id: 42, name: "new todo", createdAt: "2026-01-01" };
    mockUseTodos.mockReturnValue({
      fetchedTodos: [todo],
      headersByTodoId: new Map([
        [
          42,
          [
            {
              id: 1,
              todoId: 42,
              kind: "header",
              content: null,
              position: 1,
              colorIndex: 0,
            },
            {
              id: 2,
              todoId: 42,
              kind: "header",
              content: null,
              position: 2,
              colorIndex: 1,
            },
          ],
        ],
      ]),
      addTodo: jest.fn(),
      isLoading: false,
    });
    mockUseTodo.mockReturnValue({
      getTodo: jest.fn().mockResolvedValue(todo),
      deleteTodo: jest.fn(),
    });

    const user = setupUser();
    await renderApp("/");
    expect(screen.getByTestId("todo-row")).toHaveTextContent(
      "new todo2 sections",
    );
    expect(screen.getAllByTestId("group-circle")).toHaveLength(2);

    await user.press(screen.getByTestId("todo-row"));

    await waitFor(() => expect(screen).toHavePathname("/todos/42"));
  });
});
