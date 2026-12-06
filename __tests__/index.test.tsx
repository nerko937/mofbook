import { userEvent } from "@testing-library/react-native";
import { screen, waitFor } from "expo-router/testing-library";
import { header, makeTodo } from "./helpers/fixtures";
import { mockTodo, mockTodoItems, mockTodos } from "./helpers/mock-todo-hooks";
import { renderApp } from "./helpers/router";

jest.mock("@/hooks/todos", () => ({
  useTodos: jest.fn(),
  useTodo: jest.fn(),
  useTodoItems: jest.fn(),
}));

describe("<Index />", () => {
  beforeEach(() => {
    mockTodos();
    mockTodo();
    mockTodoItems();
  });

  test("adds a todo", async () => {
    const addTodo = jest.fn();
    mockTodos({ addTodo });

    const user = userEvent.setup();
    await renderApp("/");
    expect(screen.queryAllByTestId("todo-row")).toHaveLength(0);

    await user.type(screen.getByTestId("text-submitter-input"), "new todo");
    await user.press(screen.getByTestId("text-submitter-btn-submit"));

    expect(addTodo).toHaveBeenCalledWith("new todo");
  });

  test("renders a stored todo with its groups and navigates to its details", async () => {
    const todo = makeTodo({ id: 42, name: "new todo" });
    mockTodos({
      fetchedTodos: [todo],
      headersByTodoId: new Map([
        [42, [header(1, 0, { todoId: 42 }), header(2, 1, { todoId: 42 })]],
      ]),
    });
    mockTodo({ getTodo: jest.fn().mockResolvedValue(todo) });

    const user = userEvent.setup();
    await renderApp("/");
    expect(screen.getByTestId("todo-row")).toHaveTextContent(
      "new todo2 sections",
    );
    expect(screen.getAllByTestId("group-circle")).toHaveLength(2);

    await user.press(screen.getByTestId("todo-row"));

    await waitFor(() => expect(screen).toHavePathname("/todos/42"));
  });
});
