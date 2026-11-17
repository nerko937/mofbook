import { useState, useEffect, type ReactNode } from "react";
import { View, Pressable } from "react-native";
import { PlusIcon } from "lucide-nativewind";
import type { TodoGroup } from "@/db/schema";
import {
  getGroupBgClass,
  MAX_GROUPS,
  pickRandomColorIndex,
} from "@/group-colors";
import { useTodoGroups } from "@/hooks/todos";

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
        <View className="self-center flex-row flex-wrap items-center justify-center rounded border border-slate-700 bg-slate-800 gap-2 mb-2 p-2">
          {fetchedGroups.map((group) => (
            <Pressable
              testID="group-picker-btn-select"
              accessibilityRole="button"
              accessibilityLabel={`Select group ${group.position}`}
              key={group.id}
              hitSlop={PALETTE_HIT_SLOP}
              className={`w-6 h-6 rounded ${getGroupBgClass(group.colorIndex)} active:opacity-70 transition-opacity duration-500`}
              onPress={() => {
                onSelectGroup(group);
                setPaletteOpen(false);
              }}
            />
          ))}
          <Pressable
            testID="group-picker-btn-add"
            accessibilityLabel="Add group"
            hitSlop={PALETTE_HIT_SLOP}
            className="w-6 h-6 rounded border border-slate-700 bg-slate-800 items-center active:opacity-70 transition-opacity duration-500"
            accessibilityRole="button"
            accessibilityState={{ disabled: isAddDisabled }}
            disabled={isAddDisabled}
            onPress={handleAddGroup}
          >
            <PlusIcon
              className={`w-5 h-5 ${isAddDisabled ? "text-slate-700" : "text-slate-100"}`}
            />
          </Pressable>
        </View>
      )}
      <View className="flex-row">
        <Pressable
          testID="group-picker-btn-change"
          accessibilityRole="button"
          accessibilityLabel="Change group"
          className="justify-center rounded border border-slate-700 bg-slate-800 p-2 mr-2 active:opacity-70 transition-opacity duration-500"
          onPress={() => setPaletteOpen((open) => !open)}
        >
          <View
            className={`w-6 h-6 rounded ${getGroupBgClass(selectedGroup?.colorIndex ?? 0)}`}
          />
        </Pressable>
        <View className="flex-1">{children}</View>
      </View>
    </View>
  );
}
