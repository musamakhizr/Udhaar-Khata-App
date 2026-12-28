/** A day without a time, like "2026-12-28". Such texts can be compared and sorted. */
export type Day = string;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const pad = (value: number) => String(value).padStart(2, '0');

function parts(day: Day): [number, number, number] {
  const [year, month, date] = day.split('-').map(Number);
  return [year!, month!, date!];
}

export function dayOf(date: Date): Day {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function shiftDays(day: Day, by: number): Day {
  const [year, month, date] = parts(day);
  return new Date(Date.UTC(year, month - 1, date + by)).toISOString().slice(0, 10);
}

/** The first day of another month. */
export function shiftMonth(day: Day, by: number): Day {
  const [year, month] = parts(day);
  return new Date(Date.UTC(year, month - 1 + by, 1)).toISOString().slice(0, 10);
}

export function monthTitle(day: Day): string {
  const [year, month] = parts(day);
  return `${MONTHS[month - 1]} ${year}`;
}

/** "28 Dec 2026" */
export function dayTitle(day: Day): string {
  const [year, month, date] = parts(day);
  return `${date} ${MONTHS[month - 1]!.slice(0, 3)} ${year}`;
}

export const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

/** The month of `day` in weeks from Monday to Sunday. null stands for a day of another month. */
export function monthWeeks(day: Day): (Day | null)[][] {
  const [year, month] = parts(day);
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const before = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const cells: (Day | null)[] = Array(before).fill(null);
  for (let date = 1; date <= length; date++) cells.push(`${year}-${pad(month)}-${pad(date)}`);
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}
