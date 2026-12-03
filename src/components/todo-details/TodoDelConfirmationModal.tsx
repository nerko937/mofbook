import { View, Modal, Text } from "react-native";
import AppText from "@/components/ui/AppText";
import AppPressable from "@/components/ui/AppPressable";
import Card from "@/components/ui/Card";
import { TrashIcon, XIcon } from "lucide-nativewind";

type TodoDelConfirmationModalProps = {
  visible: boolean;
  todoName: string;
  onConfirmation: () => void;
  onDismiss: () => void;
};

export default function TodoDelConfirmationModal({
  visible,
  todoName,
  onConfirmation,
  onDismiss,
}: TodoDelConfirmationModalProps) {
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onDismiss}
    >
      <View className="flex-1 justify-center bg-slate-950/80">
        <Card className="m-8 px-7 py-8">
          <AppText className="text-center text-4xl font-bold">{`Delete "${todoName}"?`}</AppText>
          <AppText className="my-3 text-center text-slate-400">
            Are you sure you want to permamently remove this todo?
          </AppText>
          <View className="mt-2 flex-row justify-center gap-4">
            <AppPressable
              className="flex-1 flex-row items-center justify-center gap-2 rounded-xl bg-red-700 p-4"
              testID="todo-del-conf-btn-confirm"
              accessibilityRole="button"
              onPress={onConfirmation}
            >
              <TrashIcon className="text-slate-100" strokeWidth={1.5} />
              <Text className="text-slate-100">Yes, Delete</Text>
            </AppPressable>
            <AppPressable
              className="flex-1 flex-row items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 p-4"
              testID="todo-del-conf-btn-dismiss"
              accessibilityRole="button"
              onPress={onDismiss}
            >
              <XIcon className="text-slate-200" />
              <Text className="text-slate-200">Cancel</Text>
            </AppPressable>
          </View>
        </Card>
      </View>
    </Modal>
  );
}
