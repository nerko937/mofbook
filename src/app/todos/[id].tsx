import { ActivityIndicator, Keyboard, View, type FlatList } from "react-native";
import colors from "tailwindcss/colors";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { ListPlusIcon, MinusIcon } from "lucide-nativewind";
import type { TodoItem } from "@/db/schema";
import { useTodoItems, useTodo } from "@/hooks/todos";
import AppText from "@/components/ui/AppText";
import TextSubmitter from "@/components/ui/TextSubmitter";
import AppPressable from "@/components/ui/AppPressable";
import { SURFACE_CLASSES } from "@/components/ui/Card";
import { cn } from "@/utils/cn";
import TodoListRow from "@/components/todo-details/TodoListRow";
import HeaderRight from "@/components/todo-details/HeaderRight";
import TodoDelConfirmationModal from "@/components/todo-details/TodoDelConfirmationModal";
import { parseId } from "@/utils/parse-id";
import ReorderableList, {
  type ReorderableListReorderEvent,
} from "react-native-reorderable-list";
import EmptyRow from "@/components/ui/EmptyRow";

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
  const {
    fetchedItems,
    isLoading,
    addTodoItem,
    addTodoHeader,
    moveTodoItem,
    deleteTodoItems,
  } = useTodoItems(todoId);

  const [checkedIds, setCheckedIds] = useState<Set<number>>(() => new Set());
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [todoName, setTodoName] = useState<string>("");

  useEffect(() => {
    void (async () => {
      const todo = await getTodo(todoId);
      if (!todo) throw new Error("Todo not exist.");
      setTodoName(todo.name);
      navigation.setOptions({ title: todo.name });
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

  const toggleRow = (id: number) => {
    setCheckedIds((prev) => {
      const result = new Set(prev);
      if (prev.has(id)) result.delete(id);
      else result.add(id);
      return result;
    });
  };

  // A header's group is the header itself plus every row below it up to the
  // next header (or the end of the list). The whole group follows the
  // header's new state.
  const toggleHeader = (id: number) => {
    const headerIndex = fetchedItems.findIndex((row) => row.id === id);
    if (headerIndex === -1) return;

    const groupIds: number[] = [];
    for (const row of fetchedItems.slice(headerIndex)) {
      if (groupIds.length > 0 && row.kind === "header") break;
      groupIds.push(row.id);
    }

    setCheckedIds((prev) => {
      const result = new Set(prev);
      const shouldCheck = !prev.has(id);
      for (const groupId of groupIds) {
        if (shouldCheck) result.add(groupId);
        else result.delete(groupId);
      }
      return result;
    });
  };

  const listRef = useRef<FlatList<TodoItem>>(null);
  const scrollToEndOnNextResize = useRef(false);
  const prevRowCount = useRef(fetchedItems.length);

  useEffect(() => {
    if (fetchedItems.length > prevRowCount.current) {
      scrollToEndOnNextResize.current = true;
    }
    prevRowCount.current = fetchedItems.length;
  }, [fetchedItems.length]);

  useEffect(() => {
    const subscription = Keyboard.addListener("keyboardDidShow", () =>
      listRef.current?.scrollToEnd({ animated: true }),
    );
    return () => subscription.remove();
  }, []);

  const handleReorder = ({ from, to }: ReorderableListReorderEvent) => {
    if (from === to) return;
    const item = fetchedItems[from];
    const target = fetchedItems[to];
    if (!item || !target) return;
    void moveTodoItem(item.id, target.id);
  };

  const handleAddItem = async (text: string) => {
    // An empty list starts with a header; later adds are plain items.
    if (!isLoading && fetchedItems.length === 0) await addTodoHeader(todoId);
    await addTodoItem({ todoId, content: text });
  };

  return (
    <View className="flex-1">
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.slate[600]} />
        </View>
      ) : (
        <ReorderableList
          ref={listRef}
          data={fetchedItems}
          onContentSizeChange={() => {
            if (!scrollToEndOnNextResize.current) return;
            scrollToEndOnNextResize.current = false;
            listRef.current?.scrollToEnd({ animated: true });
          }}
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
              onToggleHeader={toggleHeader}
            />
          )}
          initialNumToRender={15}
          autoscrollSpeedScale={4}
        />
      )}

      <View className="flex-row border-t border-slate-700 px-5 pt-2">
        <View className="flex-1">
          <TextSubmitter
            externalHandler={handleAddItem}
            placeholder="Add an item..."
          />
        </View>
        <AppPressable
          testID="add-header-btn"
          accessibilityRole="button"
          accessibilityLabel="Add header"
          className={cn(SURFACE_CLASSES, "ml-2 justify-center p-2")}
          onPress={() => addTodoHeader(todoId)}
        >
          <MinusIcon className="text-amber-400" />
        </AppPressable>
      </View>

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
