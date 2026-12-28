import { dayOf, dayTitle, monthTitle, monthWeeks, shiftDays, shiftMonth } from '../logic/calendar';

test('names days and months', () => {
  expect(dayOf(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  expect(dayTitle('2026-01-05')).toBe('5 Jan 2026');
  expect(monthTitle('2026-12-31')).toBe('December 2026');
});

test('goes over the end of months and years', () => {
  expect(shiftDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(shiftDays('2028-03-01', -1)).toBe('2028-02-29');
  expect(shiftMonth('2026-01-31', 1)).toBe('2026-02-01');
  expect(shiftMonth('2026-01-31', -1)).toBe('2025-12-01');
});

test('puts a month into weeks that start on Monday', () => {
  const december = monthWeeks('2026-12-28'); // 1 December 2026 is a Tuesday
  expect(december[0]).toEqual([null, '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
  expect(december.flat().filter(Boolean)).toHaveLength(31);
  expect(december.every((week) => week.length === 7)).toBe(true);
  expect(monthWeeks('2027-02-01')).toHaveLength(4); // 28 days from Monday to Sunday
});
