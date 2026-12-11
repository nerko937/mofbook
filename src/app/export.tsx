import { View, Text } from "react-native";
import { useDbExport } from "@/hooks/db-export";
import Card from "@/components/ui/Card";
import { FileUpIcon } from "lucide-nativewind";
import { EXPORT_ICON } from "@/components/layout/NavMenu";
import AppText from "@/components/ui/AppText";
import WideButton from "@/components/ui/WideButton";

export default function Export() {
  const { exportBackup } = useDbExport();
  return (
    <Card className="m-5 p-5">
      <View className="flex-row gap-3">
        <View className="self-start rounded-xl bg-emerald-500/10 p-2.5">
          <EXPORT_ICON className="text-emerald-300" />
        </View>
        <View className="flex-1 pr-2">
          <AppText>Export Your Data</AppText>
          <AppText muted>
            Save or send a backup file of all your app data to keep safe or
            restore later.
          </AppText>
        </View>
      </View>
      <WideButton
        testID="export-btn-export"
        className="mt-4 bg-blue-200"
        onPress={exportBackup}
      >
        <FileUpIcon className="mr-1 size-5 text-slate-900" />
        <Text className="text-lg font-semibold text-slate-900">
          Export Data
        </Text>
      </WideButton>
    </Card>
  );
}
