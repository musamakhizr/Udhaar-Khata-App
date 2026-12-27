import { parseAmount } from '../number';

test.each([
  ['45', 45],
  ['2.5', 2.5],
  ['12.', 12],
  ['1,500', 1500],
  [' 7 ', 7],
  ['', 0],
  ['abc', 0],
  ['12abc', 0],
  ['-5', 0],
  ['1e999', 0],
])('parseAmount(%j) is %d', (text, expected) => {
  expect(parseAmount(text)).toBe(expected);
});
