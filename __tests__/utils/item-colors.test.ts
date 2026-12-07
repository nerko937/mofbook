import { ITEM_COLOR_COUNT, pickRandomColorIndex } from "@/styles/item-colors";

const allIndexes = Array.from({ length: ITEM_COLOR_COUNT }, (_, i) => i);

describe("pickRandomColorIndex", () => {
  test("never picks a taken index", () => {
    const taken = allIndexes.slice(0, -1);
    expect(pickRandomColorIndex(taken)).toBe(ITEM_COLOR_COUNT - 1);
  });

  test("returns undefined when every index is taken", () => {
    expect(pickRandomColorIndex(allIndexes)).toBeUndefined();
  });

  test.each([
    [0, 1],
    [0.999, ITEM_COLOR_COUNT - 1],
  ])("maps Math.random() = %p to the free index %p", (random, expected) => {
    jest.spyOn(Math, "random").mockReturnValue(random);
    expect(pickRandomColorIndex([0])).toBe(expected);
  });
});
