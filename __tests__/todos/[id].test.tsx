import { screen, waitFor } from 'expo-router/testing-library';
import { useTodoGroups, useTodoItems, useTodo, useTodos } from '@/hooks/todos';
import { renderApp, setupUser } from '../helpers/router';
import {
  getGroupBorderLeftClass,
  MAX_GROUPS,
  pickRandomColorIndex,
} from '@/group-colors';

jest.mock('@/hooks/todos', () => ({
  useTodos: jest.fn(),
  useTodo: jest.fn(),
  useTodoGroups: jest.fn(),
  useTodoItems: jest.fn(),
}));

const mockUseTodo = jest.mocked(useTodo);
const mockUseTodos = jest.mocked(useTodos);
const mockUseTodoGroups = jest.mocked(useTodoGroups);
const mockUseTodoItems = jest.mocked(useTodoItems);

describe('<TodoDetails />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseTodos.mockReturnValue({
      fetchedTodos: [],
      groupsByTodoId: new Map(),
      addTodo: jest.fn(),
    });
    mockUseTodo.mockReturnValue({
      getTodo: jest.fn().mockResolvedValue({
        id: 1,
        name: 'Test todo',
        createdAt: '2026-01-01',
      }),
      deleteTodo: jest.fn(),
    });
    mockUseTodoGroups.mockReturnValue({
      fetchedGroups: [
        { id: 1, todoId: 1, position: 1, colorIndex: 0 },
        { id: 2, todoId: 1, position: 2, colorIndex: 1 },
      ],
      addTodoGroup: jest.fn(),
      ensureFirstGroup: jest.fn(),
    });
    mockUseTodoItems.mockReturnValue({
      fetchedItems: [],
      addTodoItem: jest.fn(),
      deleteTodoItems: jest.fn(),
    });
  });

  test('adding todo items', async () => {
    const addTodoItem = jest.fn();
    mockUseTodoItems.mockReturnValue({
      fetchedItems: [],
      addTodoItem,
      deleteTodoItems: jest.fn(),
    });

    const user = setupUser();
    await renderApp('/todos/1');
    expect(screen.queryAllByTestId('todo-item-content')).toHaveLength(0);

    await user.type(screen.getByTestId('text-submitter-input'), 'todo 1');
    await user.press(screen.getByTestId('text-submitter-btn-submit'));

    expect(addTodoItem).toHaveBeenCalledWith({
      groupId: 2,
      content: 'todo 1',
    });

    await user.press(screen.getByTestId('group-picker-btn-change'));
    await user.press(screen.getAllByTestId('group-picker-btn-select')[0]!);

    await user.type(screen.getByTestId('text-submitter-input'), 'todo 2');
    await user.press(screen.getByTestId('text-submitter-btn-submit'));

    expect(addTodoItem).toHaveBeenCalledWith({
      groupId: 1,
      content: 'todo 2',
    });
  });

  test('renders todo items with groups from the hook', async () => {
    mockUseTodoItems.mockReturnValue({
      fetchedItems: [
        {
          item: { id: 1, groupId: 1, content: 'todo 1', position: 1 },
          group: { id: 1, todoId: 1, position: 1, colorIndex: 0 },
        },
        {
          item: { id: 2, groupId: 2, content: 'todo 2', position: 2 },
          group: { id: 2, todoId: 1, position: 2, colorIndex: 1 },
        },
      ],
      addTodoItem: jest.fn(),
      deleteTodoItems: jest.fn(),
    });

    await renderApp('/todos/1');

    const contents = screen.getAllByTestId('todo-item-content');
    expect(contents).toHaveLength(2);
    expect(contents[0]).toHaveTextContent('todo 1');
    expect(contents[1]).toHaveTextContent('todo 2');

    const cards = screen.getAllByTestId('todo-group-card');
    expect(cards).toHaveLength(2);
    expect(cards[0]).toHaveProp('className', expect.stringContaining(getGroupBorderLeftClass(0)));
    expect(cards[1]).toHaveProp('className', expect.stringContaining(getGroupBorderLeftClass(1)));

    const checkboxes = screen.getAllByTestId('todo-item-chbox');
    expect(checkboxes).toHaveLength(2);
    expect(checkboxes[0]).not.toBeChecked();
    expect(checkboxes[1]).not.toBeChecked();
  });

  test('adding new group', async () => {
    const addTodoGroup = jest.fn();
    mockUseTodoGroups.mockReturnValue({
      fetchedGroups: [{ id: 1, todoId: 1, position: 1, colorIndex: 0 }],
      addTodoGroup: addTodoGroup,
      ensureFirstGroup: jest.fn(),
    });

    const user = setupUser();
    await renderApp('/todos/1');

    await user.press(screen.getByTestId('group-picker-btn-change'));
    await user.press(screen.getByTestId('group-picker-btn-add'));
    expect(addTodoGroup).toHaveBeenCalledWith({
      todoId: 1,
      position: 2,
      colorIndex: expect.any(Number),
    });
    const { colorIndex } = addTodoGroup.mock.calls[0][0];
    expect(colorIndex).not.toBe(0);
    expect(colorIndex).toBeGreaterThanOrEqual(0);
    expect(colorIndex).toBeLessThan(MAX_GROUPS);
  });

  test('picks a random free color index, never a taken one', () => {
    const taken = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    expect(pickRandomColorIndex(taken)).toBe(9);
    expect(pickRandomColorIndex([...taken, 9])).toBeUndefined();

    jest.spyOn(Math, 'random').mockReturnValue(0);
    expect(pickRandomColorIndex([0])).toBe(1);
    jest.spyOn(Math, 'random').mockReturnValue(0.999);
    expect(pickRandomColorIndex([0])).toBe(MAX_GROUPS - 1);
    jest.restoreAllMocks();
  });

  test('ensures the first group exists when entering a todo', async () => {
    const ensureFirstGroup = jest.fn();
    mockUseTodoGroups.mockReturnValue({
      fetchedGroups: [],
      addTodoGroup: jest.fn(),
      ensureFirstGroup,
    });

    await renderApp('/todos/1');

    expect(ensureFirstGroup).toHaveBeenCalledWith(1);
  });

  test('deleting todo items', async () => {
    const deleteTodoItems = jest.fn();
    mockUseTodoItems.mockReturnValue({
      fetchedItems: [
        {
          item: { id: 1, groupId: 1, content: 'todo 1', position: 1 },
          group: { id: 1, todoId: 1, position: 1, colorIndex: 0 },
        },
        {
          item: { id: 2, groupId: 2, content: 'todo 2', position: 2 },
          group: { id: 2, todoId: 1, position: 2, colorIndex: 1 },
        },
        {
          item: { id: 3, groupId: 3, content: 'todo 3', position: 3 },
          group: { id: 3, todoId: 1, position: 3, colorIndex: 2 },
        },
      ],
      addTodoItem: jest.fn(),
      deleteTodoItems: deleteTodoItems,
    });

    const user = setupUser();
    await renderApp('/todos/1');

    expect(screen.queryByTestId('delete-items-btn-del-checked')).toBe(null);

    const checkboxes = screen.getAllByTestId('todo-item-chbox');
    // check one by pressing checkbox
    await user.press(checkboxes[0]!);
    // check second by pressing row
    const rows = screen.getAllByTestId('todo-item-row');
    await user.press(rows[1]!);

    await user.press(screen.getByTestId('delete-items-btn-del-checked'));
    expect(deleteTodoItems).toHaveBeenCalledWith([1, 2]);
  });

  test('delete todo', async () => {
    const deleteTodo = jest.fn();
    mockUseTodo.mockReturnValue({
      getTodo: jest.fn().mockResolvedValue({
        id: 1,
        name: 'Test todo',
        createdAt: '2026-01-01',
      }),
      deleteTodo,
    });

    const user = setupUser();
    await renderApp('/todos/1');

    const openDeleteModal = await waitFor(() =>
      screen.getByTestId('delete-todo-btn-modal-opn'),
    );
    await user.press(openDeleteModal);
    await user.press(screen.getByTestId('todo-del-conf-btn-dismiss'));
    expect(deleteTodo).not.toHaveBeenCalled();

    await user.press(openDeleteModal);
    await user.press(screen.getByTestId('todo-del-conf-btn-confirm'));
    expect(deleteTodo).toHaveBeenCalledWith(1);
    expect(screen).toHavePathname('/');
  });
});
