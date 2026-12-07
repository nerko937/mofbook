import { ActivityIndicator, View } from "react-native";
import colors from "tailwindcss/colors";

export default function LoadingView() {
  return (
    <View className="flex-1 items-center justify-center">
      <ActivityIndicator size="large" color={colors.slate[600]} />
    </View>
  );
}
