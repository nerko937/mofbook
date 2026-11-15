import { FlatList, StyleSheet } from "react-native";
import { useTodos } from "@/hooks/todos";
import AppText from "@/components/ui/AppText";
import TextSubmitter from "@/components/ui/TextSubmitter";
import TodoRow from "@/components/index/TodoRow";

export default function Index() {
  const { fetchedTodos, addTodo } = useTodos();

  return (
    <>
      <AppText className="font-bold text-4xl mb-4">Todos</AppText>
      <FlatList
        style={styles.list}
        data={fetchedTodos}
        keyExtractor={(todo) => todo.id.toString()}
        renderItem={({ item: todo }) => <TodoRow todo={todo} />}
      />
      <TextSubmitter externalHandler={addTodo} />
    </>
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
});
