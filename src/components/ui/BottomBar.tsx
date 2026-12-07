import { View, type ViewProps } from "react-native";
import { cn } from "@/utils/cn";

type BottomBarProps = ViewProps & {
  className?: string;
};

export default function BottomBar({ className, ...props }: BottomBarProps) {
  return (
    <View
      className={cn("border-t border-slate-700 px-5 pt-2", className)}
      {...props}
    />
  );
}
