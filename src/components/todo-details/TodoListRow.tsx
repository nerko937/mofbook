import { View } from "react-native";
import { CheckIcon, GripVerticalIcon } from "lucide-nativewind";
import { useReorderableDrag } from "react-native-reorderable-list";
import type { TodoItem } from "@/db/schema";
import { getGroupBgClass } from "@/group-colors";
import AppText from "@/components/ui/AppText";
import AppPressable from "@/components/ui/AppPressable";
import Card from "@/components/ui/Card";
import { cn } from "@/utils/cn";

const ROW_SPACING = "px-5 pb-2";
const ROW_CONTENT = "min-h-12 flex-row items-center justify-between p-2";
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
        <View className="rounded-xl border border-slate-700 bg-slate-800">
          <AppPressable
            testID="todo-item-row"
            accessibilityRole="checkbox"
            accessibilityLabel="Group header"
            accessibilityState={{ checked: isChecked }}
            className={ROW_CONTENT}
            onPress={() => onToggleHeader(row.id)}
            delayLongPress={DRAG_HOLD_MS}
            onLongPress={drag}
          >
            <GripVerticalIcon className="text-slate-500" />
            <View
              testID="header-color-bar"
              className={cn(
                "h-1 w-3/4 rounded-xl",
                getGroupBgClass(row.colorIndex ?? 0),
              )}
            />
            {/* Purely visual: the whole row is the checkbox */}
            <View
              importantForAccessibility="no-hide-descendants"
              accessibilityElementsHidden
              className={cn(
                "size-6 items-center justify-center rounded-lg",
                isChecked ? "bg-sky-500" : "border border-slate-600",
              )}
            >
              {isChecked && (
                <CheckIcon className="size-5 text-slate-100" strokeWidth={4} />
              )}
            </View>
          </AppPressable>
        </View>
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
          className={ROW_CONTENT}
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
              "size-6 items-center justify-center rounded-lg",
              isChecked ? "bg-sky-500" : "border border-slate-600",
            )}
          >
            {isChecked && (
              <CheckIcon className="size-5 text-slate-100" strokeWidth={4} />
            )}
          </View>
        </AppPressable>
      </Card>
    </View>
  );
}
