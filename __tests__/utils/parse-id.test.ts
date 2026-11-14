import { parseId } from '@/utils/parse-id';

describe('parseId', () => {
  test.each([
    ['1', 1],
    ['42', 42],
  ])('parses %p to %p', (raw, expected) => {
    expect(parseId(raw)).toBe(expected);
  });

  test.each([
    [undefined],
    [''],
    ['abc'],
    ['1.5'],
    ['-1'],
    ['0'],
    ['1e3'],
    [' 1 '],
    ['99999999999999999999'],
  ])('rejects %p', (raw) => {
    expect(parseId(raw)).toBeNull();
  });
});
