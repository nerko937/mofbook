/**
 * Written out as literals on purpose: Tailwind only generates classes it can
 * find as complete strings, so they must not be built with interpolation.
 */
const groupClasses = {
  red: { bg: "bg-red-400", borderLeft: "border-l-red-400" },
  emerald: { bg: "bg-emerald-400", borderLeft: "border-l-emerald-400" },
  blue: { bg: "bg-blue-400", borderLeft: "border-l-blue-400" },
  amber: { bg: "bg-amber-400", borderLeft: "border-l-amber-400" },
  lime: { bg: "bg-lime-400", borderLeft: "border-l-lime-400" },
  cyan: { bg: "bg-cyan-400", borderLeft: "border-l-cyan-400" },
  fuchsia: { bg: "bg-fuchsia-400", borderLeft: "border-l-fuchsia-400" },
  slate: { bg: "bg-slate-400", borderLeft: "border-l-slate-400" },
  violet: { bg: "bg-violet-400", borderLeft: "border-l-violet-400" },
  stone: { bg: "bg-stone-400", borderLeft: "border-l-stone-400" },
} as const;

export const MAX_GROUPS = Object.keys(groupClasses).length;

const groupClassList = Object.values(groupClasses);

function getGroupClasses(position: number) {
  return groupClassList[position - 1] ?? groupClasses.red;
}

export function getGroupBgClass(position: number): string {
  return getGroupClasses(position).bg;
}

export function getGroupBorderLeftClass(position: number): string {
  return getGroupClasses(position).borderLeft;
}
