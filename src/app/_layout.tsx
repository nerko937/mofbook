import { useEffect } from "react";
import * as SplashScreen from "expo-splash-screen";
import * as SystemUI from "expo-system-ui";
import colors from "tailwindcss/colors";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { initReminderNotifications } from "@/notifications/reminder-notifications";
import AppText from "@/components/ui/AppText";
import AppStack from "@/components/layout/AppStack";
import "@/global.css";
import { useAppBoot } from "@/hooks/app-boot";
import WelcomeScreen from "@/components/layout/WelcomeScreen";

// Prevent the splash screen from auto-hiding while we migrate the database
SplashScreen.preventAutoHideAsync();

initReminderNotifications();

// Root native view sits behind the navigator; without this it's white and
// flashes through during screen transitions.
SystemUI.setBackgroundColorAsync(colors.slate[900]);

export default function RootLayout() {
  const { bootState, error, startFresh, importData } = useAppBoot();

  useEffect(() => {
    if (bootState !== "migrating" || error) {
      SplashScreen.hideAsync();
    }
  }, [bootState, error]);

  if (error) {
    return (
      <View className="flex-1 bg-slate-900 p-5">
        <AppText>Database Error: {error.message}</AppText>
      </View>
    );
  }

  if (bootState === "migrating") {
    return null;
  }

  if (bootState === "welcome") {
    return (
      <WelcomeScreen onStartFresh={startFresh} onImportData={importData} />
    );
  }

  return (
    <GestureHandlerRootView className="flex-1">
      <AppStack>
        <AppStack.Screen
          name="index"
          options={{ title: "Todos", animation: "fade_from_bottom" }}
        />
        <AppStack.Screen
          name="todos/[id]"
          options={{ title: "", animation: "simple_push" }}
        />
        <AppStack.Screen
          name="reminders"
          options={{ title: "Reminders", animation: "fade_from_bottom" }}
        />
        <AppStack.Screen
          name="export"
          options={{ title: "Export", animation: "fade_from_bottom" }}
        />
      </AppStack>
    </GestureHandlerRootView>
  );
}
