import { type ElementType } from "react";
import { Modal, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Link, usePathname } from "expo-router";
import {
  BellRingIcon,
  ChevronRightIcon,
  SquareCheckBigIcon,
  UploadIcon,
  XIcon,
} from "lucide-nativewind";
import AppPressable from "@/components/ui/AppPressable";
import AppText from "@/components/ui/AppText";
import { cn } from "@/utils/cn";

type RouteIcon = ElementType<{ className?: string; strokeWidth?: number }>;

export const TODOS_ICON: RouteIcon = SquareCheckBigIcon;
export const REMINDERS_ICON: RouteIcon = BellRingIcon;
export const EXPORT_ICON: RouteIcon = UploadIcon;

export const NAV_ROUTES: readonly {
  testID: string;
  text: string;
  pathname: "/" | "/reminders" | "/export";
  icon: RouteIcon;
  iconClass: string;
}[] = [
  {
    testID: "nav-card-todos",
    text: "Todos",
    pathname: "/",
    icon: TODOS_ICON,
    iconClass: "text-sky-400",
  },
  {
    testID: "nav-card-reminders",
    text: "Reminders",
    pathname: "/reminders",
    icon: REMINDERS_ICON,
    iconClass: "text-amber-500",
  },
  {
    testID: "nav-card-data-export",
    text: "Export",
    pathname: "/export",
    icon: EXPORT_ICON,
    iconClass: "text-emerald-300",
  },
];

const NAV_CARD_STYLES = {
  current: {
    card: "border-sky-300/50 bg-sky-300/20",
    iconView: "bg-slate-800/70",
    chevron: "text-slate-600",
  },
  available: {
    card: "border-slate-700 bg-slate-700/30",
    iconView: "bg-slate-700",
    chevron: "text-slate-300",
  },
} as const;

type NavRoute = (typeof NAV_ROUTES)[number];

interface NavCardProps extends NavRoute {
  onNavigate: () => void;
}

function NavCard({
  testID,
  text,
  pathname,
  icon: Icon,
  iconClass,
  onNavigate,
}: NavCardProps) {
  const actualPathname = usePathname();
  const isCurrent = pathname === actualPathname;
  const navCardStyles = NAV_CARD_STYLES[isCurrent ? "current" : "available"];

  return (
    <Link
      href={pathname}
      replace
      onPress={(e) => {
        if (isCurrent) {
          e.preventDefault();
        }
        onNavigate();
      }}
      asChild
    >
      <AppPressable
        testID={testID}
        accessibilityRole="link"
        accessibilityLabel={text}
        accessibilityState={{ disabled: isCurrent }}
        disabled={isCurrent}
        onPress={() => {}}
      >
        <View
          className={cn(
            "mb-3 flex-row items-center rounded-xl border bg-sky-300/20 p-3",
            navCardStyles.card,
          )}
        >
          <View className={cn("mr-3 rounded-xl p-2", navCardStyles.iconView)}>
            <Icon className={iconClass} />
          </View>
          <AppText className="text-xl font-bold">{text}</AppText>
          <ChevronRightIcon className={cn("ml-auto", navCardStyles.chevron)} />
        </View>
      </AppPressable>
    </Link>
  );
}

interface NavMenuProps {
  visible: boolean;
  onClose: () => void;
}

export default function NavMenu({ visible, onClose }: NavMenuProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View className="flex-1 flex-row bg-slate-950/80">
        <View
          testID="nav-view-menu"
          className="h-full w-3/4 border-r border-slate-600 bg-slate-800 px-4"
          style={{ paddingTop: insets.top }}
        >
          <View className="mb-3 flex-row justify-between border-b border-slate-600 py-3">
            <AppText className="text-4xl font-bold">Navigation</AppText>
            <AppPressable
              testID="nav-btn-close"
              accessibilityRole="button"
              accessibilityLabel="Close menu"
              onPress={onClose}
              className="rounded-xl border border-slate-600 bg-slate-700 p-2"
            >
              <XIcon className="text-slate-100" />
            </AppPressable>
          </View>
          {NAV_ROUTES.map((route) => (
            <NavCard key={route.pathname} {...route} onNavigate={onClose} />
          ))}
        </View>
      </View>
    </Modal>
  );
}
