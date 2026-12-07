import { View, Text } from "react-native";
import { CheckIcon, GripVerticalIcon } from "lucide-nativewind";
import { useReorderableDrag } from "react-native-reorderable-list";
import type { TodoItem } from "@/db/schema";
import { getItemBgClass } from "@/item-colors";
import AppPressable from "@/components/ui/AppPressable";
import Card from "@/components/ui/Card";
import { cn } from "@/utils/cn";

const ROW_SPACING = "pb-2";
const ROW_CONTENT = "min-h-12 flex-row items-center justify-between px-4";
const DRAG_HOLD_MS = 100;

const CHECKBOX_STYLES = {
  checked: "bg-sky-500",
  unchecked: "border border-slate-600",
} as const;

const TEXT_STYLES = {
  checked: "text-slate-400 line-through",
  unchecked: "text-slate-100 no-underline",
};

/** Purely visual: the whole row is the checkbox. */
const CheckboxIndicator = ({ isChecked }: { isChecked: boolean }) => (
  <View
    importantForAccessibility="no-hide-descendants"
    accessibilityElementsHidden
    className={cn(
      "size-6 items-center justify-center rounded-lg",
      CHECKBOX_STYLES[isChecked ? "checked" : "unchecked"],
    )}
  >
    {isChecked && (
      <CheckIcon className="size-5 text-slate-100" strokeWidth={4} />
    )}
  </View>
);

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
            {/* The glyph has ~8px of built-in inset; cancel it so the dots
                line up with the text and checkbox edges. */}
            <GripVerticalIcon className="-ml-2 text-slate-500" />
            <View
              testID="header-color-bar"
              className={cn(
                "h-1.5 w-4/5 rounded-xl",
                getItemBgClass(row.colorIndex ?? 0),
              )}
            />
            <CheckboxIndicator isChecked={isChecked} />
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
          <Text
            testID="todo-item-content"
            key={isChecked ? "strike" : "normal"}
            className={cn(
              "mr-2 flex-1 text-lg text-slate-300 line-through decoration-slate-100",
              TEXT_STYLES[isChecked ? "checked" : "unchecked"],
            )}
          >
            {row.content}
          </Text>
          <CheckboxIndicator isChecked={isChecked} />
        </AppPressable>
      </Card>
    </View>
  );
}
