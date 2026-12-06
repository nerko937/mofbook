import { ActivityIndicator, FlatList, View, Text } from "react-native";
import colors from "tailwindcss/colors";
import { useTodos } from "@/hooks/todos";
import TextSubmitter from "@/components/ui/TextSubmitter";
import TodoRow from "@/components/index/TodoRow";
import { useNavigation } from "expo-router";
import { useLayoutEffect } from "react";
import { SquareCheckBigIcon } from "lucide-nativewind";
import EmptyRow from "@/components/ui/EmptyRow";

export default function Index() {
  const { fetchedTodos, headersByTodoId, addTodo, isLoading } = useTodos();
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View className="flex-row items-center rounded-full border border-sky-400 bg-slate-800 px-2 py-1">
          <SquareCheckBigIcon
            className="mr-1 size-4 text-sky-400"
            strokeWidth={2.5}
          />
          <Text className="font-semibold text-sky-400">
            {fetchedTodos.length} lists
          </Text>
        </View>
      ),
    });
  }, [navigation, fetchedTodos]);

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
