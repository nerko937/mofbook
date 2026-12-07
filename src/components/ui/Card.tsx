import { View, type ViewProps } from "react-native";
import { SURFACE_CLASSES } from "@/styles/surface";
import { cn } from "@/utils/cn";

type CardProps = ViewProps & {
  className?: string;
};

export default function Card({ className, ...props }: CardProps) {
  return <View className={cn(SURFACE_CLASSES, className)} {...props} />;
}
