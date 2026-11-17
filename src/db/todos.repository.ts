import { eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db/client";
import {
  todos,
  todoGroups,
  todoItems,
  type NewTodoGroup,
  type NewTodoItem,
  type Todo,
  type TodoGroup,
} from "@/db/schema";
import { pickRandomColorIndex } from "@/group-colors";

export function getTodosQuery() {
  return db.select().from(todos).orderBy(todos.createdAt);
}

export async function getTodo(todoId: number): Promise<Todo | undefined> {
  const [todo] = await db
    .select()
    .from(todos)
    .where(eq(todos.id, todoId))
    .limit(1);
  return todo;
}

export async function addTodo(name: string): Promise<void> {
  await db.insert(todos).values({ name });
}

export async function ensureFirstGroup(todoId: number): Promise<void> {
  await db
    .insert(todoGroups)
    .values({ todoId, position: 1, colorIndex: pickRandomColorIndex([]) ?? 0 })
    .onConflictDoNothing();
}

export function getAllGroupsQuery() {
  return db
    .select()
    .from(todoGroups)
    .orderBy(todoGroups.todoId, todoGroups.position);
}

export function getTodoGroupsQuery(todoId: number) {
  return db
    .select()
    .from(todoGroups)
    .where(eq(todoGroups.todoId, todoId))
    .orderBy(todoGroups.position);
}

export async function deleteTodo(todoId: number): Promise<void> {
  await db.delete(todos).where(eq(todos.id, todoId));
}

export async function addTodoGroup(
  input: Pick<NewTodoGroup, "todoId" | "position" | "colorIndex">,
): Promise<TodoGroup> {
  const [group] = await db.insert(todoGroups).values(input).returning();
  if (!group) {
    throw new Error("insert todo group returned no row");
  }
  return group;
}

export function getTodoItemsQuery(todoId: number) {
  return db
    .select({
      item: todoItems,
      group: todoGroups,
    })
    .from(todoItems)
    .innerJoin(todoGroups, eq(todoItems.groupId, todoGroups.id))
    .where(eq(todoGroups.todoId, todoId))
    .orderBy(todoGroups.position, todoItems.position);
}

export async function addTodoItem(
  input: Pick<NewTodoItem, "groupId" | "content">,
): Promise<void> {
  await db.insert(todoItems).values({
    groupId: input.groupId,
    content: input.content,
    position: sql`(SELECT COALESCE(MAX(${todoItems.position}), 0) + 1 FROM ${todoItems} WHERE ${todoItems.groupId} = ${input.groupId})`,
  });
}

export async function deleteTodoItems(itemIds: number[]): Promise<void> {
  await db.delete(todoItems).where(inArray(todoItems.id, itemIds));
}
