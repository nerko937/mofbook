import {
  View,
  TextInput,
  ActivityIndicator,
  FlatList,
  Text,
} from "react-native";
import { useLayoutEffect, useState } from "react";
import { useNavigation } from "expo-router";
import { BellRingIcon, CalendarClockIcon, PlusIcon } from "lucide-nativewind";
import AppPressable from "@/components/ui/AppPressable";
import ReminderRow from "@/components/reminders/ReminderRow";
import { SURFACE_CLASSES } from "@/components/ui/Card";
import { useReminders } from "@/hooks/reminders";
import { cn } from "@/utils/cn";
import colors from "tailwindcss/colors";
import StatusCard from "@/components/reminders/StatusCard";
import EmptyRow from "@/components/ui/EmptyRow";

const TIME_INPUT_STYLES = {
  active: { input: "text-slate-100" },
  disabled: { input: "text-red-400" },
} as const;
const PILL_STYLES = {
  active: { border: "border-amber-500", text: "text-amber-500" },
  disabled: { border: "border-slate-700", text: "text-slate-400" },
} as const;
const SUBMIT_BUTTON_STYLES = {
  active: {
    button: "border-amber-500",
    icon: "text-amber-500",
  },
  disabled: {
    button: "border-slate-700",
    icon: "text-slate-700",
  },
} as const;

export default function Reminders() {
  const { fetchedReminders, addReminder, deleteReminder, isLoading } =
    useReminders();
  const navigation = useNavigation();
  const reminderCount = fetchedReminders.length;
  const pillStyles = PILL_STYLES[reminderCount > 0 ? "active" : "disabled"];
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [isTimeValid, setIsTimeValid] = useState(false);
  const canSubmit = isTimeValid && title.trim() !== "";

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View
          className={cn(
            "flex-row items-center rounded-full border bg-slate-800 px-2 py-1",
            pillStyles.border,
          )}
        >
          <BellRingIcon
            className={cn("mr-1 size-4", pillStyles.text)}
            strokeWidth={2.5}
          />
          <Text className={cn("font-semibold", pillStyles.text)}>
            {reminderCount} daily
          </Text>
        </View>
      ),
    });
  }, [navigation, reminderCount, pillStyles]);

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

  const handleSubmit = async () => {
    if (!canSubmit) return;
    const [hour, minute] = time.split(":");
    await addReminder({
      title: title.trim(),
      hour: Number(hour),
      minute: Number(minute),
    });
    setTitle("");
    setTime("");
    setIsTimeValid(false);
  };

  const timeInputStyles =
    TIME_INPUT_STYLES[isTimeValid ? "active" : "disabled"];
  const submitButtonStyles =
    SUBMIT_BUTTON_STYLES[canSubmit ? "active" : "disabled"];

  return (
    <>
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.slate[600]} />
        </View>
      ) : (
        <FlatList
          data={fetchedReminders}
          contentContainerClassName="px-5 pt-1"
          keyExtractor={(reminder) => reminder.id.toString()}
          renderItem={({ item: reminder }) => (
            <ReminderRow reminder={reminder} onDelete={deleteReminder} />
          )}
          ListHeaderComponent={
            <StatusCard isStandBy={fetchedReminders.length === 0} />
          }
          ListEmptyComponent={
            <EmptyRow
              icon={CalendarClockIcon}
              title="Your schedule is clear"
              description="Enter a title and time below to create your first daily reminder."
            />
          }
          initialNumToRender={15}
        />
      )}
      <View className="border-t border-slate-700 px-5 pt-2">
        <View className="flex-row items-stretch justify-between">
          <TextInput
            testID="reminder-title-input"
            className={cn(
              SURFACE_CLASSES,
              "flex-1 pl-3 text-slate-100 placeholder:text-slate-400",
            )}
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
            value={time}
            onChangeText={handleChangeText}
            onSubmitEditing={handleSubmit}
            placeholder="12:00"
            keyboardType="number-pad"
            maxLength={5}
          />
          <AppPressable
            testID="reminder-btn-submit"
            accessibilityRole="button"
            accessibilityLabel="Submit"
            accessibilityState={{ disabled: !canSubmit }}
            disabled={!canSubmit}
            className={cn(
              "ml-2 rounded-xl border bg-slate-800 p-2",
              submitButtonStyles.button,
            )}
            onPress={handleSubmit}
          >
            <PlusIcon className={submitButtonStyles.icon} />
          </AppPressable>
        </View>
      </View>
    </>
  );
}
