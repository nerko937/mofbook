import { Text, type TextProps } from "react-native";
import { cn } from "@/utils/cn";

type AppTextProps = TextProps & {
  className?: string;
};

export default function AppText({ className, ...props }: AppTextProps) {
  return <Text className={cn("text-slate-100", className)} {...props} />;
}
