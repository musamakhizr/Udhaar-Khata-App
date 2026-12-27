import { applyEntry, reminderMessage, totals, type Entry } from '../khata';

const entry = (change: Partial<Entry>): Entry => ({ name: 'Sana', amount: 300, note: '', direction: 'gave', ...change });

test('keeps what people owe you apart from what you owe', () => {
  const people = [{ balance: 4500 }, { balance: 1200 }, { balance: -800 }, { balance: 2350 }];
  expect(totals(people)).toEqual({ owedToYou: 8050, youOwe: 800 });
  expect(totals([])).toEqual({ owedToYou: 0, youOwe: 0 });
});

test('a new person starts with the amount and a note', () => {
  expect(applyEntry(null, entry({}))).toEqual({ balance: 300, note: 'You gave' });
  expect(applyEntry(null, entry({ direction: 'took', note: 'Taxi' }))).toEqual({ balance: -300, note: 'Taxi' });
});

test('an entry for a known person changes the amount and keeps the note', () => {
  const sana = { balance: 1200, note: 'Lunch' };
  expect(applyEntry(sana, entry({}))).toEqual({ balance: 1500, note: 'Lunch' });
  expect(applyEntry(sana, entry({ note: 'Lunch and tea' }))).toEqual({ balance: 1500, note: 'Lunch and tea' });
});

test('taking more than was given turns the debt around', () => {
  expect(applyEntry({ balance: 1200, note: 'Lunch' }, entry({ amount: 2000, direction: 'took' }))?.balance).toBe(-800);
});

test('a settled account leaves the list', () => {
  expect(applyEntry({ balance: 300, note: 'Lunch' }, entry({ direction: 'took' }))).toBeNull();
});

test('the reminder names the person and the amount', () => {
  const message = reminderMessage({ name: 'Bilal', balance: 4500 });
  expect(message).toContain('Bilal');
  expect(message).toContain('Rs 4,500');
});
