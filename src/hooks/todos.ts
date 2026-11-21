import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import type { TodoItem } from "@/db/schema";
import {
  addTodo,
  addTodoHeader,
  ensureFirstHeader,
  addTodoItem,
  moveTodoItem,
  getAllHeadersQuery,
  getTodoItemsQuery,
  getTodosQuery,
  getTodo,
  deleteTodoItems,
  deleteTodo,
} from "@/db/todos.repository";

const NO_TODOS: never[] = [];
const NO_HEADERS: never[] = [];
const NO_ITEMS: never[] = [];

export function useTodo() {
  return {
    getTodo,
    deleteTodo,
  };
}

export function useTodos() {
  const { data } = useLiveQuery(getTodosQuery(), []);
  const { data: headers } = useLiveQuery(getAllHeadersQuery(), []);

  const headersByTodoId = new Map<number, TodoItem[]>();
  for (const header of headers ?? NO_HEADERS) {
    const todoHeaders = headersByTodoId.get(header.todoId);
    if (todoHeaders) todoHeaders.push(header);
    else headersByTodoId.set(header.todoId, [header]);
  }

  return {
    fetchedTodos: data ?? NO_TODOS,
    headersByTodoId,
    addTodo,
  };
}

export function useTodoItems(todoId: number) {
  const { data } = useLiveQuery(getTodoItemsQuery(todoId), [todoId]);

  return {
    fetchedItems: data ?? NO_ITEMS,
    addTodoItem,
    addTodoHeader,
    ensureFirstHeader,
    moveTodoItem,
    deleteTodoItems,
  };
}
