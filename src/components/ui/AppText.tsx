import { Text, type TextProps } from "react-native";

type AppTextProps = TextProps & {
  className?: string;
};

export default function AppText({ className = "", ...props }: AppTextProps) {
  return <Text className={`text-slate-100 ${className}`} {...props} />;
}
