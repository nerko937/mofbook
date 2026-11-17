import { Pressable, View } from "react-native";
import { CheckIcon } from "lucide-nativewind";
import type { TodoGroup, TodoItem } from "@/db/schema";
import { getGroupBorderLeftClass } from "@/group-colors";
import AppText from "@/components/ui/AppText";

export type TodoItemsGroup = { group: TodoGroup; items: TodoItem[] };

type TodoItemRowProps = {
  item: TodoItem;
  isChecked: boolean;
  isLast: boolean;
  onToggle: (id: number) => void;
};

function TodoItemRow({ item, isChecked, isLast, onToggle }: TodoItemRowProps) {
  return (
    <Pressable
      testID="todo-item-row"
      accessibilityRole="checkbox"
      accessibilityLabel={item.content}
      accessibilityState={{ checked: isChecked }}
      className={`flex-row items-center justify-between p-2 ${isLast ? "" : "border-b border-slate-700"} active:opacity-70 transition-opacity duration-500`}
      onPress={() => onToggle(item.id)}
    >
      <AppText testID="todo-item-content" className="text-lg flex-1 mr-2">
        {item.content}
      </AppText>
      {/* Purely visual: the whole row is the checkbox */}
      <View
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        className={`w-6 h-6 items-center justify-center rounded border ${
          isChecked ? "bg-sky-800 border-sky-400" : "border-slate-600"
        }`}
      >
        {isChecked && <CheckIcon className="text-sky-200 w-4 h-4" />}
      </View>
    </Pressable>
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
    <View
      testID="todo-group-card"
      className={`rounded border border-slate-700 border-l-4 bg-slate-800 mb-2 ${getGroupBorderLeftClass(group.colorIndex)}`}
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
    </View>
  );
}
