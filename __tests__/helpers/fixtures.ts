import type { Reminder, Todo, TodoItem } from "@/db/schema";

export const makeTodo = (overrides: Partial<Todo> = {}): Todo => ({
  id: 1,
  name: "Test todo",
  createdAt: "2026-01-01",
  ...overrides,
});

export const makeReminder = (overrides: Partial<Reminder> = {}): Reminder => ({
  id: 1,
  title: "Test reminder",
  hour: 12,
  minute: 0,
  colorIndex: 0,
  createdAt: "2026-01-01",
  ...overrides,
});

/** A plain list item; `position` follows `id` unless overridden. */
export const item = (
  id: number,
  content: string,
  overrides: Partial<TodoItem> = {},
): TodoItem => ({
  id,
  todoId: 1,
  kind: "item",
  content,
  colorIndex: null,
  position: id,
  ...overrides,
});

/** A group header; `position` follows `id` unless overridden. */
export const header = (
  id: number,
  colorIndex: number,
  overrides: Partial<TodoItem> = {},
): TodoItem => ({
  id,
  todoId: 1,
  kind: "header",
  content: null,
  colorIndex,
  position: id,
  ...overrides,
});
