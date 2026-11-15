import { Button, StyleSheet, View, Modal } from "react-native";
import AppText from "@/components/ui/AppText";

type ConfirmationModalProps = {
  visible: boolean;
  onConfirmation: () => void;
  onDismiss: () => void;
};

export default function ConfirmationModal({
  visible,
  onConfirmation,
  onDismiss,
}: ConfirmationModalProps) {
  return (
    <Modal transparent={true} visible={visible} onRequestClose={onDismiss}>
      <View style={styles.overlay}>
        <View style={styles.content}>
          <AppText style={styles.text}>Are you sure?</AppText>
          <Button
            testID="confirmation-modal-btn-confirm"
            title="Yes"
            color="red"
            onPress={onConfirmation}
          />
          <Button
            testID="confirmation-modal-btn-dismiss"
            title="Cancel"
            onPress={onDismiss}
          />
        </View>
      </View>
    </Modal>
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
  text: {
    fontSize: 18,
    textAlign: "center",
    marginBottom: 10,
  },
});
