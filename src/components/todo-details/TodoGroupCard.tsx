import React from "react";
import { StyleSheet, View, Text } from "react-native";
import { Checkbox } from "expo-checkbox";
import type { TodoGroup, TodoItem } from "@/db/schema";
import { groupColors } from "@/group-colors";

export type TodoItemsGroup = { group: TodoGroup; items: TodoItem[] };

type TodoItemRowProps = {
  item: TodoItem;
  group: TodoGroup;
  isChecked: boolean;
  isLast: boolean;
  onToggle: (id: number) => void;
};

const TodoItemRow = React.memo(function TodoItemRow({
  item,
  group,
  isChecked,
  isLast,
  onToggle,
}: TodoItemRowProps) {
  return (
    <View style={[styles.row, !isLast && styles.separator]}>
      <Checkbox
        testID="todo-item-chbox"
        style={styles.checkbox}
        value={isChecked}
        onValueChange={() => onToggle(item.id)}
      />
      <Text
        testID="todo-item-color"
        style={{
          color: groupColors[group.position - 1],
          fontSize: 20,
        }}
      >
        ■{" "}
      </Text>
      <Text testID="todo-item-content" style={styles.text}>
        {item.content}
      </Text>
    </View>
  );
});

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
    <View style={styles.card}>
      {items.map((item, index) => (
        <TodoItemRow
          key={item.id}
          item={item}
          group={group}
          isChecked={checkedIds.has(item.id)}
          isLast={index === items.length - 1}
          onToggle={onToggle}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    marginHorizontal: 12,
    marginTop: 12,
    paddingHorizontal: 12,
    overflow: "hidden",
  },
  checkbox: {
    marginRight: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
  },
  separator: {
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  text: {
    fontSize: 16,
  },
});
