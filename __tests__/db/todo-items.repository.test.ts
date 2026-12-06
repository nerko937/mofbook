import { readdirSync, readFileSync } from "node:fs";
import { eq } from "drizzle-orm";
import { db, sqlite } from "@/db/client";
import { todoItems, todos } from "@/db/schema";
import {
  ensureFirstHeader,
  addTodoHeader,
  addTodoItem,
  deleteTodoItems,
  moveTodoItem,
} from "@/db/todos.repository";

jest.mock("@/db/client");

// The mocked client is better-sqlite3, but is typed as expo-sqlite
const exec = (sql: string) =>
  (sqlite as unknown as { exec: (sql: string) => void }).exec(sql);

async function rowsOf(todoId: number) {
  const rows = await db
    .select()
    .from(todoItems)
    .where(eq(todoItems.todoId, todoId))
    .orderBy(todoItems.position);
  return rows.map((row) => row.content ?? `header#${row.id}`);
}

describe("todo rows repository", () => {
  beforeEach(async () => {
    exec("DROP TABLE IF EXISTS todo_items");
    exec("DROP TABLE IF EXISTS todos");
    exec("DROP TABLE IF EXISTS reminders");
    const dir = "src/db/drizzle";
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql"))) {
      const migration = readFileSync(`${dir}/${file}`, "utf8");
      for (const statement of migration.split("--> statement-breakpoint")) {
        exec(statement);
      }
    }

    await db.insert(todos).values([{ name: "todo" }, { name: "other todo" }]);
    await addTodoItem({ todoId: 1, content: "a" }); // id 1
    await addTodoItem({ todoId: 1, content: "b" }); // id 2
    await addTodoHeader(1); // id 3
    await addTodoItem({ todoId: 1, content: "c" }); // id 4
    await addTodoItem({ todoId: 2, content: "x" }); // id 5
  });

  test("ensureFirstHeader only fills an empty todo, once", async () => {
    await db.insert(todos).values({ name: "fresh" });
    await ensureFirstHeader(3);
    await ensureFirstHeader(3);
    const rows = await db
      .select()
      .from(todoItems)
      .where(eq(todoItems.todoId, 3));
    expect(rows).toMatchObject([{ kind: "header", position: 1 }]);
    expect(rows[0]?.colorIndex).not.toBeNull();

    await ensureFirstHeader(1); // already has rows
    expect(await rowsOf(1)).toEqual(["a", "b", "header#3", "c"]);
  });

  test("appends rows at the end of their own todo", async () => {
    expect(await rowsOf(1)).toEqual(["a", "b", "header#3", "c"]);
    expect(await rowsOf(2)).toEqual(["x"]);
  });

  test("headers prefer colors the todo doesn't use yet", async () => {
    for (let i = 0; i < 5; i++) await addTodoHeader(1);
    const headers = (
      await db.select().from(todoItems).where(eq(todoItems.kind, "header"))
    ).map((row) => row.colorIndex);
    expect(new Set(headers).size).toBe(headers.length);
  });

  test("moves a row down, headers included", async () => {
    await moveTodoItem(1, 3);
    expect(await rowsOf(1)).toEqual(["b", "header#3", "a", "c"]);
  });

  test("moves a row up", async () => {
    await moveTodoItem(4, 1);
    expect(await rowsOf(1)).toEqual(["c", "a", "b", "header#3"]);
  });

  test("works with gaps left by deleted rows", async () => {
    await deleteTodoItems([2]); // positions 1, 3, 4
    await moveTodoItem(1, 4);
    expect(await rowsOf(1)).toEqual(["header#3", "c", "a"]);
    await moveTodoItem(1, 3);
    expect(await rowsOf(1)).toEqual(["a", "header#3", "c"]);
  });
});
