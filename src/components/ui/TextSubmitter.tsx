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

const SUBMIT_BUTTON_STYLES = {
  active: { button: "border-sky-400", icon: "text-sky-400" },
  disabled: { button: "border-slate-700", icon: "text-slate-700" },
} as const;

export default function TextSubmitter({
  externalHandler,
  placeholder,
}: CommonSubmitterProps) {
  const [text, setText] = useState("");
  const isEmpty = text.trim() === "";
  const submitStyles = SUBMIT_BUTTON_STYLES[isEmpty ? "disabled" : "active"];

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
        accessibilityState={{ disabled: isEmpty }}
        disabled={isEmpty}
        className={cn(
          "ml-2 rounded-xl border bg-slate-800 p-2",
          submitStyles.button,
        )}
        onPress={internalHandler}
      >
        <ChevronUpIcon className={submitStyles.icon} />
      </AppPressable>
    </View>
  );
}
