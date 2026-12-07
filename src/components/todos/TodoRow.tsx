import { View } from "react-native";
import { Link } from "expo-router";
import type { Todo, TodoItem } from "@/db/schema";
import AppText from "@/components/ui/AppText";
import AppPressable from "@/components/ui/AppPressable";
import { SURFACE_CLASSES } from "@/styles/surface";
import { getItemBgClass } from "@/styles/item-colors";
import { cn } from "@/utils/cn";
import { ChevronRightIcon } from "lucide-nativewind";

const MAX_VISIBLE_CIRCLES = 3;
const MAX_OVERFLOW_COUNT = 9;

type TodoRowProps = { todo: Todo; headers: TodoItem[] };

export default function TodoRow({ todo, headers }: TodoRowProps) {
  const visibleHeaders = headers.slice(0, MAX_VISIBLE_CIRCLES);
  const overflow = Math.min(
    headers.length - MAX_VISIBLE_CIRCLES,
    MAX_OVERFLOW_COUNT,
  );
  const groupCircles = headers.length > 0 && (
    <View
      accessibilityLabel={`${headers.length} ${headers.length === 1 ? "group" : "groups"}`}
      className="flex-row items-center"
    >
      {visibleHeaders.map((header, index) => (
        <View
          key={header.id}
          testID="group-circle"
          className={cn(
            "size-4 rounded-full border border-slate-800",
            index > 0 && "-ml-1.5",
            getItemBgClass(header.colorIndex ?? 0),
          )}
        />
      ))}
      {overflow > 0 && (
        <View className="-ml-1.5 h-4 min-w-4 items-center justify-center rounded-full border border-slate-800 bg-slate-600 px-0.5">
          <AppText className="text-[10px] font-bold leading-[12px] text-slate-100">
            +{overflow}
          </AppText>
        </View>
      )}
    </View>
  );

  return (
    <Link
      testID="todo-row"
      href={{
        pathname: "/todos/[id]",
        params: { id: todo.id },
      }}
      asChild
    >
      <AppPressable
        className={cn(
          SURFACE_CLASSES,
          "my-1 flex-row items-center justify-between p-4",
        )}
      >
        <View>
          <AppText className="text-base">{todo.name}</AppText>
          <AppText muted>
            {headers.length} {headers.length === 1 ? "section" : "sections"}
          </AppText>
        </View>
        <View className="flex-row items-center gap-2">
          {groupCircles}
          <ChevronRightIcon className="text-slate-400" />
        </View>
      </AppPressable>
    </Link>
  );
}
