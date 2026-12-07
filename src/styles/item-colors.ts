/**
 * Written out as literals on purpose: Tailwind only generates classes it can
 * find as complete strings, so they must not be built with interpolation.
 */
const itemColorClasses = {
  red: { bg: "bg-red-400", text: "text-red-400" },
  emerald: { bg: "bg-emerald-400", text: "text-emerald-400" },
  blue: { bg: "bg-blue-400", text: "text-blue-400" },
  amber: { bg: "bg-amber-400", text: "text-amber-400" },
  lime: { bg: "bg-lime-400", text: "text-lime-400" },
  cyan: { bg: "bg-cyan-400", text: "text-cyan-400" },
  fuchsia: { bg: "bg-fuchsia-400", text: "text-fuchsia-400" },
  slate: { bg: "bg-slate-400", text: "text-slate-400" },
  violet: { bg: "bg-violet-400", text: "text-violet-400" },
  stone: { bg: "bg-stone-400", text: "text-stone-400" },
} as const;

export const ITEM_COLOR_COUNT = Object.keys(itemColorClasses).length;

const itemColorClassList = Object.values(itemColorClasses);

/** Random color index (0..ITEM_COLOR_COUNT-1) not in `takenIndexes`, or undefined if none is left. */
export function pickRandomColorIndex(
  takenIndexes: readonly number[],
): number | undefined {
  const free = itemColorClassList
    .map((_, index) => index)
    .filter((index) => !takenIndexes.includes(index));
  return free[Math.floor(Math.random() * free.length)];
}

/** Random color not in `taken`; once all are taken, any color may repeat. */
export function pickColorIndex(taken: readonly number[]): number {
  return pickRandomColorIndex(taken) ?? pickRandomColorIndex([]) ?? 0;
}

function getItemColorClasses(colorIndex: number) {
  return itemColorClassList[colorIndex] ?? itemColorClasses.red;
}

export function getItemBgClass(colorIndex: number): string {
  return getItemColorClasses(colorIndex).bg;
}

export function getItemTextClass(colorIndex: number): string {
  return getItemColorClasses(colorIndex).text;
}
