import { View } from "react-native";
import { CheckIcon } from "lucide-nativewind";
import type { TodoGroup, TodoItem } from "@/db/schema";
import { getGroupBorderLeftClass } from "@/group-colors";
import AppText from "@/components/ui/AppText";
import AppPressable from "@/components/ui/AppPressable";
import Card from "@/components/ui/Card";
import { cn } from "@/utils/cn";

export type TodoItemsGroup = { group: TodoGroup; items: TodoItem[] };

type TodoItemRowProps = {
  item: TodoItem;
  isChecked: boolean;
  isLast: boolean;
  onToggle: (id: number) => void;
};

function TodoItemRow({ item, isChecked, isLast, onToggle }: TodoItemRowProps) {
  return (
    <AppPressable
      testID="todo-item-row"
      accessibilityRole="checkbox"
      accessibilityLabel={item.content}
      accessibilityState={{ checked: isChecked }}
      className={cn(
        "flex-row items-center justify-between p-2",
        !isLast && "border-b border-slate-700",
      )}
      onPress={() => onToggle(item.id)}
    >
      <AppText testID="todo-item-content" className="mr-2 flex-1 text-lg">
        {item.content}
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
  );
}

type TodoGroupCardProps = {
  group: TodoGroup;
  items: TodoItem[];
  checkedIds: Set<number>;
  onToggle: (id: number) => void;
};

export default function TodoGroupCard({
  group,
  items,
  checkedIds,
  onToggle,
}: TodoGroupCardProps) {
  return (
    <Card
      testID="todo-group-card"
      className={cn(
        "mb-2 border-l-4",
        getGroupBorderLeftClass(group.colorIndex),
      )}
    >
      {items.map((item, index) => (
        <TodoItemRow
          key={item.id}
          item={item}
          isChecked={checkedIds.has(item.id)}
          isLast={index === items.length - 1}
          onToggle={onToggle}
        />
      ))}
    </Card>
  );
}
