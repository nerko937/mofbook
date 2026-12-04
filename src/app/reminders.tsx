import { View, TextInput, ActivityIndicator } from "react-native";
import { useState } from "react";
import { ChevronUpIcon } from "lucide-nativewind";
import AppPressable from "@/components/ui/AppPressable";
import { SURFACE_CLASSES } from "@/components/ui/Card";
import { cn } from "@/utils/cn";
import colors from "tailwindcss/colors";

const TIME_FORM_STYLES = {
  active: {
    input: "text-slate-100",
    submitBtn: "border-sky-400",
    submitIcon: "text-sky-400",
  },
  disabled: {
    input: "text-red-400",
    submitBtn: "border-slate-700",
    submitIcon: "text-slate-700",
  },
} as const;

export default function TextSubmitter() {
  const [time, setTime] = useState("");
  const [isTimeValid, setIsTimeValid] = useState(false);
  const dummySubmit = () => {};

  const handleChangeText = (input: string) => {
    let formatted = input;
    const isDeleting = input.length < time.length;
    if (input.length === 2 && !isDeleting) {
      formatted += ":";
    }
    if (input.length > 2 && input[2] !== ":") {
      formatted = `${input.slice(0, 2)}:${input.slice(2)}`;
    }
    setTime(formatted);
    validateTime(formatted);
  };

  const validateTime = (value: string): void => {
    const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value.trim());
    if (!match) {
      setIsTimeValid(false);
      return;
    }
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    setIsTimeValid(hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59);
  };

  const timeFormStyles = TIME_FORM_STYLES[isTimeValid ? "active" : "disabled"];

  return (
    <>
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color={colors.slate[600]} />
      </View>
      <View className="border-t border-slate-700 px-5 pt-2">
        <View className="flex-row items-stretch justify-between">
          <View className={cn(SURFACE_CLASSES, "flex-1 pl-3")}>
            <TextInput
              testID="text-submitter-input"
              className={cn("placeholder:text-slate-400", timeFormStyles.input)}
              value={time}
              onChangeText={handleChangeText}
              onSubmitEditing={dummySubmit}
              placeholder="12:00"
              keyboardType="number-pad"
              maxLength={5}
            />
          </View>
          <AppPressable
            testID="text-submitter-btn-submit"
            accessibilityRole="button"
            accessibilityLabel="Submit"
            accessibilityState={{ disabled: isTimeValid }}
            disabled={isTimeValid}
            className={cn(
              "ml-2 rounded-xl border bg-slate-800 p-2",
              timeFormStyles.submitBtn,
            )}
            onPress={dummySubmit}
          >
            <ChevronUpIcon className={timeFormStyles.submitIcon} />
          </AppPressable>
        </View>
      </View>
    </>
  );
}
