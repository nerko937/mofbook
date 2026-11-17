import { FlatList, View } from "react-native";
import { useTodos } from "@/hooks/todos";
import TextSubmitter from "@/components/ui/TextSubmitter";
import TodoRow from "@/components/index/TodoRow";

export default function Index() {
  const { fetchedTodos, groupsByTodoId, addTodo } = useTodos();

  return (
    <>
      <FlatList
        data={fetchedTodos}
        extraData={groupsByTodoId}
        contentContainerClassName="px-5 pt-1"
        keyExtractor={(todo) => todo.id.toString()}
        renderItem={({ item: todo }) => (
          <TodoRow todo={todo} groups={groupsByTodoId.get(todo.id) ?? []} />
        )}
      />
      <View className="border-t border-slate-700 px-5 pt-2">
        <TextSubmitter externalHandler={addTodo} placeholder="Add a todo..." />
      </View>
    </>
  );
}
