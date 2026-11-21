import { Keyboard, View, type FlatList } from "react-native";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { SeparatorHorizontalIcon } from "lucide-nativewind";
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
import { GestureHandlerRootView } from "react-native-gesture-handler";
import ReorderableList, {
  reorderItems,
  type ReorderableListReorderEvent,
} from "react-native-reorderable-list";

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
    addTodoItem,
    addTodoHeader,
    ensureFirstHeader,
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

  useEffect(() => {
    void ensureFirstHeader(todoId);
  }, [todoId, ensureFirstHeader]);

  const [rows, setRows] = useState(fetchedItems);
  const [prevFetchedItems, setPrevFetchedItems] = useState(fetchedItems);
  if (fetchedItems !== prevFetchedItems) {
    setPrevFetchedItems(fetchedItems);
    setRows(fetchedItems);
  }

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
    const item = rows[from];
    const target = rows[to];
    if (!item || !target) return;
    setRows(reorderItems(rows, from, to));
    void moveTodoItem(item.id, target.id);
  };

  const handleAddItem = async (text: string) => {
    await addTodoItem({ todoId, content: text });
  };

  return (
    <View className="flex-1">
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ReorderableList
          ref={listRef}
          data={rows}
          onContentSizeChange={() => {
            if (!scrollToEndOnNextResize.current) return;
            scrollToEndOnNextResize.current = false;
            listRef.current?.scrollToEnd({ animated: true });
          }}
          keyExtractor={(row) => row.id.toString()}
          onReorder={handleReorder}
          extraData={checkedIds}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8 }}
          renderItem={({ item: row }) => (
            <TodoListRow
              row={row}
              checkedIds={checkedIds}
              onToggle={toggleItem}
            />
          )}
        />
      </GestureHandlerRootView>

      <View className="border-t border-slate-700 px-5 pt-2">
        <View className="flex-row">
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
            <SeparatorHorizontalIcon className="text-slate-100" />
          </AppPressable>
        </View>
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
