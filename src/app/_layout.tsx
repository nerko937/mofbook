import { useEffect } from "react";
import * as SplashScreen from "expo-splash-screen";
import * as SystemUI from "expo-system-ui";
import colors from "tailwindcss/colors";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import migrations from "../db/drizzle/migrations";
import { db } from "@/db/client";
import { initReminderNotifications } from "@/notifications/reminder-notifications";
import AppText from "@/components/ui/AppText";
import AppStack from "@/components/layout/AppStack";
import "@/global.css";

// Prevent the splash screen from auto-hiding while we migrate the database
SplashScreen.preventAutoHideAsync();

initReminderNotifications();

// Root native view sits behind the navigator; without this it's white and
// flashes through during screen transitions.
SystemUI.setBackgroundColorAsync(colors.slate[900]);

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);

  useEffect(() => {
    if (success || error) {
      // Hide the splash screen once migrations are complete
      SplashScreen.hideAsync();
    }
  }, [success, error]);

  if (error) {
    return (
      <View className="flex-1 bg-slate-900 p-5">
        <AppText>Database Error: {error.message}</AppText>
      </View>
    );
  }

  // Render nothing while migrations are running; the Splash Screen covers this
  if (!success) {
    return null;
  }

  return (
    <GestureHandlerRootView className="flex-1">
      <AppStack>
        <AppStack.Screen name="index" options={{ title: "Todos" }} />
        <AppStack.Screen name="todos/[id]" options={{ title: "" }} />
        <AppStack.Screen name="reminders" options={{ title: "Reminders" }} />
      </AppStack>
    </GestureHandlerRootView>
  );
}
