import { type ElementType } from "react";
import AppPressable from "@/components/ui/AppPressable";
import { cn } from "@/utils/cn";

type SubmitButtonProps = {
  icon: ElementType<{ className?: string }>;
  disabled: boolean;
  tone: "sky" | "amber";
  onPress: () => void;
  testID: string;
};

const SUBMIT_BUTTON_STYLES = {
  sky: {
    active: { button: "border-sky-400", icon: "text-sky-400" },
    disabled: { button: "border-slate-700", icon: "text-slate-700" },
  },
  amber: {
    active: { button: "border-amber-500", icon: "text-amber-500" },
    disabled: { button: "border-slate-700", icon: "text-slate-700" },
  },
} as const;

export default function SubmitButton({
  icon: Icon,
  disabled,
  tone,
  onPress,
  testID,
}: SubmitButtonProps) {
  const styles = SUBMIT_BUTTON_STYLES[tone][disabled ? "disabled" : "active"];
  return (
    <AppPressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel="Submit"
      accessibilityState={{ disabled }}
      disabled={disabled}
      className={cn("ml-2 rounded-xl border bg-slate-800 p-2", styles.button)}
      onPress={onPress}
    >
      <Icon className={styles.icon} />
    </AppPressable>
  );
}
