import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import type { TodoItem } from "@/db/schema";
import {
  addTodo,
  addTodoHeader,
  addTodoItem,
  moveTodoItem,
  getAllHeadersQuery,
  getTodoItemsQuery,
  getTodosQuery,
  getTodoQuery,
  deleteTodoItems,
  deleteTodo,
} from "@/db/todos.repository";

const NO_TODOS: never[] = [];
const NO_HEADERS: never[] = [];
const NO_ITEMS: never[] = [];

export function useTodo(todoId: number) {
  const { data } = useLiveQuery(getTodoQuery(todoId), [todoId]);

  return {
    todo: data?.[0],
    deleteTodo,
  };
}

export function useTodos() {
  const { data, updatedAt: todosUpdatedAt } = useLiveQuery(getTodosQuery(), []);
  const { data: headers, updatedAt: headersUpdatedAt } = useLiveQuery(
    getAllHeadersQuery(),
    [],
  );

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
    isLoading: todosUpdatedAt === undefined || headersUpdatedAt === undefined,
  };
}

export function useTodoItems(todoId: number) {
  const { data, updatedAt } = useLiveQuery(getTodoItemsQuery(todoId), [todoId]);

  return {
    fetchedItems: data ?? NO_ITEMS,
    isLoading: updatedAt === undefined,
    addTodoItem,
    addTodoHeader,
    moveTodoItem,
    deleteTodoItems,
  };
}
