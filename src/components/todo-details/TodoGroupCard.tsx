import { Pressable, View } from "react-native";
import { Checkbox } from "expo-checkbox";
import type { TodoGroup, TodoItem } from "@/db/schema";
import { getGroupBorderLeftClass } from "@/group-colors";
import AppText from "@/components/ui/AppText";
import colors from "tailwindcss/colors";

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
      className={`flex-row items-center justify-between p-2 ${!isLast && "border-b border-slate-700"}`}
      onPress={() => onToggle(item.id)}
    >
      <AppText testID="todo-item-content" className="text-lg">
        {item.content}
      </AppText>
      <Checkbox
        testID="todo-item-chbox"
        value={isChecked}
        onValueChange={() => onToggle(item.id)}
        color={isChecked ? colors.blue[400] : colors.slate[700]}
      />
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
      className={`rounded border border-slate-700 border-l-4 bg-slate-800 mb-2 ${getGroupBorderLeftClass(group.position)}`}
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
