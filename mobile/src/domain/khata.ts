import type { Day } from '../kit/logic/calendar';

export type Person = { id: number; name: string; /** Optional, as it was typed. */ phone: string };

export type Entry = {
  id: number;
  personId: number;
  /** gave: money or goods went to this person. got: something came back, or you took it. */
  direction: 'gave' | 'got';
  /** Whole rupees, always above zero. */
  amount: number;
  note: string;
  day: Day;
};

/** One person with everything between you two. */
export type Account = {
  person: Person;
  /** The newest first. */
  entries: Entry[];
  /** Above zero: this person owes you. Below zero: you owe them. Zero: settled. */
  balance: number;
};

export type Totals = { owedToYou: number; youOwe: number; /** How many people owe you. */ debtors: number };

const signed = ({ direction, amount }: Pick<Entry, 'direction' | 'amount'>) => (direction === 'gave' ? amount : -amount);

export function balanceOf(entries: Pick<Entry, 'direction' | 'amount'>[]): number {
  return entries.reduce((sum, entry) => sum + signed(entry), 0);
}

const newestFirst = (a: Entry, b: Entry) => b.day.localeCompare(a.day) || b.id - a.id;

export function makeAccounts(people: Person[], entries: Entry[]): Account[] {
  const byPerson = new Map<number, Entry[]>(people.map((person) => [person.id, []]));
  for (const entry of entries) byPerson.get(entry.personId)?.push(entry);
  return people.map((person) => {
    const own = byPerson.get(person.id)!.sort(newestFirst);
    return { person, entries: own, balance: balanceOf(own) };
  });
}

export function totals(accounts: Pick<Account, 'balance'>[]): Totals {
  const sums = { owedToYou: 0, youOwe: 0, debtors: 0 };
  for (const { balance } of accounts) {
    if (balance > 0) {
      sums.owedToYou += balance;
      sums.debtors += 1;
    } else if (balance < 0) {
      sums.youOwe -= balance;
    }
  }
  return sums;
}

export type Filter = 'open' | 'they owe' | 'you owe' | 'settled';
export type Order = 'latest' | 'largest' | 'quiet' | 'name';

/** Settled people have their own place, so the daily list stays short. A search looks at names and notes. */
export function filterAccounts(accounts: Account[], filter: Filter, search: string): Account[] {
  const words = search.trim().toLowerCase();
  return accounts.filter(({ person, entries, balance }) => {
    const fits = { open: balance !== 0, 'they owe': balance > 0, 'you owe': balance < 0, settled: balance === 0 }[filter];
    return fits && (!words || [person.name, ...entries.map(({ note }) => note)].some((text) => text.toLowerCase().includes(words)));
  });
}

export function sortAccounts(accounts: Account[], order: Order): Account[] {
  const last = ({ entries }: Account) => entries[0]?.day ?? '';
  const lastId = ({ entries, person }: Account) => entries[0]?.id ?? person.id;
  const compare: Record<Order, (a: Account, b: Account) => number> = {
    latest: (a, b) => last(b).localeCompare(last(a)) || lastId(b) - lastId(a),
    largest: (a, b) => Math.abs(b.balance) - Math.abs(a.balance),
    quiet: (a, b) => last(a).localeCompare(last(b)) || lastId(a) - lastId(b),
    name: (a, b) => a.person.name.localeCompare(b.person.name),
  };
  return [...accounts].sort(compare[order]);
}

/** The same name in other capitals is the same person. */
export function findByName(accounts: Account[], name: string): Account | undefined {
  const wanted = name.trim().toLowerCase();
  return accounts.find(({ person }) => person.name.toLowerCase() === wanted);
}

/** People to choose from while a name is typed. Without a name: the ones with the latest entries. */
export function suggestPeople(accounts: Account[], text: string, most = 4): Account[] {
  const words = text.trim().toLowerCase();
  return sortAccounts(accounts, 'latest').filter(({ person }) => person.name.toLowerCase().includes(words)).slice(0, most);
}

export type EntryProblem = { field: 'name' | 'amount'; text: string };

/** Far above every khata, and safe to add up. */
const MOST = 1_000_000_000;

export function entryProblem(name: string, amount: number): EntryProblem | null {
  if (!name.trim()) return { field: 'name', text: 'Please write a name.' };
  if (!(amount > 0)) return { field: 'amount', text: 'Please write an amount.' };
  if (amount > MOST) return { field: 'amount', text: 'This amount is too large.' };
  return null;
}

/** The entry that brings an account to zero. */
export function settlingEntry(account: Account, day: Day): Omit<Entry, 'id'> {
  const { person, balance } = account;
  return { personId: person.id, direction: balance > 0 ? 'got' : 'gave', amount: Math.abs(balance), note: 'All paid', day };
}
