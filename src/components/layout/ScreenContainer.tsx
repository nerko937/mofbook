import { type ReactNode } from "react";
import { KeyboardAvoidingView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ScreenContainer({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      className="flex-1 bg-slate-900"
      behavior="padding"
      keyboardVerticalOffset={-insets.bottom + 8}
    >
      {/* Plain View with padding from the (synchronous) insets hook: the native
          SafeAreaView reports zero insets on its first layout pass, which made
          the bottom submitter jump up after the screen mounted. */}
      <View
        className="flex-1"
        style={{
          paddingBottom: insets.bottom,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        }}
      >
        {children}
      </View>
    </KeyboardAvoidingView>
  );
}
