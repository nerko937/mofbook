import { type ElementType } from "react";
import { View } from "react-native";
import AppText from "@/components/ui/AppText";
import { cn } from "@/utils/cn";

type Tone = "sky" | "amber";

type HeaderPillProps = {
  icon: ElementType<{ className?: string; strokeWidth?: number }>;
  label: string;
  active: boolean;
  tone: Tone;
};

const PILL_STYLES = {
  sky: {
    active: { border: "border-sky-400", text: "text-sky-400" },
    disabled: { border: "border-slate-700", text: "text-slate-400" },
  },
  amber: {
    active: { border: "border-amber-500", text: "text-amber-500" },
    disabled: { border: "border-slate-700", text: "text-slate-400" },
  },
} as const;

export default function HeaderPill({
  icon: Icon,
  label,
  active,
  tone,
}: HeaderPillProps) {
  const styles = PILL_STYLES[tone][active ? "active" : "disabled"];
  return (
    <View
      className={cn(
        "flex-row items-center rounded-full border bg-slate-800 px-2 py-1",
        styles.border,
      )}
    >
      <Icon className={cn("mr-1 size-4", styles.text)} strokeWidth={2.5} />
      <AppText className={cn("font-semibold", styles.text)}>{label}</AppText>
    </View>
  );
}
