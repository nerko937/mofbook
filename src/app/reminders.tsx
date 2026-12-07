import { FlatList } from "react-native";
import { useLayoutEffect } from "react";
import { useNavigation } from "expo-router";
import { CalendarClockIcon } from "lucide-nativewind";
import { REMINDERS_ICON } from "@/components/layout/NavMenu";
import HeaderPill from "@/components/ui/HeaderPill";
import LoadingView from "@/components/ui/LoadingView";
import BottomBar from "@/components/ui/BottomBar";
import ReminderRow from "@/components/reminders/ReminderRow";
import { useReminders } from "@/hooks/reminders";
import ReminderForm from "@/components/reminders/ReminderForm";
import StatusCard from "@/components/reminders/StatusCard";
import EmptyRow from "@/components/ui/EmptyRow";

export default function Reminders() {
  const { fetchedReminders, addReminder, deleteReminder, isLoading } =
    useReminders();
  const navigation = useNavigation();
  const reminderCount = fetchedReminders.length;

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
        <ReminderForm onSubmit={addReminder} />
      </BottomBar>
    </>
  );
}
