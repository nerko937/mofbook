import AppText from "@/components/ui/AppText";
import Card from "@/components/ui/Card";
import { cn } from "@/utils/cn";
import {
  CircleCheckBigIcon,
  CircleCheckIcon,
  BellIcon,
  CircleMinusIcon,
  TriangleExclamationPointIcon,
  BellOffIcon,
  CircleExclamationPointIcon,
} from "lucide-nativewind";
import { View } from "react-native";
import AppPressable from "@/components/ui/AppPressable";
import type { Reminder } from "@/db/schema";
import {
  useNotificationStatus,
  type NagsStatus,
} from "@/hooks/notification-status";

const CARD_STYLES = {
  ok: {
    border: "border-emerald-400/50",
    iconWrapper: "bg-emerald-400/20 border-emerald-400/30",
    icon: "text-emerald-500",
  },
  warning: {
    border: "border-amber-500",
    iconWrapper: "bg-amber-500/20 border-amber-500",
    icon: "text-amber-500",
  },
  standBy: {
    border: "border-sky-400/50",
    iconWrapper: "bg-sky-400/10 border-sky-400/30",
    icon: "text-sky-400",
  },
} as const;

const MAIN_TEXT = {
  ok: {
    title: "All reminders active",
    subtitle: "Everything is set up and running normally.",
  },
  warning: {
    title: "Action needed",
    subtitle: "Some reminder settings need your attention.",
  },
  standBy: {
    title: "No reminders set",
    subtitle: "Add a daily reminder below to get started.",
  },
};

const MAIN_ICON = {
  ok: CircleCheckBigIcon,
  warning: TriangleExclamationPointIcon,
  standBy: BellIcon,
};

type StatusRowProps = {
  testID: string;
};

const OkNotifications = ({ testID }: StatusRowProps) => (
  <View testID={testID} className="mb-2 flex-row justify-between">
    <AppText className="font-light">App notifications</AppText>
    <View className="flex-row items-center gap-1">
      <CircleCheckIcon className={cn("size-5 text-emerald-500")} />
      <AppText className="text-sm text-emerald-500">Enabled</AppText>
    </View>
  </View>
);

type WarningNotificationsProps = StatusRowProps & { onEnable: () => void };

const WarningNotifications = ({
  testID,
  onEnable,
}: WarningNotificationsProps) => (
  <View testID={testID} className="mb-2 flex-row justify-between">
    <View>
      <AppText className="font-light">App notifications</AppText>
      <View className="flex-row items-center gap-1">
        <BellOffIcon className="size-4 text-red-400" />
        <AppText className="text-red-400">Turned off</AppText>
      </View>
    </View>
    <AppPressable
      testID="status-btn-notifications-enable"
      accessibilityRole="button"
      accessibilityLabel="Turn on notifications"
      className="my-1 flex-row items-center rounded-xl border border-sky-400 bg-sky-400/10 px-3"
      onPress={onEnable}
    >
      <AppText className="text-sky-400">Turn On</AppText>
    </AppPressable>
  </View>
);

const OkNagAlerts = ({ testID }: StatusRowProps) => (
  <View testID={testID} className="flex-row justify-between">
    <AppText className="font-light">Follow-up alerts</AppText>
    <View className="flex-row items-center gap-1">
      <CircleCheckIcon className={cn("size-5 text-emerald-500")} />
      <AppText className="text-sm text-emerald-500">Active</AppText>
    </View>
  </View>
);

type WarningNagAlertsProps = StatusRowProps & { onRestore: () => void };

const WarningNagAlerts = ({ testID, onRestore }: WarningNagAlertsProps) => (
  <View testID={testID} className="mb-2 flex-row justify-between">
    <View>
      <AppText className="font-light">Follow-up alerts</AppText>
      <View className="flex-row items-center gap-1">
        <CircleExclamationPointIcon className="size-4 text-amber-500" />
        <AppText className="text-amber-500">Needs restore</AppText>
      </View>
    </View>
    <AppPressable
      testID="status-btn-nags-restore"
      accessibilityRole="button"
      accessibilityLabel="Restore follow-up alerts"
      className="my-1 flex-row items-center rounded-xl border border-amber-500 bg-amber-500/10 px-3"
      onPress={onRestore}
    >
      <AppText className="text-amber-500">Restore</AppText>
    </AppPressable>
  </View>
);

const StandByNagAlerts = ({ testID }: StatusRowProps) => (
  <View testID={testID} className="flex-row justify-between">
    <AppText className="font-light">Follow-up alerts</AppText>
    <View className="flex-row items-center gap-1">
      <CircleMinusIcon className={cn("size-5 text-slate-400")} />
      <AppText muted className="text-sm">
        Standby
      </AppText>
    </View>
  </View>
);

type NagAlertsProps = { status: NagsStatus; onRestore: () => void };

function NagAlerts({ status, onRestore }: NagAlertsProps) {
  if (status === "standBy") {
    return <StandByNagAlerts testID="status-card-nags" />;
  }
  if (status === "needsRestore") {
    return <WarningNagAlerts testID="status-card-nags" onRestore={onRestore} />;
  }
  return <OkNagAlerts testID="status-card-nags" />;
}

type StatusCardProps = {
  reminders: Reminder[];
};

type Status = "ok" | "warning" | "standBy";

function getStatus(
  isStandBy: boolean,
  notificationsGranted: boolean,
  nagsNeedRestore: boolean,
): Status {
  if (isStandBy) return "standBy";
  if (!notificationsGranted || nagsNeedRestore) return "warning";
  return "ok";
}

export default function StatusCard({ reminders }: StatusCardProps) {
  const { notificationsGranted, nagsStatus, enableNotifications, restoreNags } =
    useNotificationStatus(reminders);
  const status = getStatus(
    nagsStatus === "standBy",
    notificationsGranted,
    nagsStatus === "needsRestore",
  );
  const cardStyles = CARD_STYLES[status];
  const mainText = MAIN_TEXT[status];
  const MainIcon = MAIN_ICON[status];

  return (
    <Card className={cn("my-1.5 p-3", cardStyles.border)}>
      <View className="flex-row gap-2">
        <View className={cn("rounded-xl border p-3", cardStyles.iconWrapper)}>
          <MainIcon className={cardStyles.icon} strokeWidth={3} />
        </View>
        <View testID="status-card-maintext">
          <AppText className="text-lg font-bold">{mainText.title}</AppText>
          <AppText muted>{mainText.subtitle}</AppText>
        </View>
      </View>
      <View className="my-2 border-b border-slate-700" />
      {notificationsGranted ? (
        <OkNotifications testID="status-card-notifications" />
      ) : (
        <WarningNotifications
          testID="status-card-notifications"
          onEnable={enableNotifications}
        />
      )}
      <NagAlerts status={nagsStatus} onRestore={restoreNags} />
    </Card>
  );
}
