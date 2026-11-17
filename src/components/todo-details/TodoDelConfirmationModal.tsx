import { View, Modal, Pressable, Text } from "react-native";
import AppText from "@/components/ui/AppText";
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
        <View className="rounded border border-slate-700 bg-slate-800 p-5 m-8">
          <AppText className="text-center font-bold text-4xl">{`Delete "${todoName}"?`}</AppText>
          <AppText className="text-center text-slate-400 my-3">
            Are you sure you want to permamently remove this todo?
          </AppText>
          <View className="flex flex-row justify-center gap-4 mt-2">
            <Pressable
              className="rounded border border-red-400 bg-red-800 flex-row justify-center items-center flex-1 gap-2 p-2 active:opacity-70 transition-opacity duration-500"
              testID="todo-del-conf-btn-confirm"
              accessibilityRole="button"
              onPress={onConfirmation}
            >
              <TrashIcon className="text-red-200" />
              <Text className="text-red-200">Yes, Delete</Text>
            </Pressable>
            <Pressable
              className="rounded border border-slate-500 flex-row justify-center items-center flex-1 gap-2 p-2 active:opacity-70 transition-opacity duration-500"
              testID="todo-del-conf-btn-dismiss"
              accessibilityRole="button"
              onPress={onDismiss}
            >
              <XIcon className="text-slate-200" />
              <Text className="text-slate-200">Cancel</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
