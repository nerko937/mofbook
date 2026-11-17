import { View, TextInput, Pressable } from "react-native";
import { useState } from "react";
import { ChevronUpIcon } from "lucide-nativewind";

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
    <View className="flex flex-row items-stretch justify-between">
      <TextInput
        testID="text-submitter-input"
        className="flex-1 rounded border border-slate-700 bg-slate-800 text-slate-100 placeholder:text-slate-400 pl-3"
        value={text}
        onChangeText={setText}
        onSubmitEditing={internalHandler}
        placeholder={placeholder}
      />
      <Pressable
        testID="text-submitter-btn-submit"
        accessibilityRole="button"
        accessibilityLabel="Submit"
        className="rounded border border-slate-700 bg-slate-800 p-2 ml-2 active:opacity-70 transition-opacity duration-500"
        onPress={internalHandler}
      >
        <ChevronUpIcon className="text-slate-100" />
      </Pressable>
    </View>
  );
}
