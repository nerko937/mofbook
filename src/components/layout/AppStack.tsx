import { useState, type ComponentProps } from "react";
import { View } from "react-native";
import { Stack, useRouter } from "expo-router";
import { ChevronLeftIcon, MenuIcon } from "lucide-nativewind";
import { SURFACE_CLASSES } from "@/components/ui/Card";
import AppPressable from "@/components/ui/AppPressable";
import AppText from "@/components/ui/AppText";
import ScreenContainer from "@/components/layout/ScreenContainer";
import NavMenu from "@/components/layout/NavMenu";
import { cn } from "@/utils/cn";

type StackProps = ComponentProps<typeof Stack>;

export default function AppStack({
  screenOptions,
  screenLayout,
  ...props
}: StackProps) {
  const router = useRouter();
  const [menuModalOpen, setMenuModalOpen] = useState(false);

  return (
    <>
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
                testID="stack-btn-back"
                accessibilityRole="button"
                accessibilityLabel="Go back"
                onPress={() => router.back()}
                className={cn(SURFACE_CLASSES, "mr-4 p-2")}
              >
                <ChevronLeftIcon className="text-slate-100" />
              </AppPressable>
            ) : (
              <AppPressable
                testID="stack-btn-menu"
                accessibilityRole="button"
                accessibilityLabel="Menu"
                onPress={() => setMenuModalOpen(true)}
                className={cn(SURFACE_CLASSES, "mr-4 p-2")}
              >
                <MenuIcon className="text-slate-100" />
              </AppPressable>
            ),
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
      <NavMenu
        visible={menuModalOpen}
        onClose={() => setMenuModalOpen(false)}
      />
    </>
  );
}

AppStack.Screen = Stack.Screen;
