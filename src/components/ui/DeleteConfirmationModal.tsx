import { View, Modal } from "react-native";
import AppText from "@/components/ui/AppText";
import AppPressable from "@/components/ui/AppPressable";
import Card from "@/components/ui/Card";
import { TrashIcon, XIcon } from "lucide-nativewind";

type DeleteConfirmationModalProps = {
  visible: boolean;
  name: string;
  onConfirmation: () => void;
  onDismiss: () => void;
};

export default function DeleteConfirmationModal({
  visible,
  name,
  onConfirmation,
  onDismiss,
}: DeleteConfirmationModalProps) {
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onDismiss}
    >
      <View className="flex-1 justify-center bg-slate-950/80">
        <Card className="m-8 px-7 py-8">
          <AppText className="text-center text-4xl font-bold">{`Delete "${name}"?`}</AppText>
          <AppText muted className="my-3 text-center">
            Are you sure you want to permanently remove this item?
          </AppText>
          <View className="mt-2 flex-row justify-center gap-4">
            <AppPressable
              className="flex-1 flex-row items-center justify-center gap-2 rounded-xl bg-red-700 p-4"
              testID="delconf-btn-confirm"
              accessibilityRole="button"
              accessibilityLabel="Confirm delete"
              onPress={onConfirmation}
            >
              <TrashIcon className="text-slate-100" strokeWidth={1.5} />
              <AppText>Yes, Delete</AppText>
            </AppPressable>
            <AppPressable
              className="flex-1 flex-row items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 p-4"
              testID="delconf-btn-dismiss"
              accessibilityRole="button"
              accessibilityLabel="Cancel delete"
              onPress={onDismiss}
            >
              <XIcon className="text-slate-200" />
              <AppText className="text-slate-200">Cancel</AppText>
            </AppPressable>
          </View>
        </Card>
      </View>
    </Modal>
  );
}
