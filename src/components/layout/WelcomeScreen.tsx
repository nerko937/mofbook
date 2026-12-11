import { View, Text } from "react-native";
import AppText from "@/components/ui/AppText";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from "expo-image";
import WideButton from "../ui/WideButton";
import { ArrowRightIcon, DownloadIcon } from "lucide-nativewind";

type WelcomeScreenProps = {
  onStartFresh: () => void;
  onImportData: () => void;
};

export default function WelcomeScreen({
  onStartFresh,
  onImportData,
}: WelcomeScreenProps) {
  return (
    <SafeAreaView className="flex-1">
      <View className="flex-1 items-center justify-center gap-3 px-10">
        <Image
          style={{ width: "100", height: "100" }}
          source={require("@/assets/images/icon.png")}
          contentFit="cover"
        />
        <AppText className="mt-3 text-3xl font-bold">
          Welcome to Mofbook
        </AppText>
        <AppText muted className="text-center text-lg">
          Keep your lists organized, group tasks with colored sections, and stay
          on track with daily reminders.
        </AppText>
      </View>
      <View className="mb-5 gap-2">
        <WideButton
          testID="welcome-btn-start"
          className="mx-5 bg-slate-400"
          onPress={onStartFresh}
        >
          <Text className="mr-1 text-lg font-semibold text-slate-900">
            Start Using App
          </Text>
          <ArrowRightIcon className="size-5 text-slate-900" />
        </WideButton>
        <WideButton
          testID="welcome-btn-import"
          className="mx-5 border border-slate-700 bg-slate-800"
          onPress={onImportData}
        >
          <DownloadIcon className="mr-1 size-5 text-slate-300" />
          <Text className="mr-1 text-lg font-semibold text-slate-300">
            Import Data
          </Text>
        </WideButton>
        <AppText muted className="text-center text-sm">
          Have a backup file? Import your lists and reminders.
        </AppText>
      </View>
    </SafeAreaView>
  );
}
