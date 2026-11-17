import { Pressable, Text } from "react-native";
import { TrashIcon, ListXIcon } from "lucide-nativewind";

type HeaderRightProps = {
  selectedCount: number;
  onDeleteSelected: () => void;
  onDeleteTodo: () => void;
};

const HeaderRight = ({
  selectedCount,
  onDeleteSelected,
  onDeleteTodo,
}: HeaderRightProps) => {
  return selectedCount > 0 ? (
    <Pressable
      testID="delete-items-btn-del-checked"
      accessibilityRole="button"
      className="flex-row items-center gap-1 p-2 bg-sky-800 border border-sky-400 rounded active:opacity-70 transition-opacity duration-500"
      onPress={onDeleteSelected}
    >
      <ListXIcon className="text-sky-200 w-5 h-5" />
      <Text className="text-sky-200">Clear {selectedCount}</Text>
    </Pressable>
  ) : (
    <Pressable
      testID="delete-todo-btn-modal-opn"
      className="rounded border border-slate-700 bg-slate-800 p-2 active:opacity-70 transition-opacity duration-500"
      accessibilityRole="button"
      accessibilityLabel="Delete todo"
      onPress={onDeleteTodo}
    >
      <TrashIcon className="text-slate-300 w-6 h-6" />
    </Pressable>
  );
};

export default HeaderRight;
