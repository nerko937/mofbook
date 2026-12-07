import { useState } from "react";
import type { TodoItem } from "@/db/schema";

export function useCheckedIds() {
  const [checkedIds, setCheckedIds] = useState<Set<number>>(() => new Set());

  const toggleRow = (id: number) => {
    setCheckedIds((prev) => {
      const result = new Set(prev);
      if (prev.has(id)) result.delete(id);
      else result.add(id);
      return result;
    });
  };

  // A header's group is the header itself plus every row below it up to the
  // next header (or the end of the list). The whole group follows the
  // header's new state.
  const toggleHeader = (items: TodoItem[], id: number) => {
    const headerIndex = items.findIndex((row) => row.id === id);
    if (headerIndex === -1) return;

    const groupIds: number[] = [];
    for (const row of items.slice(headerIndex)) {
      if (groupIds.length > 0 && row.kind === "header") break;
      groupIds.push(row.id);
    }

    setCheckedIds((prev) => {
      const result = new Set(prev);
      const shouldCheck = !prev.has(id);
      for (const groupId of groupIds) {
        if (shouldCheck) result.add(groupId);
        else result.delete(groupId);
      }
      return result;
    });
  };

  const clear = () => setCheckedIds(new Set());

  return { checkedIds, toggleRow, toggleHeader, clear };
}
