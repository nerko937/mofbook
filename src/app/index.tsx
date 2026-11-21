import { ActivityIndicator, FlatList, View } from "react-native";
import colors from "tailwindcss/colors";
import { useTodos } from "@/hooks/todos";
import TextSubmitter from "@/components/ui/TextSubmitter";
import TodoRow from "@/components/index/TodoRow";

export default function Index() {
  const { fetchedTodos, headersByTodoId, addTodo, isLoading } = useTodos();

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
          initialNumToRender={15}
        />
      )}
      <View className="border-t border-slate-700 px-5 pt-2">
        <TextSubmitter externalHandler={addTodo} placeholder="Add a todo..." />
      </View>
    </>
  );
}
