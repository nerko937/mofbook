import { type ElementType } from "react";
import AppText from "@/components/ui/AppText";
import Card from "@/components/ui/Card";
import { View, Text } from "react-native";

type EmptyRowProps = {
  icon: ElementType<{ className?: string }>;
  title: string;
  description: string;
};

export default function EmptyRow({
  icon: Component,
  title,
  description,
}: EmptyRowProps) {
  return (
    <Card className="my-1.5 flex-col items-center gap-1 border-dashed border-slate-700 bg-slate-800 p-6 text-center">
      <View className="rounded-full border border-slate-600 p-2">
        <Component className="text-slate-400" />
      </View>
      <AppText className="text-lg font-bold">{title}</AppText>
      <Text className="text-slate-400">{description}</Text>
    </Card>
  );
}
