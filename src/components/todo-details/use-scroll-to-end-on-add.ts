import { useEffect, useRef, type RefObject } from "react";
import { Keyboard, type FlatList } from "react-native";
import type { TodoItem } from "@/db/schema";

/**
 * Keeps the list scrolled to the end when the keyboard opens or a row is
 * added. Pass the returned handler to the list's `onContentSizeChange`.
 */
export function useScrollToEndOnAdd(
  listRef: RefObject<FlatList<TodoItem> | null>,
  count: number,
) {
  const scrollToEndOnNextResize = useRef(false);
  const prevCount = useRef(count);

  useEffect(() => {
    if (count > prevCount.current) {
      scrollToEndOnNextResize.current = true;
    }
    prevCount.current = count;
  }, [count]);

  useEffect(() => {
    const subscription = Keyboard.addListener("keyboardDidShow", () =>
      listRef.current?.scrollToEnd({ animated: true }),
    );
    return () => subscription.remove();
  }, [listRef]);

  return () => {
    if (!scrollToEndOnNextResize.current) return;
    scrollToEndOnNextResize.current = false;
    listRef.current?.scrollToEnd({ animated: true });
  };
}
