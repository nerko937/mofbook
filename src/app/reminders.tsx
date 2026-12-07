import { View, TextInput, FlatList } from "react-native";
import { useLayoutEffect, useState } from "react";
import { useNavigation } from "expo-router";
import { CalendarClockIcon, PlusIcon } from "lucide-nativewind";
import { REMINDERS_ICON } from "@/components/layout/NavMenu";
import SubmitButton from "@/components/ui/SubmitButton";
import HeaderPill from "@/components/ui/HeaderPill";
import LoadingView from "@/components/ui/LoadingView";
import BottomBar from "@/components/ui/BottomBar";
import ReminderRow from "@/components/reminders/ReminderRow";
import { SURFACE_CLASSES } from "@/components/ui/Card";
import { useReminders } from "@/hooks/reminders";
import { cn } from "@/utils/cn";
import StatusCard from "@/components/reminders/StatusCard";
import EmptyRow from "@/components/ui/EmptyRow";

const TIME_INPUT_STYLES = {
  active: { input: "text-slate-100" },
  disabled: { input: "text-red-400" },
} as const;

export default function Reminders() {
  const { fetchedReminders, addReminder, deleteReminder, isLoading } =
    useReminders();
  const navigation = useNavigation();
  const reminderCount = fetchedReminders.length;
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [isTimeValid, setIsTimeValid] = useState(false);
  const canSubmit = isTimeValid && title.trim() !== "";

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <HeaderPill
          icon={REMINDERS_ICON}
          label={`${reminderCount} daily`}
          active={reminderCount > 0}
          tone="amber"
        />
      ),
    });
  }, [navigation, reminderCount]);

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

  return (
    <>
      {isLoading ? (
        <LoadingView />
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
      <BottomBar>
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
          <SubmitButton
            testID="reminder-btn-submit"
            icon={PlusIcon}
            tone="amber"
            disabled={!canSubmit}
            onPress={handleSubmit}
          />
        </View>
      </BottomBar>
    </>
  );
}
