CREATE TABLE `todo_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`todo_id` integer NOT NULL,
	`kind` text NOT NULL,
	`content` text,
	`color_index` integer,
	`position` integer NOT NULL,
	FOREIGN KEY (`todo_id`) REFERENCES `todos`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "todo_items_kind_fields_ck" CHECK(("todo_items"."kind" = 'item' AND "todo_items"."content" IS NOT NULL AND "todo_items"."color_index" IS NULL)
        OR ("todo_items"."kind" = 'header' AND "todo_items"."color_index" IS NOT NULL))
);
--> statement-breakpoint
CREATE INDEX `todo_items_todo_id_position_idx` ON `todo_items` (`todo_id`,`position`);--> statement-breakpoint
CREATE TABLE `todos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text(200) NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
