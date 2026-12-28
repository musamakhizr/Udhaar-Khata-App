import { balanceOf, entryProblem, filterAccounts, findByName, makeAccounts, settlingEntry, sortAccounts, suggestPeople, totals, type Entry, type Person } from '../khata';

const person = (id: number, name: string): Person => ({ id, name, phone: '' });
const entry = (id: number, personId: number, direction: Entry['direction'], amount: number, day = '2026-12-01', note = ''): Entry => ({ id, personId, direction, amount, note, day });

const accounts = makeAccounts(
  [person(1, 'Office tea'), person(2, 'Hamza'), person(3, 'Sana'), person(4, 'Bilal'), person(5, 'Ayesha')],
  [
    entry(1, 1, 'gave', 2350, '2026-11-02', '12 days of chai'),
    entry(2, 2, 'got', 800, '2026-12-20'),
    entry(3, 4, 'gave', 7000, '2026-12-10', 'Rent'),
    entry(4, 3, 'gave', 1200, '2026-12-05', 'Lunch'),
    entry(5, 4, 'got', 2500, '2026-12-10'),
    entry(6, 5, 'gave', 300, '2026-10-01'),
    entry(7, 5, 'got', 300, '2026-10-03'),
  ],
);
const names = (list: typeof accounts) => list.map((account) => account.person.name);

test('given goes up, got goes down', () => {
  expect(balanceOf([entry(1, 1, 'gave', 1200), entry(2, 1, 'got', 2000)])).toBe(-800);
  expect(balanceOf([])).toBe(0);
});

test('keeps what people owe you apart from what you owe', () => {
  expect(totals(accounts)).toEqual({ owedToYou: 8050, youOwe: 800, debtors: 3 });
  expect(totals([])).toEqual({ owedToYou: 0, youOwe: 0, debtors: 0 });
});

test('an account has its own entries, the newest first', () => {
  expect(accounts[3]!.entries.map(({ id }) => id)).toEqual([5, 3]);
});

test('an account at zero leaves the open list and waits under settled', () => {
  expect(names(filterAccounts(accounts, 'open', ''))).toEqual(['Office tea', 'Hamza', 'Sana', 'Bilal']);
  expect(names(filterAccounts(accounts, 'settled', ''))).toEqual(['Ayesha']);
  expect(names(filterAccounts(accounts, 'they owe', ''))).toEqual(['Office tea', 'Sana', 'Bilal']);
  expect(names(filterAccounts(accounts, 'you owe', ''))).toEqual(['Hamza']);
});

test('the search looks at names and notes and ignores capitals', () => {
  expect(names(filterAccounts(accounts, 'open', ' BIL '))).toEqual(['Bilal']);
  expect(names(filterAccounts(accounts, 'open', 'chai'))).toEqual(['Office tea']);
  expect(filterAccounts(accounts, 'open', 'nobody')).toEqual([]);
});

test('sorts by the latest entry, the size, the longest quiet and the name', () => {
  const open = filterAccounts(accounts, 'open', '');
  expect(names(sortAccounts(open, 'latest'))).toEqual(['Hamza', 'Bilal', 'Sana', 'Office tea']);
  expect(names(sortAccounts(open, 'largest'))).toEqual(['Bilal', 'Office tea', 'Sana', 'Hamza']);
  expect(names(sortAccounts(open, 'quiet'))).toEqual(['Office tea', 'Sana', 'Bilal', 'Hamza']);
  expect(names(sortAccounts(open, 'name'))).toEqual(['Bilal', 'Hamza', 'Office tea', 'Sana']);
});

test('the same name in other capitals is the same person', () => {
  expect(findByName(accounts, ' sana ')?.person.id).toBe(3);
  expect(findByName(accounts, 'San')).toBeUndefined();
  expect(names(suggestPeople(accounts, 'a', 2))).toEqual(['Hamza', 'Bilal']);
});

test('an entry needs a name and an amount', () => {
  expect(entryProblem(' ', 100)?.field).toBe('name');
  expect(entryProblem('Sana', 0)?.field).toBe('amount');
  expect(entryProblem('Sana', 2_000_000_000)?.text).toBe('This amount is too large.');
  expect(entryProblem('Sana', 1)).toBeNull();
});

test('“all paid” brings an account to zero from both sides', () => {
  expect(settlingEntry(accounts[3]!, '2026-12-28')).toMatchObject({ personId: 4, direction: 'got', amount: 4500 });
  expect(settlingEntry(accounts[1]!, '2026-12-28')).toMatchObject({ personId: 2, direction: 'gave', amount: 800 });
});
