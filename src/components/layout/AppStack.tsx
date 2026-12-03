import { type ComponentProps, type ReactNode } from "react";
import { KeyboardAvoidingView, View } from "react-native";
import { SURFACE_CLASSES } from "@/components/ui/Card";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import { ChevronLeftIcon } from "lucide-nativewind";
import AppPressable from "@/components/ui/AppPressable";
import { cn } from "@/utils/cn";
import AppText from "../ui/AppText";

type StackProps = ComponentProps<typeof Stack>;

function ScreenContainer({ children }: { children: ReactNode }) {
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
          <View className="flex-1 border-b border-slate-700 bg-slate-900" />
        ),
        headerShadowVisible: false,
        headerLeft: ({ canGoBack }) =>
          canGoBack ? (
            <AppPressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={() => router.back()}
              className={cn(SURFACE_CLASSES, "mr-4 p-2")}
            >
              <ChevronLeftIcon className="text-slate-100" />
            </AppPressable>
          ) : null,
        headerTitle: ({ children }) => (
          <AppText className="text-4xl font-bold">{children}</AppText>
        ),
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
