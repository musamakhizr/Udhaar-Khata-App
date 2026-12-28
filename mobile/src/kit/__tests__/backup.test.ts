import { readBackup, writeBackup } from '../logic/backup';

const columns = { loans: ['id', 'person'], repayments: ['id', 'loan_id'] };
const file = (change: object = {}) =>
  JSON.stringify({ app: 'Loan Diary', format: 1, schema: 2, savedAt: '2026-12-28', tables: { loans: [{ id: 1, person: 'Bilal' }], repayments: [] }, ...change });

test('what is written can be read again', () => {
  const text = writeBackup('Loan Diary', 2, '2026-12-28', { loans: [{ id: 1, person: 'Bilal' }], repayments: [] });
  expect(readBackup(text, 'Loan Diary', 2, columns).tables).toEqual({ loans: [{ id: 1, person: 'Bilal' }], repayments: [] });
});

test('a table that did not exist in an old version is empty', () => {
  expect(readBackup(file({ schema: 1, tables: { loans: [] } }), 'Loan Diary', 2, columns).tables.repayments).toEqual([]);
});

test.each([
  ['no JSON', 'hello', 'not a backup'],
  ['a list', '[]', 'not a backup'],
  ['another app', file({ app: 'House Budget' }), 'another app'],
  ['a newer version', file({ schema: 3 }), 'newer version'],
  ['an unknown column', file({ tables: { loans: [{ 'id") --': 1 }] } }), 'damaged'],
  ['a value that is no value', file({ tables: { loans: [{ id: { a: 1 } }] } }), 'damaged'],
  ['rows that are no list', file({ tables: { loans: 'x' } }), 'damaged'],
])('refuses %s', (_, text, message) => {
  expect(() => readBackup(text, 'Loan Diary', 2, columns)).toThrow(message);
});
