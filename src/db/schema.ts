import {
  sqliteTable,
  text,
  integer,
  index,
  check,
} from "drizzle-orm/sqlite-core";
import { sql, relations } from "drizzle-orm";

export const todos = sqliteTable("todos", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name", { length: 200 }).notNull(),
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});
export type Todo = typeof todos.$inferSelect;
export type NewTodo = typeof todos.$inferInsert;

/**
 * One flat, ordered list per todo. A row is either a regular item (`content`)
 * or a coloured header (`colorIndex`) that visually groups the items below it.
 */
export const todoItems = sqliteTable(
  "todo_items",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    todoId: integer("todo_id")
      .references(() => todos.id, { onDelete: "cascade" })
      .notNull(),
    kind: text("kind", { enum: ["item", "header"] }).notNull(),
    content: text("content"),
    colorIndex: integer("color_index"),
    position: integer("position").notNull(),
  },
  (t) => [
    index("todo_items_todo_id_position_idx").on(t.todoId, t.position),
    check(
      "todo_items_kind_fields_ck",
      sql`(${t.kind} = 'item' AND ${t.content} IS NOT NULL AND ${t.colorIndex} IS NULL)
        OR (${t.kind} = 'header' AND ${t.colorIndex} IS NOT NULL)`,
    ),
  ],
);
export type TodoItem = typeof todoItems.$inferSelect;
export type NewTodoItem = typeof todoItems.$inferInsert;

export const reminders = sqliteTable("reminders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title", { length: 200 }).notNull(),
  hour: integer("hour").notNull(),
  minute: integer("minute").notNull(),
  colorIndex: integer("color_index").notNull(),
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});
export type Reminder = typeof reminders.$inferSelect;
export type NewReminder = typeof reminders.$inferInsert;

export const todoRelations = relations(todos, ({ many }) => ({
  items: many(todoItems),
}));
export const todoItemRelations = relations(todoItems, ({ one }) => ({
  todo: one(todos, { fields: [todoItems.todoId], references: [todos.id] }),
}));
