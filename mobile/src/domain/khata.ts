import { formatRupees } from './money';

export type Person = {
  id: number;
  name: string;
  note: string;
  /** Whole rupees. Above zero: this person owes you. Below zero: you owe them. Never zero. */
  balance: number;
};

export type Entry = { name: string; amount: number; note: string; direction: 'gave' | 'took' };

export type Totals = { owedToYou: number; youOwe: number };

export function totals(people: Pick<Person, 'balance'>[]): Totals {
  let owedToYou = 0;
  let youOwe = 0;
  for (const { balance } of people) {
    if (balance > 0) owedToYou += balance;
    else youOwe -= balance;
  }
  return { owedToYou, youOwe };
}

/**
 * What a person's row looks like after a new entry. `null` means the account is settled
 * and the person leaves the list. A note that was typed replaces the old one.
 */
export function applyEntry(current: Pick<Person, 'balance' | 'note'> | null, entry: Entry): Pick<Person, 'balance' | 'note'> | null {
  const change = entry.direction === 'gave' ? entry.amount : -entry.amount;
  const balance = (current?.balance ?? 0) + change;
  if (balance === 0) return null;
  const firstNote = entry.direction === 'gave' ? 'You gave' : 'You took';
  return { balance, note: entry.note || current?.note || firstNote };
}

/** A polite message for someone who owes you. */
export function reminderMessage(person: Pick<Person, 'name' | 'balance'>): string {
  return `Assalam o alaikum ${person.name}! A small reminder about ${formatRupees(person.balance)}. Please send it when it is easy for you. Thank you!`;
}
