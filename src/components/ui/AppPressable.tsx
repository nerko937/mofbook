import { Pressable, type PressableProps } from "react-native";
import { cn } from "@/utils/cn";

type AppPressableProps = PressableProps & {
  className?: string;
};

/** Pressable with the app-wide press feedback (dims while pressed). */
export default function AppPressable({
  className,
  ...props
}: AppPressableProps) {
  return (
    <Pressable
      className={cn(
        "transition-opacity duration-150 active:opacity-70",
        className,
      )}
      {...props}
    />
  );
}
