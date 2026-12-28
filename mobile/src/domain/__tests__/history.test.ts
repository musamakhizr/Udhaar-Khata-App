import { dayWords, groupByDay, monthsUpTo, waitingLong } from '../history';
import { makeAccounts, type Entry } from '../khata';

const entry = (id: number, direction: Entry['direction'], amount: number, day: string, personId = 1): Entry => ({ id, personId, direction, amount, note: '', day });
const accountsOf = (...entries: Entry[]) => makeAccounts([{ id: 1, name: 'Bilal', phone: '' }, { id: 2, name: 'Sana', phone: '' }], entries);

test('groups entries by day and shows the balance after each one', () => {
  const [bilal] = accountsOf(entry(1, 'gave', 7000, '2026-12-08'), entry(2, 'got', 2500, '2026-12-22'), entry(3, 'gave', 100, '2026-12-22'));
  const groups = groupByDay(bilal!.entries);
  expect(groups.map(({ day }) => day)).toEqual(['2026-12-22', '2026-12-08']);
  expect(groups[0]!.entries.map(({ after }) => after)).toEqual([4600, 4500]);
  expect(groups[1]!.entries.map(({ after }) => after)).toEqual([7000]);
  expect(groupByDay([])).toEqual([]);
});

test('an entry that is dated back takes its place in the right order', () => {
  const [bilal] = accountsOf(entry(1, 'gave', 500, '2026-12-20'), entry(2, 'gave', 200, '2026-12-01'));
  expect(groupByDay(bilal!.entries).map(({ entries }) => entries[0]!.after)).toEqual([700, 200]);
});

test('says today and yesterday in words', () => {
  expect(dayWords('2027-01-01', '2027-01-01')).toBe('Today');
  expect(dayWords('2026-12-31', '2027-01-01')).toBe('Yesterday');
  expect(dayWords('2026-12-30', '2027-01-01')).toBe('30 Dec 2026');
  expect(dayWords('2026-12-08', '2026-12-31')).toBe('8 Dec');
});

test('adds up each month, and what was owed at its end', () => {
  const accounts = accountsOf(entry(1, 'gave', 1000, '2026-11-05'), entry(2, 'got', 400, '2026-12-31'), entry(3, 'got', 300, '2026-12-02', 2));
  expect(monthsUpTo(accounts, '2027-01-15', 3)).toEqual([
    { month: '2026-11-01', gave: 1000, got: 0, owedToYou: 1000 },
    { month: '2026-12-01', gave: 0, got: 700, owedToYou: 600 },
    { month: '2027-01-01', gave: 0, got: 0, owedToYou: 600 },
  ]);
});

test('waits since the last payment, or since the open debt began', () => {
  const days = (...entries: Entry[]) => waitingLong(accountsOf(...entries), '2026-12-31', 0).map((item) => item.days);
  expect(days(entry(1, 'gave', 500, '2026-12-01'), entry(2, 'gave', 500, '2026-12-20'))).toEqual([30]);
  expect(days(entry(1, 'gave', 500, '2026-11-01'), entry(2, 'got', 200, '2026-12-21'))).toEqual([10]);
  expect(days(entry(1, 'gave', 500, '2026-11-01'), entry(2, 'got', 500, '2026-11-02'), entry(3, 'gave', 50, '2026-12-29'))).toEqual([2]);
  expect(days(entry(1, 'got', 500, '2026-11-01'))).toEqual([]);
  expect(waitingLong(accountsOf(entry(1, 'gave', 500, '2026-12-02')), '2026-12-31')).toEqual([]);
});
