import { View, TextInput } from "react-native";
import { useState } from "react";
import { ChevronUpIcon } from "lucide-nativewind";
import SubmitButton from "@/components/ui/SubmitButton";
import { SURFACE_CLASSES } from "@/styles/surface";
import { cn } from "@/utils/cn";
import colors from "tailwindcss/colors";

type CommonSubmitterProps = {
  externalHandler: (text: string) => Promise<boolean>;
  placeholder: string;
};

export default function TextSubmitter({
  externalHandler,
  placeholder,
}: CommonSubmitterProps) {
  const [text, setText] = useState("");
  const isEmpty = text.trim() === "";

  const internalHandler = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const saved = await externalHandler(trimmed);
    if (!saved) return;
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
        cursorColor={colors.sky[400]}
        value={text}
        onChangeText={setText}
        onSubmitEditing={internalHandler}
        placeholder={placeholder}
      />
      <SubmitButton
        testID="text-submitter-btn-submit"
        icon={ChevronUpIcon}
        tone="sky"
        disabled={isEmpty}
        onPress={internalHandler}
      />
    </View>
  );
}
