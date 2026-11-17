import { useState, useEffect, type ReactNode } from "react";
import { View } from "react-native";
import { PlusIcon } from "lucide-nativewind";
import type { TodoGroup } from "@/db/schema";
import {
  getGroupBgClass,
  MAX_GROUPS,
  pickRandomColorIndex,
} from "@/group-colors";
import { useTodoGroups } from "@/hooks/todos";
import AppPressable from "@/components/ui/AppPressable";
import Card, { SURFACE_CLASSES } from "@/components/ui/Card";
import { cn } from "@/utils/cn";

// Palette items are 8px apart, so 4px per side is the most that won't overlap.
const PALETTE_HIT_SLOP = 4;

type GroupPickerProps = {
  todoId: number;
  selectedGroup: TodoGroup | undefined;
  onSelectGroup: (group: TodoGroup) => void;
  children: ReactNode;
};

export default function GroupPicker({
  todoId,
  selectedGroup,
  onSelectGroup,
  children,
}: GroupPickerProps) {
  const [paletteOpen, setPaletteOpen] = useState(false);

  const { fetchedGroups, addTodoGroup, ensureFirstGroup } =
    useTodoGroups(todoId);

  useEffect(() => {
    void ensureFirstGroup(todoId);
  }, [todoId, ensureFirstGroup]);

  useEffect(() => {
    const lastGroup = fetchedGroups.at(-1);
    if (selectedGroup === undefined && lastGroup) onSelectGroup(lastGroup);
  }, [fetchedGroups, selectedGroup, onSelectGroup]);

  const isAddDisabled = fetchedGroups.length >= MAX_GROUPS;

  const handleAddGroup = async () => {
    const colorIndex = pickRandomColorIndex(
      fetchedGroups.map((group) => group.colorIndex),
    );
    if (colorIndex === undefined) return;
    const newGroup = await addTodoGroup({
      todoId,
      position: fetchedGroups.length + 1,
      colorIndex,
    });
    onSelectGroup(newGroup);
  };

  return (
    <View className="border-t border-slate-700 px-5 pt-2">
      {paletteOpen && (
        <Card className="mb-2 flex-row flex-wrap items-center justify-center gap-2 self-center p-2">
          {fetchedGroups.map((group) => (
            <AppPressable
              testID="group-picker-btn-select"
              accessibilityRole="button"
              accessibilityLabel={`Select group ${group.position}`}
              key={group.id}
              hitSlop={PALETTE_HIT_SLOP}
              className={cn(
                "size-6 rounded",
                getGroupBgClass(group.colorIndex),
              )}
              onPress={() => {
                onSelectGroup(group);
                setPaletteOpen(false);
              }}
            />
          ))}
          <AppPressable
            testID="group-picker-btn-add"
            accessibilityLabel="Add group"
            hitSlop={PALETTE_HIT_SLOP}
            className={cn(SURFACE_CLASSES, "size-6 items-center")}
            accessibilityRole="button"
            accessibilityState={{ disabled: isAddDisabled }}
            disabled={isAddDisabled}
            onPress={handleAddGroup}
          >
            <PlusIcon
              className={cn(
                "size-5",
                isAddDisabled ? "text-slate-700" : "text-slate-100",
              )}
            />
          </AppPressable>
        </Card>
      )}
      <View className="flex-row">
        <AppPressable
          testID="group-picker-btn-change"
          accessibilityRole="button"
          accessibilityLabel="Change group"
          className={cn(SURFACE_CLASSES, "mr-2 justify-center p-2")}
          onPress={() => setPaletteOpen((open) => !open)}
        >
          <View
            className={cn(
              "size-6 rounded",
              getGroupBgClass(selectedGroup?.colorIndex ?? 0),
            )}
          />
        </AppPressable>
        <View className="flex-1">{children}</View>
      </View>
    </View>
  );
}
