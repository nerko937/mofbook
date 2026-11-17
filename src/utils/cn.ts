import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Joins class names and resolves Tailwind conflicts, so the last conflicting
 * class wins (e.g. `cn("text-slate-100", "text-white")` -> "text-white").
 * NativeWind alone would pick the winner by stylesheet order instead.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
