import { FlatList, View } from "react-native";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { useState, useEffect, useLayoutEffect } from "react";
import type { TodoGroup } from "@/db/schema";
import { useTodoItems, useTodo } from "@/hooks/todos";
import AppText from "@/components/ui/AppText";
import TextSubmitter from "@/components/ui/TextSubmitter";
import TodoGroupCard, {
  type TodoItemsGroup,
} from "@/components/todo-details/TodoGroupCard";
import GroupPicker from "@/components/todo-details/GroupPicker";
import HeaderRight from "@/components/todo-details/HeaderRight";
import TodoDelConfirmationModal from "@/components/todo-details/TodoDelConfirmationModal";
import { parseId } from "@/utils/parse-id";

export default function TodoDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const todoId = parseId(id);

  if (todoId === null) {
    return <AppText className="p-5">Invalid todo id.</AppText>;
  }

  return <TodoDetails todoId={todoId} />;
}

function TodoDetails({ todoId }: { todoId: number }) {
  const navigation = useNavigation();
  const { getTodo, deleteTodo } = useTodo();
  const { fetchedItems, addTodoItem, deleteTodoItems } = useTodoItems(todoId);

  const [selectedGroup, setSelectedGroup] = useState<TodoGroup | undefined>();
  const [checkedIds, setCheckedIds] = useState<Set<number>>(() => new Set());
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [todoName, setTodoName] = useState<string>("");

  useEffect(() => {
    void (async () => {
      const todo = await getTodo(todoId);
      if (!todo) throw new Error("Todo not exist.");
      setTodoName(todo.name);
      navigation.setOptions({ headerTitle: todo.name });
    })();
  }, [todoId, getTodo, navigation]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <HeaderRight
          selectedCount={checkedIds.size}
          onDeleteSelected={async () => {
            await deleteTodoItems([...checkedIds]);
            setCheckedIds(new Set());
          }}
          onDeleteTodo={() => setDeleteModalOpen(true)}
        />
      ),
    });
  }, [checkedIds, deleteTodoItems, navigation]);

  const toggleItem = (id: number) => {
    setCheckedIds((prev) => {
      const result = new Set(prev);
      if (prev.has(id)) {
        result.delete(id);
      } else {
        result.add(id);
      }
      return result;
    });
  };

  const groups = new Map<number, TodoItemsGroup>();
  for (const { item, group } of fetchedItems) {
    let entry = groups.get(group.id);
    if (!entry) {
      entry = { group, items: [] };
      groups.set(group.id, entry);
    }
    entry.items.push(item);
  }
  const groupedItems = [...groups.values()];

  const handleAddItem = async (text: string) => {
    if (!selectedGroup) return;

    await addTodoItem({
      content: text,
      groupId: selectedGroup.id,
    });
  };

  return (
    <View className="flex-1">
      <FlatList
        className="flex-1"
        contentContainerClassName="px-5 pt-2"
        data={groupedItems}
        keyExtractor={(entry) => entry.group.id.toString()}
        renderItem={({ item: { group, items } }: { item: TodoItemsGroup }) => (
          <TodoGroupCard
            group={group}
            items={items}
            checkedIds={checkedIds}
            onToggle={toggleItem}
          />
        )}
        extraData={checkedIds}
      />

      <GroupPicker
        todoId={todoId}
        selectedGroup={selectedGroup}
        onSelectGroup={setSelectedGroup}
      >
        <TextSubmitter
          externalHandler={handleAddItem}
          placeholder="Add an item..."
        />
      </GroupPicker>

      <TodoDelConfirmationModal
        visible={deleteModalOpen}
        todoName={todoName}
        onConfirmation={async () => {
          await deleteTodo(todoId);
          setDeleteModalOpen(false);
          router.replace("/");
        }}
        onDismiss={() => setDeleteModalOpen(false)}
      />
    </View>
  );
}
