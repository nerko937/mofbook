import { ActivityIndicator, FlatList, View, Text } from "react-native";
import colors from "tailwindcss/colors";
import { useTodos } from "@/hooks/todos";
import TextSubmitter from "@/components/ui/TextSubmitter";
import TodoRow from "@/components/index/TodoRow";
import { useNavigation } from "expo-router";
import { useLayoutEffect } from "react";
import { SquareCheckBigIcon } from "lucide-nativewind";
import EmptyRow from "@/components/ui/EmptyRow";
import { cn } from "@/utils/cn";

const PILL_STYLES = {
  active: { border: "border-sky-400", text: "text-sky-400" },
  disabled: { border: "border-slate-700", text: "text-slate-400" },
} as const;

export default function Index() {
  const { fetchedTodos, headersByTodoId, addTodo, isLoading } = useTodos();
  const navigation = useNavigation();
  const pillStyles =
    PILL_STYLES[fetchedTodos.length > 0 ? "active" : "disabled"];

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View
          className={cn(
            "flex-row items-center rounded-full border bg-slate-800 px-2 py-1",
            pillStyles.border,
          )}
        >
          <SquareCheckBigIcon
            className={cn("mr-1 size-4", pillStyles.text)}
            strokeWidth={2.5}
          />
          <Text className={cn("font-semibold", pillStyles.text)}>
            {fetchedTodos.length} lists
          </Text>
        </View>
      ),
    });
  }, [navigation, fetchedTodos, pillStyles]);

  return (
    <>
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.slate[600]} />
        </View>
      ) : (
        <FlatList
          data={fetchedTodos}
          extraData={headersByTodoId}
          contentContainerClassName="px-5 pt-1"
          keyExtractor={(todo) => todo.id.toString()}
          renderItem={({ item: todo }) => (
            <TodoRow todo={todo} headers={headersByTodoId.get(todo.id) ?? []} />
          )}
          ListEmptyComponent={
            <EmptyRow
              icon={SquareCheckBigIcon}
              title="No todo lists yet"
              description="Enter a name below to create your first list"
            />
          }
          initialNumToRender={15}
        />
      )}
      <View className="border-t border-slate-700 px-5 pt-2">
        <TextSubmitter externalHandler={addTodo} placeholder="Add a todo..." />
      </View>
    </>
  );
}
