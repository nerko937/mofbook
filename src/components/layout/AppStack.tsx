import { useState, type ComponentProps, type ReactNode } from "react";
import { KeyboardAvoidingView, Modal, View } from "react-native";
import { SURFACE_CLASSES } from "@/components/ui/Card";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Link, Stack, usePathname, useRouter } from "expo-router";
import {
  BellRingIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MenuIcon,
  SquareCheckBigIcon,
  XIcon,
} from "lucide-nativewind";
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

const NAV_CARD_STYLES = {
  current: {
    card: "border-sky-300/50 bg-sky-300/20",
    iconView: "bg-slate-800/70",
    chevron: "text-slate-600",
  },
  available: {
    card: "border-slate-700 bg-slate-700/30",
    iconView: "bg-slate-700",
    chevron: "text-slate-300",
  },
} as const;

interface NavCardProps {
  testID: string;
  text: string;
  pathname: "/" | "/reminders";
  icon: ReactNode;
  onNavigate: () => void;
}

function NavCard({ testID, text, pathname, icon, onNavigate }: NavCardProps) {
  const actualPathname = usePathname();
  const isCurrent = pathname === actualPathname;
  const navCardStyles = NAV_CARD_STYLES[isCurrent ? "current" : "available"];
  return (
    <Link
      href={pathname}
      replace
      onPress={(e) => {
        if (isCurrent) {
          e.preventDefault();
        }
        onNavigate();
      }}
      asChild
    >
      <AppPressable
        testID={testID}
        accessibilityRole="link"
        accessibilityLabel="TodosNav"
        accessibilityState={{ disabled: isCurrent }}
        disabled={isCurrent}
        onPress={() => {}}
      >
        <View
          className={cn(
            "mb-3 flex-row items-center rounded-xl border bg-sky-300/20 p-3",
            navCardStyles.card,
          )}
        >
          <View className={cn("mr-3 rounded-xl p-2", navCardStyles.iconView)}>
            {icon}
          </View>
          <AppText className="text-xl font-bold">{text}</AppText>
          <ChevronRightIcon className={cn("ml-auto", navCardStyles.chevron)} />
        </View>
      </AppPressable>
    </Link>
  );
}

export default function AppStack({
  screenOptions,
  screenLayout,
  ...props
}: StackProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [menuModalOpen, setMenuModalOpen] = useState(false);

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
              testID="stack-btn-back"
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={() => router.back()}
              className={cn(SURFACE_CLASSES, "mr-4 p-2")}
            >
              <ChevronLeftIcon className="text-slate-100" />
            </AppPressable>
          ) : (
            <>
              <AppPressable
                testID="stack-btn-menu"
                accessibilityRole="button"
                accessibilityLabel="Menu"
                onPress={() => setMenuModalOpen(true)}
                className={cn(SURFACE_CLASSES, "mr-4 p-2")}
              >
                <MenuIcon className="text-slate-100" />
              </AppPressable>
              <Modal
                animationType="fade"
                transparent={true}
                visible={menuModalOpen}
                onRequestClose={() => setMenuModalOpen(false)}
              >
                <View className="flex-1 flex-row bg-slate-950/80">
                  <View
                    testID="nav-view-menu"
                    className="h-full w-3/4 border-r border-slate-600 bg-slate-800 px-4"
                    style={{ paddingTop: insets.top }}
                  >
                    <View className="mb-3 flex-row justify-between border-b border-slate-600 py-3">
                      <AppText className="text-4xl font-bold">
                        Navigation
                      </AppText>
                      <AppPressable
                        testID="nav-btn-close"
                        accessibilityRole="button"
                        accessibilityLabel="Close menu"
                        onPress={() => setMenuModalOpen(false)}
                        className="rounded-xl border border-slate-600 bg-slate-700 p-2"
                      >
                        <XIcon className="text-slate-100" />
                      </AppPressable>
                    </View>
                    <NavCard
                      testID="nav-card-todos"
                      text="Todos"
                      pathname="/"
                      onNavigate={() => setMenuModalOpen(false)}
                      icon={<SquareCheckBigIcon className="text-sky-400" />}
                    />
                    <NavCard
                      testID="nav-card-reminders"
                      text="Reminders"
                      pathname="/reminders"
                      onNavigate={() => setMenuModalOpen(false)}
                      icon={<BellRingIcon className="text-amber-500" />}
                    />
                  </View>
                </View>
              </Modal>
            </>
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
  );
}

AppStack.Screen = Stack.Screen;
