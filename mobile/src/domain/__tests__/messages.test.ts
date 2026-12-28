import { makeAccounts, type Entry } from '../khata';
import { reminderMessage, statementMessage, whatsappNumber } from '../messages';

const bilal = { id: 1, name: 'Bilal', phone: '' };
const entry = (id: number, direction: Entry['direction'], amount: number, day: string, note = ''): Entry => ({ id, personId: 1, direction, amount, note, day });

test('the reminder names the person, the amount and the shop', () => {
  const message = reminderMessage({ person: bilal, balance: 4500 }, ' Noor Store ');
  expect(message).toContain('Bilal');
  expect(message).toContain('Rs 4,500');
  expect(message.endsWith('\nNoor Store')).toBe(true);
  expect(reminderMessage({ person: bilal, balance: 4500 }, '').endsWith('Thank you!')).toBe(true);
});

test('the statement is written for the other person, the oldest entry first', () => {
  const [account] = makeAccounts([bilal], [entry(1, 'gave', 7000, '2026-12-08', 'Rent'), entry(2, 'got', 2500, '2026-12-22')]);
  expect(statementMessage(account!, '2026-12-28', '')).toBe(
    'Khata of Bilal, 28 Dec 2026\n\n8 Dec 2026: you took Rs 7,000 (Rent)\n22 Dec 2026: you paid Rs 2,500\n\nNow: Rs 4,500 to pay',
  );
});

test('a long statement starts with the balance before', () => {
  const entries = Array.from({ length: 17 }, (_, index) => entry(index + 1, 'gave', 100, `2026-12-${String(index + 1).padStart(2, '0')}`));
  const message = statementMessage(makeAccounts([bilal], entries)[0]!, '2026-12-28', '');
  expect(message).toContain('Before: Rs 200 to pay\n3 Dec 2026');
  expect(message).toContain('Now: Rs 1,700 to pay');
});

test('the statement also says when nothing is open, or when you owe', () => {
  const now = (...entries: Entry[]) => statementMessage(makeAccounts([bilal], entries)[0]!, '2026-12-28', '').split('\n').at(-1);
  expect(now(entry(1, 'gave', 5, '2026-12-01'), entry(2, 'got', 5, '2026-12-02'))).toBe('Now: nothing is open');
  expect(now(entry(1, 'got', 800, '2026-12-01'))).toBe('Now: Rs 800 for you');
});

test.each([
  ['0300 0000000', '923000000000'],
  ['0300-0000000', '923000000000'],
  ['300 0000000', '923000000000'],
  ['+92 300 0000000', '923000000000'],
  ['0092 300 0000000', '923000000000'],
  ['923000000000', '923000000000'],
  ['+44 20 0000 0000', '442000000000'],
  ['0300 000', ''],
  ['042 0000000', ''],
  ['my friend', ''],
  ['', ''],
])('whatsappNumber(%j) is %j', (text, expected) => {
  expect(whatsappNumber(text)).toBe(expected);
});
