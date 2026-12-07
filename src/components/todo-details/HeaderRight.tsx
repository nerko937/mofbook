import { Text, View } from "react-native";
import { TrashIcon, BroomIcon } from "lucide-nativewind";
import AppPressable from "@/components/ui/AppPressable";
import { SURFACE_CLASSES } from "@/styles/surface";
import { cn } from "@/utils/cn";

type HeaderRightProps = {
  selectedCount: number;
  onDeleteSelected: () => void;
  onDeleteTodo: () => void;
};

const CLEAR_BUTTON_STYLES = {
  active: { button: "border-sky-400", icon: "text-sky-400" },
  disabled: { button: "border-slate-700", icon: "text-slate-700" },
} as const;

const SelectionBadge = ({ count }: { count: number }) => (
  <View
    pointerEvents="none"
    className="absolute right-0 top-0 min-w-5 items-center justify-center rounded-full bg-sky-500 px-1"
  >
    <Text className="text-sm font-bold text-slate-100">{count}</Text>
  </View>
);

const HeaderRight = ({
  selectedCount,
  onDeleteSelected,
  onDeleteTodo,
}: HeaderRightProps) => {
  const hasSelection = selectedCount > 0;
  const clearStyles = CLEAR_BUTTON_STYLES[hasSelection ? "active" : "disabled"];

  return (
    <View className="flex-row items-center">
      {/* Padding keeps the badge inside this view's bounds so the navigation
          header doesn't clip it. It's symmetric (py) so the buttons stay
          vertically centered. */}
      <View className="py-2 pr-2">
        <AppPressable
          testID="delete-items-btn-delete-checked"
          accessibilityRole="button"
          accessibilityLabel="Delete checked items"
          accessibilityState={{ disabled: !hasSelection }}
          disabled={!hasSelection}
          className={cn(
            "rounded-xl border bg-slate-800 p-2",
            clearStyles.button,
          )}
          onPress={onDeleteSelected}
        >
          <BroomIcon className={clearStyles.icon} />
        </AppPressable>
        {hasSelection && <SelectionBadge count={selectedCount} />}
      </View>
      <AppPressable
        testID="delete-todo-btn-open-modal"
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
