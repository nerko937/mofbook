import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Link } from "expo-router";
import type { Todo } from "@/db/schema";
import AppText from "@/components/ui/AppText";
import { ChevronRightIcon } from "lucide-nativewind";

export default function TodoRow({ todo }: { todo: Todo }) {
  return (
    <Link
      testID="todo-row"
      href={{
        pathname: "/todos/[id]",
        params: { id: todo.id },
      }}
      asChild
    >
      <TouchableOpacity>
        <View className="rounded border border-slate-700 bg-slate-800 p-3 my-1 flex-row items-center justify-between">
          <AppText style={styles.text}>{todo.name}</AppText>
          <ChevronRightIcon className="text-slate-100" />
        </View>
      </TouchableOpacity>
    </Link>
  );
}

const styles = StyleSheet.create({
  text: {
    fontSize: 16,
  },
});
