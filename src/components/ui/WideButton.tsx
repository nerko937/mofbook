import { type ReactNode } from "react";
import AppPressable from "@/components/ui/AppPressable";
import { cn } from "@/utils/cn";

type WideButtonProps = {
  className?: string;
  onPress: () => void;
  children: ReactNode;
};

export default function WideButton({
  className,
  onPress,
  children,
}: WideButtonProps) {
  return (
    <AppPressable
      accessibilityRole="button"
      accessibilityLabel="Submit"
      className={cn(
        "flex-row items-center justify-center rounded-xl p-4",
        className,
      )}
      onPress={onPress}
    >
      {children}
    </AppPressable>
  );
}
