import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import {
  addTodo,
  addTodoGroup,
  addTodoItem,
  getTodoGroupsQuery,
  getTodoItemsQuery,
  getTodosQuery,
  getTodo,
  deleteTodoItems,
  deleteTodo,
} from "@/db/todos.repository";

const NO_TODOS: never[] = [];
const NO_GROUPS: never[] = [];
const NO_ITEMS: never[] = [];

export function useTodo() {
  return {
    getTodo,
    deleteTodo,
  };
}

export function useTodos() {
  const { data } = useLiveQuery(getTodosQuery(), []);

  return {
    fetchedTodos: data ?? NO_TODOS,
    addTodo,
  };
}

export function useTodoGroups(todoId: number) {
  const { data } = useLiveQuery(getTodoGroupsQuery(todoId), [todoId]);

  return {
    fetchedGroups: data ?? NO_GROUPS,
    addTodoGroup,
  };
}

export function useTodoItems(todoId: number) {
  const { data } = useLiveQuery(getTodoItemsQuery(todoId), [todoId]);

  return {
    fetchedItems: data ?? NO_ITEMS,
    addTodoItem,
    deleteTodoItems,
  };
}
