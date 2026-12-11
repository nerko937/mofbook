import { screen } from "expo-router/testing-library";
import { act, fireEvent, userEvent } from "@testing-library/react-native";
import { router } from "expo-router";
import { getReorderableListProps } from "../helpers/reorderable-list-mock";
import { header, item } from "../helpers/fixtures";
import { mockTodo, mockTodoItems, mockTodos } from "../helpers/mock-todo-hooks";
import { renderApp } from "../helpers/router";
import { getItemBgClass } from "@/styles/item-colors";

jest.mock("@/hooks/todos", () => ({
  useTodos: jest.fn(),
  useTodo: jest.fn(),
  useTodoItems: jest.fn(),
}));

const HEADER = "Group header";

/** Two groups with one item each. */
const twoGroups = () => [
  header(1, 0),
  item(2, "todo 1"),
  header(3, 1),
  item(4, "todo 2"),
];

const rowLabels = () =>
  screen
    .getAllByTestId("todo-item-row")
    .map((row) => row.props.accessibilityLabel);

/** Fires what the list does when a drag ends (the list itself is mocked). */
const dropRow = (event: { from: number; to: number }) =>
  act(async () => {
    getReorderableListProps().onReorder(event);
  });

describe("<TodoDetails />", () => {
  beforeEach(() => {
    mockTodos();
    mockTodo();
    mockTodoItems();
  });

  test("adds a header before the first item", async () => {
    const addTodoItem = jest.fn().mockResolvedValue(true);
    const addTodoHeader = jest.fn().mockResolvedValue(true);
    mockTodoItems({ addTodoItem, addTodoHeader });

    const user = userEvent.setup();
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

  test("adds only the item to a non-empty list", async () => {
    const addTodoItem = jest.fn();
    const addTodoHeader = jest.fn();
    mockTodoItems({
      fetchedItems: [header(1, 0), item(2, "todo 1")],
      addTodoItem,
      addTodoHeader,
    });

    const user = userEvent.setup();
    await renderApp("/todos/1");
    await user.type(screen.getByTestId("text-submitter-input"), "todo 2");
    await user.press(screen.getByTestId("text-submitter-btn-submit"));

    expect(addTodoItem).toHaveBeenCalledWith({
      todoId: 1,
      content: "todo 2",
    });
    expect(addTodoHeader).not.toHaveBeenCalled();
  });

  test("adds a header", async () => {
    const addTodoHeader = jest.fn();
    mockTodoItems({ addTodoHeader });

    const user = userEvent.setup();
    await renderApp("/todos/1");
    await user.press(screen.getByTestId("todo-btn-add-header"));

    expect(addTodoHeader).toHaveBeenCalledWith(1);
  });

  test("renders headers and items in order", async () => {
    mockTodoItems({
      fetchedItems: twoGroups(),
    });

    await renderApp("/todos/1");

    const rows = screen.getAllByTestId("todo-item-row");
    expect(rowLabels()).toEqual([HEADER, "todo 1", HEADER, "todo 2"]);
    const colorBars = screen.getAllByTestId("header-color-bar");
    expect(colorBars).toHaveLength(2);
    expect(colorBars[0]).toHaveProp(
      "className",
      expect.stringContaining(getItemBgClass(0)),
    );
    expect(colorBars[1]).toHaveProp(
      "className",
      expect.stringContaining(getItemBgClass(1)),
    );
    for (const row of rows) expect(row).not.toBeChecked();
  });

  test("moves an item", async () => {
    const moveTodoItem = jest.fn();
    mockTodoItems({
      fetchedItems: twoGroups(),
      moveTodoItem,
    });
    await renderApp("/todos/1");

    // drag "todo 1" below "todo 2", into the second group
    await dropRow({ from: 1, to: 3 });

    expect(moveTodoItem).toHaveBeenCalledWith(2, 4);
  });

  test("moves a header", async () => {
    const moveTodoItem = jest.fn();
    mockTodoItems({
      fetchedItems: twoGroups(),
      moveTodoItem,
    });
    await renderApp("/todos/1");

    // drag the second header to the top
    await dropRow({ from: 2, to: 0 });

    expect(moveTodoItem).toHaveBeenCalledWith(3, 1);
  });

  test("does nothing when a row is dropped where it was", async () => {
    const moveTodoItem = jest.fn();
    mockTodoItems({
      fetchedItems: [header(1, 0), item(2, "todo 1")],
      moveTodoItem,
    });
    await renderApp("/todos/1");

    await dropRow({ from: 1, to: 1 });

    expect(moveTodoItem).not.toHaveBeenCalled();
    expect(rowLabels()).toEqual([HEADER, "todo 1"]);
  });

  test("deletes checked items and headers", async () => {
    const deleteTodoItems = jest.fn().mockResolvedValue(true);
    mockTodoItems({
      fetchedItems: [
        header(1, 0),
        item(2, "todo 1"),
        item(3, "todo 2"),
        header(4, 1),
        item(5, "todo 3"),
        item(6, "todo 4"),
        header(7, 2),
        item(8, "todo 5"),
        item(9, "todo 6"),
      ],
      deleteTodoItems,
    });

    const user = userEvent.setup();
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

    await user.press(screen.getByTestId("delete-items-btn-delete-checked"));
    expect(deleteTodoItems).toHaveBeenCalledWith([1, 2, 3, 5, 7, 8, 9]);
  });

  test("deletes the todo only after confirmation", async () => {
    const deleteTodo = jest.fn().mockResolvedValue(true);
    mockTodo({ deleteTodo });

    const user = userEvent.setup();
    // Start on the list and push the details on top, so deleting has a
    // screen to go back to.
    await renderApp("/");
    await act(async () => {
      router.push("/todos/1");
    });

    const openDeleteModal = await screen.findByTestId(
      "delete-todo-btn-open-modal",
    );
    await user.press(openDeleteModal);
    await user.press(screen.getByTestId("delconf-btn-dismiss"));
    expect(deleteTodo).not.toHaveBeenCalled();

    await user.press(openDeleteModal);
    await user.press(screen.getByTestId("delconf-btn-confirm"));
    expect(deleteTodo).toHaveBeenCalledWith(1);
    expect(screen).toHavePathname("/");
  });

  test("stays on the todo when deleting fails", async () => {
    const deleteTodo = jest.fn().mockResolvedValue(false);
    mockTodo({ deleteTodo });

    const user = userEvent.setup();
    await renderApp("/");
    await act(async () => {
      router.push("/todos/1");
    });

    await user.press(await screen.findByTestId("delete-todo-btn-open-modal"));
    await user.press(screen.getByTestId("delconf-btn-confirm"));

    expect(deleteTodo).toHaveBeenCalledWith(1);
    expect(screen).toHavePathname("/todos/1");
  });
});
