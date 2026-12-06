import { useState } from "react";
import { View, Text } from "react-native";
import { TrashIcon } from "lucide-nativewind";
import type { Reminder } from "@/db/schema";
import AppText from "@/components/ui/AppText";
import AppPressable from "@/components/ui/AppPressable";
import Card from "@/components/ui/Card";
import DeleteConfirmationModal from "@/components/ui/DeleteConfirmationModal";
import { getGroupBgClass, getGroupTextClass } from "@/group-colors";
import { cn } from "@/utils/cn";

type ReminderRowProps = {
  reminder: Reminder;
  onDelete: (id: number) => void;
};

const pad = (value: number) => value.toString().padStart(2, "0");

export default function ReminderRow({ reminder, onDelete }: ReminderRowProps) {
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  return (
    <Card testID="reminder-row" className="my-1.5 flex-row items-center p-3">
      <View
        className={cn(
          "mr-3 size-4 rounded-full",
          getGroupBgClass(reminder.colorIndex),
        )}
      />
      <View className="flex-1">
        <AppText className="text-xl font-bold">{reminder.title}</AppText>
        <View className="flex-row items-center gap-2">
          <Text
            className={cn(
              "text-lg font-bold",
              getGroupTextClass(reminder.colorIndex),
            )}
          >
            {pad(reminder.hour)}:{pad(reminder.minute)}
          </Text>
          <Text className="text-slate-400">Every day</Text>
        </View>
      </View>
      <AppPressable
        testID="reminder-btn-delete"
        className="rounded-xl border border-slate-600 bg-slate-700 p-2"
        accessibilityRole="button"
        accessibilityLabel="Delete reminder"
        onPress={() => setDeleteModalOpen(true)}
      >
        <TrashIcon className="text-slate-300" />
      </AppPressable>

      <DeleteConfirmationModal
        visible={deleteModalOpen}
        name={reminder.title}
        onConfirmation={() => {
          onDelete(reminder.id);
          setDeleteModalOpen(false);
        }}
        onDismiss={() => setDeleteModalOpen(false)}
      />
    </Card>
  );
}
