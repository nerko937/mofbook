import { use, type ComponentProps, type ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HeaderHeightContext } from "@react-navigation/elements";
import { Stack, useRouter } from "expo-router";
import { ChevronLeftIcon } from "lucide-nativewind";
import colors from "tailwindcss/colors";

type StackProps = ComponentProps<typeof Stack>;

// Must be a real component (not inline in `screenLayout`) so the hook runs
// inside the screen's HeaderHeightContext.
function ScreenContainer({ children }: { children: ReactNode }) {
  const keyboardVerticalOffset = use(HeaderHeightContext) ?? 0;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      className="bg-slate-900 p-5"
      behavior="padding"
      keyboardVerticalOffset={keyboardVerticalOffset}
    >
      <SafeAreaView style={styles.flex}>{children}</SafeAreaView>
    </KeyboardAvoidingView>
  );
}

export default function AppStack({
  screenOptions,
  screenLayout,
  ...props
}: StackProps) {
  const router = useRouter();

  return (
    <Stack
      screenLayout={
        screenLayout ??
        (({ children }) => <ScreenContainer>{children}</ScreenContainer>)
      }
      screenOptions={(args) => ({
        headerBackground: () => (
          <View className="flex-1 bg-slate-900 border-b border-slate-700" />
        ),
        headerShadowVisible: false,
        headerLeft: ({ canGoBack }) =>
          canGoBack ? (
            <Pressable onPress={() => router.back()} className="mr-4">
              <ChevronLeftIcon className="text-slate-100 w-8 h-8" />
            </Pressable>
          ) : null,
        headerTintColor: colors.slate[100],
        headerTitleAlign: "left",
        // Let callers override or extend the defaults
        ...(typeof screenOptions === "function"
          ? screenOptions(args)
          : screenOptions),
      })}
      {...props}
    />
  );
}

AppStack.Screen = Stack.Screen;

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});
