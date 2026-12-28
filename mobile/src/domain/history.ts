import { dayTitle, shiftDays, shiftMonth, type Day } from '../kit/logic/calendar';
import { balanceOf, type Account, type Entry } from './khata';

export type EntryWithBalance = Entry & { /** What the account stood at after this entry. */ after: number };
export type DayGroup = { day: Day; entries: EntryWithBalance[] };

/** The page of a paper khata: every day with its entries, and the balance after each one. The newest day first. */
export function groupByDay(entries: Entry[]): DayGroup[] {
  let after = balanceOf(entries);
  const groups: DayGroup[] = [];
  for (const entry of entries) {
    const row = { ...entry, after };
    const group = groups.at(-1);
    if (group?.day === entry.day) group.entries.push(row);
    else groups.push({ day: entry.day, entries: [row] });
    after -= balanceOf([entry]);
  }
  return groups;
}

const MS_PER_DAY = 86_400_000;

export function daysBetween(from: Day, to: Day): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / MS_PER_DAY);
}

/** The year is only said when it is another one. */
export function dayWords(day: Day, today: Day): string {
  if (day === today) return 'Today';
  if (day === shiftDays(today, -1)) return 'Yesterday';
  return day.slice(0, 4) === today.slice(0, 4) ? dayTitle(day).slice(0, -5) : dayTitle(day);
}

export type MonthSums = { month: Day; gave: number; got: number; /** What people owed you when the month ended. */ owedToYou: number };

/** The months up to the one of `day`, the oldest first. */
export function monthsUpTo(accounts: Account[], day: Day, count: number): MonthSums[] {
  return Array.from({ length: count }, (_, index) => {
    const month = shiftMonth(day, index - count + 1);
    const next = shiftMonth(month, 1);
    const sums: MonthSums = { month, gave: 0, got: 0, owedToYou: 0 };
    for (const { entries } of accounts) {
      const before = entries.filter((entry) => entry.day < next);
      sums.owedToYou += Math.max(0, balanceOf(before));
      for (const { direction, amount, day: on } of before) if (on >= month) sums[direction] += amount;
    }
    return sums;
  });
}

export type Waiting = { account: Account; /** Days since something came back, or since the debt began. */ days: number };

/** People who owe you and have paid nothing for a while. The longest wait first. */
export function waitingLong(accounts: Account[], today: Day, least = 30): Waiting[] {
  return accounts
    .filter(({ balance }) => balance > 0)
    .map((account) => ({ account, days: daysBetween(waitsSince(account.entries), today) }))
    .filter(({ days }) => days >= least)
    .sort((a, b) => b.days - a.days);
}

/** The last payment, or the entry with which the open debt began. */
function waitsSince(entries: Entry[]): Day {
  let since = entries[0]!.day;
  let after = balanceOf(entries);
  for (const entry of entries) {
    if (after <= 0) break;
    since = entry.day;
    if (entry.direction === 'got') break;
    after -= entry.amount;
  }
  return since;
}
