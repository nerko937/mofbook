import { View } from "react-native";
import { TrashIcon, BroomIcon } from "lucide-nativewind";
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
  const hasSelection = selectedCount > 0;

  return (
    <View className="flex-row items-center gap-2">
      <AppPressable
        testID="delete-items-btn-del-checked"
        accessibilityRole="button"
        accessibilityState={{ disabled: !hasSelection }}
        disabled={!hasSelection}
        className={cn(
          "rounded border bg-slate-800 p-2",
          hasSelection ? "border-sky-400" : "border-slate-700",
        )}
        onPress={onDeleteSelected}
      >
        <BroomIcon
          className={hasSelection ? "text-sky-400" : "text-slate-700"}
        />
      </AppPressable>
      <AppPressable
        testID="delete-todo-btn-modal-opn"
        className={cn(SURFACE_CLASSES, "p-2")}
        accessibilityRole="button"
        accessibilityLabel="Delete todo"
        onPress={onDeleteTodo}
      >
        <TrashIcon className="text-red-500" />
      </AppPressable>
    </View>
  );
};

export default HeaderRight;
