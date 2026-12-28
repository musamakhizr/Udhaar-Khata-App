import { areaPath, donutParts, linePath, niceTop } from '../logic/charts';

test.each([[0, 1], [7, 8], [10, 10], [11, 15], [147_000, 150_000], [0.3, 0.3]])('a scale for %d ends at %d', (value, top) => {
  expect(niceTop(value)).toBeCloseTo(top);
});

test('the parts of a ring fill it once', () => {
  expect(donutParts([1, 1, 2])).toEqual([{ from: 0, part: 0.25 }, { from: 0.25, part: 0.25 }, { from: 0.5, part: 0.5 }]);
  expect(donutParts([0, 0])).toEqual([{ from: 0, part: 0 }, { from: 0, part: 0 }]);
});

test('a line goes from left to right and stays inside', () => {
  expect(linePath([0, 10], 10, 100, 50)).toBe('M0 47L100 3');
  expect(areaPath([0, 10], 10, 100, 50)).toBe('M0 47L100 3L100 50L0 50Z');
});
