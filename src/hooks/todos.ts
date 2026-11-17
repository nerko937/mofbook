import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import type { TodoGroup } from "@/db/schema";
import {
  addTodo,
  addTodoGroup,
  addTodoItem,
  getAllGroupsQuery,
  getTodoGroupsQuery,
  getTodoItemsQuery,
  getTodosQuery,
  getTodo,
  deleteTodoItems,
  deleteTodo,
  ensureFirstGroup,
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
  const { data: groups } = useLiveQuery(getAllGroupsQuery(), []);

  const groupsByTodoId = new Map<number, TodoGroup[]>();
  for (const group of groups ?? NO_GROUPS) {
    const todoGroups = groupsByTodoId.get(group.todoId);
    if (todoGroups) todoGroups.push(group);
    else groupsByTodoId.set(group.todoId, [group]);
  }

  return {
    fetchedTodos: data ?? NO_TODOS,
    groupsByTodoId,
    addTodo,
  };
}

export function useTodoGroups(todoId: number) {
  const { data } = useLiveQuery(getTodoGroupsQuery(todoId), [todoId]);

  return {
    fetchedGroups: data ?? NO_GROUPS,
    addTodoGroup,
    ensureFirstGroup,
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
