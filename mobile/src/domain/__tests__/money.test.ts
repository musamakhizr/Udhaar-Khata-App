import { formatRupees } from '../money';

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
