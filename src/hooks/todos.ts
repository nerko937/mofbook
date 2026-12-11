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
import { alertOnError } from "@/utils/alert-on-error";

const NO_TODOS: never[] = [];
const NO_HEADERS: never[] = [];
const NO_ITEMS: never[] = [];

export function useTodo(todoId: number) {
  const { data } = useLiveQuery(getTodoQuery(todoId), [todoId]);

  return {
    todo: data?.[0],
    deleteTodo: alertOnError("Couldn't delete the list", deleteTodo),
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
    addTodo: alertOnError("Couldn't add the list", addTodo),
    isLoading: todosUpdatedAt === undefined || headersUpdatedAt === undefined,
  };
}

export function useTodoItems(todoId: number) {
  const { data, updatedAt } = useLiveQuery(getTodoItemsQuery(todoId), [todoId]);

  return {
    fetchedItems: data ?? NO_ITEMS,
    isLoading: updatedAt === undefined,
    addTodoItem: alertOnError("Couldn't add the item", addTodoItem),
    addTodoHeader: alertOnError("Couldn't add the header", addTodoHeader),
    moveTodoItem: alertOnError("Couldn't move the item", moveTodoItem),
    deleteTodoItems: alertOnError("Couldn't delete the items", deleteTodoItems),
  };
}
