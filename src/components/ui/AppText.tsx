import { Text, type TextProps } from "react-native";
import { cn } from "@/utils/cn";

type AppTextProps = TextProps & {
  className?: string;
  muted?: boolean;
};

export default function AppText({ className, muted, ...props }: AppTextProps) {
  return (
    <Text
      className={cn(muted ? "text-slate-400" : "text-slate-100", className)}
      {...props}
    />
  );
}
