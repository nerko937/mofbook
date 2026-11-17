import { View } from "react-native";
import { Link } from "expo-router";
import type { Todo, TodoGroup } from "@/db/schema";
import AppText from "@/components/ui/AppText";
import AppPressable from "@/components/ui/AppPressable";
import { SURFACE_CLASSES } from "@/components/ui/Card";
import { getGroupBgClass } from "@/group-colors";
import { cn } from "@/utils/cn";
import { ChevronRightIcon } from "lucide-nativewind";

type TodoRowProps = { todo: Todo; groups: TodoGroup[] };

export default function TodoRow({ todo, groups }: TodoRowProps) {
  const groupCircles = groups.length > 0 && (
    <View
      testID="group-circles"
      accessibilityLabel={`${groups.length} ${groups.length === 1 ? "group" : "groups"}`}
      className="flex-row items-center"
    >
      {groups.map((group, index) => (
        <View
          key={group.id}
          testID="group-circle"
          className={cn(
            "size-4 rounded-full border border-slate-800",
            index > 0 && "-ml-1.5",
            getGroupBgClass(group.colorIndex),
          )}
        />
      ))}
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
          "my-1 flex-row items-center justify-between p-3",
        )}
      >
        <AppText className="flex-1 text-base">{todo.name}</AppText>
        <View className="flex-row items-center gap-2">
          {groupCircles}
          <ChevronRightIcon className="text-slate-100" />
        </View>
      </AppPressable>
    </Link>
  );
}
