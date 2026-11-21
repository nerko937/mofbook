import { and, eq, gt, gte, inArray, lt, lte, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { todos, todoItems, type Todo } from "@/db/schema";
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

export async function ensureFirstHeader(todoId: number): Promise<void> {
  db.transaction((tx) => {
    const existing = tx
      .select({ id: todoItems.id })
      .from(todoItems)
      .where(eq(todoItems.todoId, todoId))
      .limit(1)
      .all();
    if (existing.length > 0) return;

    tx.insert(todoItems)
      .values({
        todoId,
        kind: "header",
        colorIndex: pickRandomColorIndex([]) ?? 0,
        position: 1,
      })
      .run();
  });
}

export async function deleteTodo(todoId: number): Promise<void> {
  await db.delete(todos).where(eq(todos.id, todoId));
}

export function getTodoItemsQuery(todoId: number) {
  return db
    .select()
    .from(todoItems)
    .where(eq(todoItems.todoId, todoId))
    .orderBy(todoItems.position);
}

export function getAllHeadersQuery() {
  return db
    .select()
    .from(todoItems)
    .where(eq(todoItems.kind, "header"))
    .orderBy(todoItems.todoId, todoItems.position);
}

const nextPosition = (todoId: number) =>
  sql`(SELECT COALESCE(MAX(${todoItems.position}), 0) + 1 FROM ${todoItems} WHERE ${todoItems.todoId} = ${todoId})`;

export async function addTodoItem(input: {
  todoId: number;
  content: string;
}): Promise<void> {
  await db.insert(todoItems).values({
    todoId: input.todoId,
    kind: "item",
    content: input.content,
    position: nextPosition(input.todoId),
  });
}

export async function addTodoHeader(todoId: number): Promise<void> {
  const used = await db
    .select({ colorIndex: todoItems.colorIndex })
    .from(todoItems)
    .where(and(eq(todoItems.todoId, todoId), eq(todoItems.kind, "header")));
  const usedIndexes = used.flatMap(({ colorIndex }) => colorIndex ?? []);
  const colorIndex =
    pickRandomColorIndex(usedIndexes) ?? pickRandomColorIndex([]) ?? 0;

  await db.insert(todoItems).values({
    todoId,
    kind: "header",
    colorIndex,
    position: nextPosition(todoId),
  });
}

export async function moveTodoItem(
  itemId: number,
  targetId: number,
): Promise<void> {
  db.transaction((tx) => {
    const rows = new Map(
      tx
        .select({
          id: todoItems.id,
          todoId: todoItems.todoId,
          position: todoItems.position,
        })
        .from(todoItems)
        .where(inArray(todoItems.id, [itemId, targetId]))
        .all()
        .map((row) => [row.id, row]),
    );
    const item = rows.get(itemId);
    const target = rows.get(targetId);
    if (!item || !target) return;

    const from = item.position;
    const to = target.position;
    const movingDown = from < to;

    tx.update(todoItems)
      .set({ position: sql`${todoItems.position} + ${movingDown ? -1 : 1}` })
      .where(
        and(
          eq(todoItems.todoId, item.todoId),
          movingDown
            ? and(gt(todoItems.position, from), lte(todoItems.position, to))
            : and(gte(todoItems.position, to), lt(todoItems.position, from)),
        ),
      )
      .run();
    tx.update(todoItems)
      .set({ position: to })
      .where(eq(todoItems.id, itemId))
      .run();
  });
}

export async function deleteTodoItems(itemIds: number[]): Promise<void> {
  await db.delete(todoItems).where(inArray(todoItems.id, itemIds));
}
