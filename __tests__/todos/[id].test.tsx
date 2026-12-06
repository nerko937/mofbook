import { screen, waitFor } from "expo-router/testing-library";
import { act, fireEvent } from "@testing-library/react-native";
import { getReorderableListProps } from "../helpers/reorderable-list-mock";
import { useTodoItems, useTodo, useTodos } from "@/hooks/todos";
import { renderApp, setupUser } from "../helpers/router";
import {
  getGroupBgClass,
  MAX_GROUPS,
  pickRandomColorIndex,
} from "@/group-colors";
import type { TodoItem } from "@/db/schema";
import { router } from "expo-router";

jest.mock("@/hooks/todos", () => ({
  useTodos: jest.fn(),
  useTodo: jest.fn(),
  useTodoItems: jest.fn(),
}));

const mockUseTodo = jest.mocked(useTodo);
const mockUseTodos = jest.mocked(useTodos);
const mockUseTodoItems = jest.mocked(useTodoItems);

const item = (id: number, content: string): TodoItem => ({
  id,
  todoId: 1,
  kind: "item",
  content,
  colorIndex: null,
  position: id,
});
const header = (id: number, colorIndex: number): TodoItem => ({
  id,
  todoId: 1,
  kind: "header",
  content: null,
  colorIndex,
  position: id,
});

const HEADER = "Group header";

const rowLabels = () =>
  screen
    .getAllByTestId("todo-item-row")
    .map((row) => row.props.accessibilityLabel);

/** Fires what the list does when a drag ends (the list itself is mocked). */
const dropRow = (event: { from: number; to: number }) =>
  act(async () => {
    getReorderableListProps().onReorder(event);
  });

function mockItems(overrides: Partial<ReturnType<typeof useTodoItems>> = {}) {
  mockUseTodoItems.mockReturnValue({
    fetchedItems: [],
    isLoading: false,
    addTodoItem: jest.fn(),
    addTodoHeader: jest.fn(),
    moveTodoItem: jest.fn(),
    deleteTodoItems: jest.fn(),
    ...overrides,
  });
}

describe("<TodoDetails />", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseTodos.mockReturnValue({
      fetchedTodos: [],
      headersByTodoId: new Map(),
      addTodo: jest.fn(),
      isLoading: false,
    });
    mockUseTodo.mockReturnValue({
      getTodo: jest.fn().mockResolvedValue({
        id: 1,
        name: "Test todo",
        createdAt: "2026-01-01",
      }),
      deleteTodo: jest.fn(),
    });
    mockItems();
  });

  test("adding the first item adds a header before it", async () => {
    const addTodoItem = jest.fn();
    const addTodoHeader = jest.fn();
    mockItems({ addTodoItem, addTodoHeader });

    const user = setupUser();
    await renderApp("/todos/1");
    expect(screen.queryAllByTestId("todo-item-content")).toHaveLength(0);
    expect(addTodoHeader).not.toHaveBeenCalled();

    await user.type(screen.getByTestId("text-submitter-input"), "todo 1");
    await user.press(screen.getByTestId("text-submitter-btn-submit"));

    expect(addTodoHeader).toHaveBeenCalledWith(1);
    expect(addTodoItem).toHaveBeenCalledWith({
      todoId: 1,
      content: "todo 1",
    });
  });

  test("adding to a non-empty list adds only the item", async () => {
    const addTodoItem = jest.fn();
    const addTodoHeader = jest.fn();
    mockItems({
      fetchedItems: [header(1, 0), item(2, "todo 1")],
      addTodoItem,
      addTodoHeader,
    });

    const user = setupUser();
    await renderApp("/todos/1");
    await user.type(screen.getByTestId("text-submitter-input"), "todo 2");
    await user.press(screen.getByTestId("text-submitter-btn-submit"));

    expect(addTodoItem).toHaveBeenCalledWith({
      todoId: 1,
      content: "todo 2",
    });
    expect(addTodoHeader).not.toHaveBeenCalled();
  });

  test("adding a header", async () => {
    const addTodoHeader = jest.fn();
    mockItems({ addTodoHeader });

    const user = setupUser();
    await renderApp("/todos/1");
    await user.press(screen.getByTestId("add-header-btn"));

    expect(addTodoHeader).toHaveBeenCalledWith(1);
  });

  test("renders headers and items in order", async () => {
    mockItems({
      fetchedItems: [
        header(1, 0),
        item(2, "todo 1"),
        header(3, 1),
        item(4, "todo 2"),
      ],
    });

    await renderApp("/todos/1");

    const rows = screen.getAllByTestId("todo-item-row");
    expect(rowLabels()).toEqual([HEADER, "todo 1", HEADER, "todo 2"]);
    const colorBars = screen.getAllByTestId("header-color-bar");
    expect(colorBars).toHaveLength(2);
    expect(colorBars[0]).toHaveProp(
      "className",
      expect.stringContaining(getGroupBgClass(0)),
    );
    expect(colorBars[1]).toHaveProp(
      "className",
      expect.stringContaining(getGroupBgClass(1)),
    );
    for (const row of rows) expect(row).not.toBeChecked();
  });

  test("moving an item", async () => {
    const moveTodoItem = jest.fn();
    mockItems({
      fetchedItems: [
        header(1, 0),
        item(2, "todo 1"),
        header(3, 1),
        item(4, "todo 2"),
      ],
      moveTodoItem,
    });
    await renderApp("/todos/1");

    // drag "todo 1" below "todo 2", into the second group
    await dropRow({ from: 1, to: 3 });

    expect(moveTodoItem).toHaveBeenCalledWith(2, 4);
  });

  test("moving a header", async () => {
    const moveTodoItem = jest.fn();
    mockItems({
      fetchedItems: [
        header(1, 0),
        item(2, "todo 1"),
        header(3, 1),
        item(4, "todo 2"),
      ],
      moveTodoItem,
    });
    await renderApp("/todos/1");

    // drag the second header to the top
    await dropRow({ from: 2, to: 0 });

    expect(moveTodoItem).toHaveBeenCalledWith(3, 1);
  });

  test("dropping a row where it was does nothing", async () => {
    const moveTodoItem = jest.fn();
    mockItems({
      fetchedItems: [header(1, 0), item(2, "todo 1")],
      moveTodoItem,
    });
    await renderApp("/todos/1");

    await dropRow({ from: 1, to: 1 });

    expect(moveTodoItem).not.toHaveBeenCalled();
    expect(rowLabels()).toEqual([HEADER, "todo 1"]);
  });

  test("picks a random free color index, never a taken one", () => {
    const taken = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    expect(pickRandomColorIndex(taken)).toBe(9);
    expect(pickRandomColorIndex([...taken, 9])).toBeUndefined();

    jest.spyOn(Math, "random").mockReturnValue(0);
    expect(pickRandomColorIndex([0])).toBe(1);
    jest.spyOn(Math, "random").mockReturnValue(0.999);
    expect(pickRandomColorIndex([0])).toBe(MAX_GROUPS - 1);
    jest.restoreAllMocks();
  });

  test("deleting items and headers", async () => {
    const deleteTodoItems = jest.fn();
    mockItems({
      fetchedItems: [
        header(1, 0),
        item(2, "todo 1"),
        item(3, "todo 2"),
        header(4, 1),
        item(5, "todo 3"),
        item(6, "todo 3"),
        header(7, 2),
        item(8, "todo 3"),
        item(9, "todo 3"),
      ],
      deleteTodoItems,
    });

    const user = setupUser();
    await renderApp("/todos/1");

    // Rows use a short long-press delay for dragging, which user.press()'s
    // simulated 130ms hold would trigger, so fire the tap directly.
    const rows = screen.getAllByTestId("todo-item-row");
    await fireEvent.press(rows[0]!);
    expect(rows[0]).toBeChecked();
    expect(rows[1]).toBeChecked();
    expect(rows[2]).toBeChecked();
    expect(rows[3]).not.toBeChecked();
    await fireEvent.press(rows[4]!);
    expect(rows[4]).toBeChecked();
    expect(rows[5]).not.toBeChecked();
    await fireEvent.press(rows[6]!);
    expect(rows[7]).toBeChecked();
    expect(rows[8]).toBeChecked();

    await user.press(screen.getByTestId("delete-items-btn-del-checked"));
    expect(deleteTodoItems).toHaveBeenCalledWith([1, 2, 3, 5, 7, 8, 9]);
  });

  test("delete todo", async () => {
    const deleteTodo = jest.fn();
    mockUseTodo.mockReturnValue({
      getTodo: jest.fn().mockResolvedValue({
        id: 1,
        name: "Test todo",
        createdAt: "2026-01-01",
      }),
      deleteTodo,
    });

    const user = setupUser();
    await renderApp("/");
    await act(async () => {
      router.push("/todos/1");
    });

    const openDeleteModal = await waitFor(() =>
      screen.getByTestId("delete-todo-btn-modal-opn"),
    );
    await user.press(openDeleteModal);
    await user.press(screen.getByTestId("todo-del-conf-btn-dismiss"));
    expect(deleteTodo).not.toHaveBeenCalled();

    await user.press(openDeleteModal);
    await user.press(screen.getByTestId("todo-del-conf-btn-confirm"));
    expect(deleteTodo).toHaveBeenCalledWith(1);
    expect(screen).toHavePathname("/");
  });
});
