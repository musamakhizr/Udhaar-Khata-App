import { formatRupees, shortAmount } from '../money';

test.each([
  [0, 'Rs 0'],
  [800, 'Rs 800'],
  [17550, 'Rs 17,550'],
  [1234567.5, 'Rs 1,234,568'],
  [-800, '-Rs 800'],
  [-0.2, 'Rs 0'],
])('formatRupees(%d) is %s', (amount, expected) => {
  expect(formatRupees(amount)).toBe(expected);
});

test.each([
  [0, '0'],
  [800, '800'],
  [8050, '8.1k'],
  [9000, '9k'],
  [46_700, '47k'],
  [999_700, '1m'],
  [2_500_000, '2.5m'],
])('shortAmount(%d) is %s', (amount, expected) => {
  expect(shortAmount(amount)).toBe(expected);
});
