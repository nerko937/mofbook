import { type ReactNode } from "react";
import AppPressable from "@/components/ui/AppPressable";
import { cn } from "@/utils/cn";

type WideButtonProps = {
  testID?: string;
  className?: string;
  onPress: () => void;
  children: ReactNode;
};

export default function WideButton({
  testID,
  className,
  onPress,
  children,
}: WideButtonProps) {
  return (
    <AppPressable
      testID={testID}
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
