import { View } from "react-native";
import { CheckIcon } from "lucide-nativewind";
import { useReorderableDrag } from "react-native-reorderable-list";
import type { TodoItem } from "@/db/schema";
import { getGroupBgClass } from "@/group-colors";
import AppText from "@/components/ui/AppText";
import AppPressable from "@/components/ui/AppPressable";
import Card from "@/components/ui/Card";
import { cn } from "@/utils/cn";

const ROW_SPACING = "px-5 pb-2";
const DRAG_HOLD_MS = 200;

type TodoListRowProps = {
  row: TodoItem;
  checkedIds: Set<number>;
  onToggleRow: (id: number) => void;
  onToggleHeader: (id: number) => void;
};

export default function TodoListRow({
  row,
  checkedIds,
  onToggleRow,
  onToggleHeader,
}: TodoListRowProps) {
  const drag = useReorderableDrag();
  const isChecked = checkedIds.has(row.id);

  if (row.kind === "header") {
    return (
      <View className={ROW_SPACING}>
        <AppPressable
          testID="todo-item-row"
          accessibilityRole="checkbox"
          accessibilityLabel="Group header"
          accessibilityState={{ checked: isChecked }}
          className={cn(
            "h-8 w-full items-center justify-center rounded",
            getGroupBgClass(row.colorIndex ?? 0),
          )}
          onPress={() => onToggleHeader(row.id)}
          delayLongPress={DRAG_HOLD_MS}
          onLongPress={drag}
        >
          {isChecked && <CheckIcon className="size-5 text-slate-900" />}
        </AppPressable>
      </View>
    );
  }

  return (
    <View className={ROW_SPACING}>
      <Card>
        <AppPressable
          testID="todo-item-row"
          accessibilityRole="checkbox"
          accessibilityLabel={row.content ?? ""}
          accessibilityState={{ checked: isChecked }}
          className="flex-row items-center justify-between p-2"
          onPress={() => onToggleRow(row.id)}
          delayLongPress={DRAG_HOLD_MS}
          onLongPress={drag}
        >
          <AppText testID="todo-item-content" className="mr-2 flex-1 text-lg">
            {row.content}
          </AppText>
          {/* Purely visual: the whole row is the checkbox */}
          <View
            importantForAccessibility="no-hide-descendants"
            accessibilityElementsHidden
            className={cn(
              "size-6 items-center justify-center rounded border",
              isChecked ? "border-sky-400 bg-sky-800" : "border-slate-600",
            )}
          >
            {isChecked && <CheckIcon className="size-4 text-sky-200" />}
          </View>
        </AppPressable>
      </Card>
    </View>
  );
}
