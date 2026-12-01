import { View, type ViewProps } from "react-native";
import { cn } from "@/utils/cn";

/** Shared look of bordered surfaces; reuse it on Pressables via `cn`. */
export const SURFACE_CLASSES =
  "rounded-xl border border-slate-700 bg-slate-800";

type CardProps = ViewProps & {
  className?: string;
};

export default function Card({ className, ...props }: CardProps) {
  return <View className={cn(SURFACE_CLASSES, className)} {...props} />;
}
