export const groupColors = [
  "#3B82F6",
  "#22C55E",
  "#EF4444",
  "#F59E0B",
  "#8B5CF6",
  "#F97316",
  "#14B8A6",
  "#334155",
  "#F1F5F9",
  "#FFFFFF",
] as const;

export type GroupColor = (typeof groupColors)[number];

export const MAX_GROUPS = groupColors.length;

/** Colour for a 1-based group position. Falls back to the first colour. */
export function getGroupColor(position: number): GroupColor {
  return groupColors[position - 1] ?? groupColors[0];
}
