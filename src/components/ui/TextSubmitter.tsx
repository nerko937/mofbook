import { View, TextInput } from "react-native";
import { useState } from "react";
import { ChevronUpIcon } from "lucide-nativewind";
import AppPressable from "@/components/ui/AppPressable";
import { SURFACE_CLASSES } from "@/components/ui/Card";
import { cn } from "@/utils/cn";

type CommonSubmitterProps = {
  externalHandler: (text: string) => Promise<void>;
  placeholder: string;
};

export default function TextSubmitter({
  externalHandler,
  placeholder,
}: CommonSubmitterProps) {
  const [text, setText] = useState("");

  const internalHandler = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    await externalHandler(trimmed);
    setText("");
  };

  return (
    <View className="flex-row items-stretch justify-between">
      <TextInput
        testID="text-submitter-input"
        className={cn(
          SURFACE_CLASSES,
          "flex-1 pl-3 text-slate-100 placeholder:text-slate-400",
        )}
        value={text}
        onChangeText={setText}
        onSubmitEditing={internalHandler}
        placeholder={placeholder}
      />
      <AppPressable
        testID="text-submitter-btn-submit"
        accessibilityRole="button"
        accessibilityLabel="Submit"
        className="ml-2 rounded-xl border border-sky-400 bg-slate-800 p-2"
        onPress={internalHandler}
      >
        <ChevronUpIcon className="text-sky-400" />
      </AppPressable>
    </View>
  );
}
