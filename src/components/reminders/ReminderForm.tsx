import { View, TextInput } from "react-native";
import { useState } from "react";
import { PlusIcon } from "lucide-nativewind";
import SubmitButton from "@/components/ui/SubmitButton";
import { SURFACE_CLASSES } from "@/styles/surface";
import { useTimeInput } from "@/components/reminders/use-time-input";
import { cn } from "@/utils/cn";
import colors from "tailwindcss/colors";

const TIME_INPUT_STYLES = {
  active: { input: "text-slate-100" },
  disabled: { input: "text-red-400" },
} as const;

type ReminderFormProps = {
  onSubmit: (reminder: {
    title: string;
    hour: number;
    minute: number;
  }) => Promise<void>;
};

export default function ReminderForm({ onSubmit }: ReminderFormProps) {
  const [title, setTitle] = useState("");
  const { time, isTimeValid, onChangeText, reset } = useTimeInput();
  const canSubmit = isTimeValid && title.trim() !== "";

  const handleSubmit = async () => {
    if (!canSubmit) return;
    const [hour, minute] = time.split(":");
    await onSubmit({
      title: title.trim(),
      hour: Number(hour),
      minute: Number(minute),
    });
    setTitle("");
    reset();
  };

  const timeInputStyles =
    TIME_INPUT_STYLES[isTimeValid ? "active" : "disabled"];

  return (
    <View className="flex-row items-stretch justify-between">
      <TextInput
        testID="reminder-title-input"
        className={cn(
          SURFACE_CLASSES,
          "flex-1 pl-3 text-slate-100 placeholder:text-slate-400",
        )}
        cursorColor={colors.amber[500]}
        value={title}
        onChangeText={setTitle}
        placeholder="Reminder title..."
      />
      <TextInput
        testID="reminder-time-input"
        className={cn(
          SURFACE_CLASSES,
          "ml-2 w-16 px-2 placeholder:text-slate-400",
          timeInputStyles.input,
        )}
        cursorColor={colors.amber[500]}
        value={time}
        onChangeText={onChangeText}
        onSubmitEditing={handleSubmit}
        placeholder="12:00"
        keyboardType="number-pad"
        maxLength={5}
      />
      <SubmitButton
        testID="reminder-btn-submit"
        icon={PlusIcon}
        tone="amber"
        disabled={!canSubmit}
        onPress={handleSubmit}
      />
    </View>
  );
}
