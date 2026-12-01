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
    <Modal transparent={true} visible={visible} onRequestClose={onDismiss}>
      <View className="flex-1 justify-center bg-black/50">
        <Card className="m-8 p-5">
          <AppText className="text-center text-4xl font-bold">{`Delete "${todoName}"?`}</AppText>
          <AppText className="my-3 text-center text-slate-400">
            Are you sure you want to permamently remove this todo?
          </AppText>
          <View className="mt-2 flex-row justify-center gap-4">
            <AppPressable
              className="flex-1 flex-row items-center justify-center gap-2 rounded-xl border border-red-400 bg-red-800 p-2"
              testID="todo-del-conf-btn-confirm"
              accessibilityRole="button"
              onPress={onConfirmation}
            >
              <TrashIcon className="text-red-200" />
              <Text className="text-red-200">Yes, Delete</Text>
            </AppPressable>
            <AppPressable
              className="flex-1 flex-row items-center justify-center gap-2 rounded-xl border border-slate-500 p-2"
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
