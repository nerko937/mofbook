import { Text } from "react-native";
import { TrashIcon, ListXIcon } from "lucide-nativewind";
import AppPressable from "@/components/ui/AppPressable";
import { SURFACE_CLASSES } from "@/components/ui/Card";
import { cn } from "@/utils/cn";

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
    <AppPressable
      testID="delete-items-btn-del-checked"
      accessibilityRole="button"
      className="flex-row items-center gap-1 rounded border border-sky-400 bg-sky-800 p-2"
      onPress={onDeleteSelected}
    >
      <ListXIcon className="size-5 text-sky-200" />
      <Text className="text-sky-200">Clear {selectedCount}</Text>
    </AppPressable>
  ) : (
    <AppPressable
      testID="delete-todo-btn-modal-opn"
      className={cn(SURFACE_CLASSES, "p-2")}
      accessibilityRole="button"
      accessibilityLabel="Delete todo"
      onPress={onDeleteTodo}
    >
      <TrashIcon className="size-6 text-slate-300" />
    </AppPressable>
  );
};

export default HeaderRight;
