import { FlatList } from "react-native";
import { useTodos } from "@/hooks/todos";
import TextSubmitter from "@/components/ui/TextSubmitter";
import TodoRow from "@/components/todos/TodoRow";
import { useNavigation } from "expo-router";
import { useLayoutEffect } from "react";
import { TODOS_ICON } from "@/components/layout/NavMenu";
import EmptyRow from "@/components/ui/EmptyRow";
import LoadingView from "@/components/ui/LoadingView";
import BottomBar from "@/components/ui/BottomBar";
import HeaderPill from "@/components/ui/HeaderPill";

export default function Index() {
  const { fetchedTodos, headersByTodoId, addTodo, isLoading } = useTodos();
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <HeaderPill
          icon={TODOS_ICON}
          label={`${fetchedTodos.length} ${fetchedTodos.length === 1 ? "list" : "lists"}`}
          active={fetchedTodos.length > 0}
          tone="sky"
        />
      ),
    });
  }, [navigation, fetchedTodos]);

  return (
    <>
      {isLoading ? (
        <LoadingView />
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
              icon={TODOS_ICON}
              title="No todo lists yet"
              description="Enter a name below to create your first list"
            />
          }
          initialNumToRender={15}
        />
      )}
      <BottomBar>
        <TextSubmitter externalHandler={addTodo} placeholder="Add a todo..." />
      </BottomBar>
    </>
  );
}
