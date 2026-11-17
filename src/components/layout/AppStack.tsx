import { type ComponentProps, type ReactNode } from "react";
import { KeyboardAvoidingView, Pressable, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import { ChevronLeftIcon } from "lucide-nativewind";
import colors from "tailwindcss/colors";

type StackProps = ComponentProps<typeof Stack>;

function ScreenContainer({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      className="flex-1 bg-slate-900"
      behavior="padding"
      keyboardVerticalOffset={-insets.bottom + 8}
    >
      <SafeAreaView className="flex-1" edges={["bottom", "left", "right"]}>
        {children}
      </SafeAreaView>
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
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={() => router.back()}
              className="mr-4 active:opacity-70 transition-opacity duration-500"
            >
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
