import { forwardRef, useEffect } from "react";
import { FlatList, type FlatListProps } from "react-native";

let lastProps: any;

/**
 * Plain FlatList standing in for the reorderable list. Its props are exposed
 * through `getReorderableListProps` so tests can fire `onReorder` the way a
 * finished drag would.
 */
const ReorderableList = forwardRef<FlatList, any>((props, ref) => {
  // Effects only run for committed renders, so a render React throws away
  // (e.g. while the route suspends) can't end up here
  useEffect(() => {
    lastProps = props;
    return () => {
      if (lastProps === props) lastProps = undefined;
    };
  });
  return <FlatList {...(props as FlatListProps<unknown>)} ref={ref} />;
});
ReorderableList.displayName = "ReorderableListMock";

export default ReorderableList;
export const getReorderableListProps = () => lastProps;
export const useReorderableDrag = () => () => {};
export const useReorderableDragStart = () => {};
export const reorderItems = <T,>(data: T[], from: number, to: number) => {
  const result = [...data];
  result.splice(to, 0, ...result.splice(from, 1));
  return result;
};
