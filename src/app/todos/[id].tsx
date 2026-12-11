import { View, type FlatList } from "react-native";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { useState, useLayoutEffect, useRef } from "react";
import { ListPlusIcon, MinusIcon } from "lucide-nativewind";
import type { TodoItem } from "@/db/schema";
import { useTodoItems, useTodo } from "@/hooks/todos";
import AppText from "@/components/ui/AppText";
import TextSubmitter from "@/components/ui/TextSubmitter";
import AppPressable from "@/components/ui/AppPressable";
import { SURFACE_CLASSES } from "@/styles/surface";
import { cn } from "@/utils/cn";
import TodoListRow from "@/components/todo-details/TodoListRow";
import HeaderRight from "@/components/todo-details/HeaderRight";
import { useCheckedIds } from "@/components/todo-details/use-checked-ids";
import { useScrollToEndOnAdd } from "@/components/todo-details/use-scroll-to-end-on-add";
import DeleteConfirmationModal from "@/components/ui/DeleteConfirmationModal";
import { parseId } from "@/utils/parse-id";
import ReorderableList, {
  type ReorderableListReorderEvent,
} from "react-native-reorderable-list";
import EmptyRow from "@/components/ui/EmptyRow";
import LoadingView from "@/components/ui/LoadingView";
import BottomBar from "@/components/ui/BottomBar";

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
  const { todo, deleteTodo } = useTodo(todoId);
  const {
    fetchedItems,
    isLoading,
    addTodoItem,
    addTodoHeader,
    moveTodoItem,
    deleteTodoItems,
  } = useTodoItems(todoId);

  const { checkedIds, toggleRow, toggleHeader, clear } = useCheckedIds();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const listRef = useRef<FlatList<TodoItem>>(null);
  const onContentSizeChange = useScrollToEndOnAdd(listRef, fetchedItems.length);

  useLayoutEffect(() => {
    navigation.setOptions({ title: todo?.name ?? "" });
  }, [navigation, todo?.name]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <HeaderRight
          selectedCount={checkedIds.size}
          onDeleteSelected={async () => {
            const deleted = await deleteTodoItems([...checkedIds]);
            if (deleted) clear();
          }}
          onDeleteTodo={() => setDeleteModalOpen(true)}
        />
      ),
    });
  }, [checkedIds, clear, deleteTodoItems, navigation]);

  const handleReorder = ({ from, to }: ReorderableListReorderEvent) => {
    if (from === to) return;
    const item = fetchedItems[from];
    const target = fetchedItems[to];
    if (!item || !target) return;
    moveTodoItem(item.id, target.id);
  };

  const handleAddItem = async (text: string) => {
    // An empty list starts with a header; later adds are plain items.
    if (!isLoading && fetchedItems.length === 0) {
      const headerAdded = await addTodoHeader(todoId);
      if (!headerAdded) return false;
    }
    return addTodoItem({ todoId, content: text });
  };

  return (
    <View className="flex-1">
      {isLoading ? (
        <LoadingView />
      ) : (
        <ReorderableList
          ref={listRef}
          data={fetchedItems}
          onContentSizeChange={onContentSizeChange}
          keyExtractor={(row) => row.id.toString()}
          onReorder={handleReorder}
          extraData={checkedIds}
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="px-5 pt-2"
          ListEmptyComponent={
            <EmptyRow
              icon={ListPlusIcon}
              title="No items yet"
              description="Add tasks below, use the section bar button to group them, and drag anything to reorder."
            />
          }
          renderItem={({ item: row }) => (
            <TodoListRow
              row={row}
              checkedIds={checkedIds}
              onToggleRow={toggleRow}
              onToggleHeader={(id) => toggleHeader(fetchedItems, id)}
            />
          )}
          initialNumToRender={15}
          autoscrollSpeedScale={4}
        />
      )}

      <BottomBar className="flex-row">
        <View className="flex-1">
          <TextSubmitter
            externalHandler={handleAddItem}
            placeholder="Add an item..."
          />
        </View>
        <AppPressable
          testID="todo-btn-add-header"
          accessibilityRole="button"
          accessibilityLabel="Add header"
          className={cn(SURFACE_CLASSES, "ml-2 justify-center p-2")}
          onPress={() => addTodoHeader(todoId)}
        >
          <MinusIcon className="text-amber-400" />
        </AppPressable>
      </BottomBar>

      <DeleteConfirmationModal
        visible={deleteModalOpen}
        name={todo?.name ?? ""}
        onConfirmation={async () => {
          const deleted = await deleteTodo(todoId);
          setDeleteModalOpen(false);
          if (deleted) router.back();
        }}
        onDismiss={() => setDeleteModalOpen(false)}
      />
    </View>
  );
}
