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
      className="flex-row items-center gap-1 p-2 bg-blue-800 border border-blue-400 rounded"
      onPress={onDeleteSelected}
    >
      <ListXIcon className="text-blue-200 w-5 h-5" />
      <Text className="text-blue-200">Clear {selectedCount}</Text>
    </Pressable>
  ) : (
    <Pressable
      testID="delete-todo-btn-modal-opn"
      accessibilityRole="button"
      accessibilityLabel="Delete todo"
      onPress={onDeleteTodo}
    >
      <TrashIcon className="text-slate-400 w-6.5 h-6.5" />
    </Pressable>
  );
};

export default HeaderRight;
