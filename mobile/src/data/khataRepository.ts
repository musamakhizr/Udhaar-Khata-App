import type { SQLiteDatabase } from 'expo-sqlite';

import { applyEntry, type Entry, type Person } from '../domain/khata';

export function listPeople(db: SQLiteDatabase): Promise<Person[]> {
  return db.getAllAsync<Person>('SELECT id, name, note, balance FROM people ORDER BY id DESC');
}

export async function addEntry(db: SQLiteDatabase, entry: Entry): Promise<void> {
  // The name column ignores capitals, so "sana" finds "Sana".
  const person = await db.getFirstAsync<Person>('SELECT id, name, note, balance FROM people WHERE name = ?', entry.name);
  const next = applyEntry(person, entry);
  if (!next) {
    if (person) await removePerson(db, person.id);
  } else if (person) {
    await db.runAsync('UPDATE people SET balance = ?, note = ? WHERE id = ?', next.balance, next.note, person.id);
  } else {
    await db.runAsync('INSERT INTO people (name, note, balance) VALUES (?, ?, ?)', entry.name, next.note, next.balance);
  }
}

export async function removePerson(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM people WHERE id = ?', id);
}

/** Puts a removed person back in the same place. If the name was added again meanwhile, the two amounts become one. */
export async function restorePerson(db: SQLiteDatabase, person: Person): Promise<void> {
  const sameName = await db.getFirstAsync('SELECT 1 FROM people WHERE name = ?', person.name);
  if (sameName) {
    const direction = person.balance > 0 ? 'gave' : 'took';
    await addEntry(db, { name: person.name, amount: Math.abs(person.balance), note: '', direction });
    return;
  }
  await db.runAsync(
    'INSERT INTO people (id, name, note, balance) VALUES (?, ?, ?, ?)',
    person.id,
    person.name,
    person.note,
    person.balance,
  );
}
