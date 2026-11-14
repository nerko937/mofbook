import { useState, useEffect } from "react";
import { StyleSheet, View, Button, Modal } from "react-native";
import type { TodoGroup } from "@/db/schema";
import { getGroupColor, MAX_GROUPS } from "@/group-colors";
import { useTodoGroups } from "@/hooks/todos";

type GroupPickerProps = {
  todoId: number;
  selectedGroup: TodoGroup | undefined;
  onSelectGroup: (group: TodoGroup) => void;
};

export default function GroupPicker({
  todoId,
  selectedGroup,
  onSelectGroup,
}: GroupPickerProps) {
  const [groupSelectModalOpen, setGroupSelectModalOpen] = useState(false);

  const { fetchedGroups, addTodoGroup } = useTodoGroups(todoId);

  useEffect(() => {
    const lastGroup = fetchedGroups.at(-1);
    if (selectedGroup === undefined && lastGroup) onSelectGroup(lastGroup);
  }, [fetchedGroups, selectedGroup, onSelectGroup]);

  const handleAddGroup = async () => {
    if (fetchedGroups.length >= MAX_GROUPS) return;
    const newGroup = await addTodoGroup({
      todoId,
      position: fetchedGroups.length + 1,
    });
    onSelectGroup(newGroup);
  };

  return (
    <>
      <Button
        testID="group-picker-btn-change"
        title="Group"
        color={getGroupColor(selectedGroup?.position ?? 1)}
        onPress={() => setGroupSelectModalOpen(true)}
      />
      <Modal
        transparent={true}
        visible={groupSelectModalOpen}
        onRequestClose={() => setGroupSelectModalOpen(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.content}>
            <Button
              testID="group-picker-btn-add"
              title="Add group"
              onPress={handleAddGroup}
            />
            {fetchedGroups.map((group) => (
              <Button
                testID="group-picker-btn-select"
                title={`Switch to Group ${group.position}`}
                key={group.id}
                color={getGroupColor(group.position)}
                onPress={() => {
                  onSelectGroup(group);
                  setGroupSelectModalOpen(false);
                }}
              />
            ))}
            <Button
              title="Cancel"
              onPress={() => setGroupSelectModalOpen(false)}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    minWidth: 250,
    gap: 10,
  },
});
