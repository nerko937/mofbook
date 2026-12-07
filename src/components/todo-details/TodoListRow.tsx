import type { ReactNode } from "react";
import { View, Text } from "react-native";
import { CheckIcon, GripVerticalIcon } from "lucide-nativewind";
import { useReorderableDrag } from "react-native-reorderable-list";
import type { TodoItem } from "@/db/schema";
import { getItemBgClass } from "@/styles/item-colors";
import AppPressable from "@/components/ui/AppPressable";
import Card from "@/components/ui/Card";
import { cn } from "@/utils/cn";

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

type RowShellProps = {
  isChecked: boolean;
  accessibilityLabel: string;
  onPress: () => void;
  children: ReactNode;
};

/** Wrapper and pressable shared by both row kinds. */
const RowShell = ({
  isChecked,
  accessibilityLabel,
  onPress,
  children,
}: RowShellProps) => {
  const drag = useReorderableDrag();

  return (
    <View className="pb-2">
      <Card>
        <AppPressable
          testID="todo-item-row"
          accessibilityRole="checkbox"
          accessibilityLabel={accessibilityLabel}
          accessibilityState={{ checked: isChecked }}
          className={ROW_CONTENT}
          onPress={onPress}
          delayLongPress={DRAG_HOLD_MS}
          onLongPress={drag}
        >
          {children}
        </AppPressable>
      </Card>
    </View>
  );
};

type RowProps = {
  row: TodoItem;
  isChecked: boolean;
  onToggle: (id: number) => void;
};

const HeaderRow = ({ row, isChecked, onToggle }: RowProps) => (
  <RowShell
    isChecked={isChecked}
    accessibilityLabel="Group header"
    onPress={() => onToggle(row.id)}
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
  </RowShell>
);

const ItemRow = ({ row, isChecked, onToggle }: RowProps) => (
  <RowShell
    isChecked={isChecked}
    accessibilityLabel={row.content ?? ""}
    onPress={() => onToggle(row.id)}
  >
    {/* The key remounts the Text when the state flips: NativeWind doesn't
        reliably clear a previously applied line-through otherwise. */}
    <Text
      testID="todo-item-content"
      key={isChecked ? "strike" : "normal"}
      importantForAccessibility="no"
      accessibilityElementsHidden
      className={cn(
        "mr-2 flex-1 text-lg decoration-slate-100",
        TEXT_STYLES[isChecked ? "checked" : "unchecked"],
      )}
    >
      {row.content}
    </Text>
    <CheckboxIndicator isChecked={isChecked} />
  </RowShell>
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
  const isChecked = checkedIds.has(row.id);

  return row.kind === "header" ? (
    <HeaderRow row={row} isChecked={isChecked} onToggle={onToggleHeader} />
  ) : (
    <ItemRow row={row} isChecked={isChecked} onToggle={onToggleRow} />
  );
}
