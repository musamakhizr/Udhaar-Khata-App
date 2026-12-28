import type { SQLiteDatabase } from 'expo-sqlite';

import type { Entry, Person } from '../domain/khata';

export type Khata = { people: Person[]; entries: Entry[]; shop: string; onlyExamples: boolean };

export async function loadKhata(db: SQLiteDatabase): Promise<Khata> {
  const settings = await db.getFirstAsync<{ shop: string; examples: number }>('SELECT shop, examples FROM settings');
  return {
    people: await db.getAllAsync<Person>('SELECT id, name, phone FROM people ORDER BY id'),
    entries: await db.getAllAsync<Entry>('SELECT id, person_id AS personId, direction, amount, note, day FROM entries ORDER BY id'),
    shop: settings?.shop ?? '',
    onlyExamples: settings?.examples === 1,
  };
}

type NewEntry = Omit<Entry, 'id'>;

export async function addEntry(db: SQLiteDatabase, entry: NewEntry): Promise<number> {
  const result = await db.runAsync(
    'INSERT INTO entries (person_id, direction, amount, note, day) VALUES (?, ?, ?, ?, ?)',
    entry.personId,
    entry.direction,
    entry.amount,
    entry.note,
    entry.day,
  );
  return result.lastInsertRowId;
}

export type Added = { entryId: number; /** Set when the person came with this entry. */ newPersonId: number | null };

/** Finds the person by name, or adds them. The name column ignores capitals, so "sana" finds "Sana". */
export async function addEntryFor(db: SQLiteDatabase, name: string, entry: Omit<NewEntry, 'personId'>): Promise<Added> {
  let added: Added = { entryId: 0, newPersonId: null };
  await db.withTransactionAsync(async () => {
    const { changes } = await db.runAsync('INSERT INTO people (name) VALUES (?) ON CONFLICT (name) DO NOTHING', name);
    const person = await db.getFirstAsync<{ id: number }>('SELECT id FROM people WHERE name = ?', name);
    const personId = person!.id;
    added = { entryId: await addEntry(db, { ...entry, personId }), newPersonId: changes ? personId : null };
  });
  return added;
}

/** Takes back an entry that was just made. A person who came with it leaves too. */
export async function undoAdded(db: SQLiteDatabase, { entryId, newPersonId }: Added): Promise<void> {
  await removeEntry(db, entryId);
  if (newPersonId) await db.runAsync('DELETE FROM people WHERE id = ? AND NOT EXISTS (SELECT 1 FROM entries WHERE person_id = people.id)', newPersonId);
}

export async function updateEntry(db: SQLiteDatabase, { id, direction, amount, note, day }: Entry): Promise<void> {
  await db.runAsync('UPDATE entries SET direction = ?, amount = ?, note = ?, day = ? WHERE id = ?', direction, amount, note, day, id);
}

export async function removeEntry(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM entries WHERE id = ?', id);
}

/** Puts a removed entry back in its old place. */
export async function restoreEntry(db: SQLiteDatabase, entry: Entry): Promise<void> {
  await db.runAsync(
    'INSERT INTO entries (id, person_id, direction, amount, note, day) VALUES (?, ?, ?, ?, ?, ?)',
    entry.id,
    entry.personId,
    entry.direction,
    entry.amount,
    entry.note,
    entry.day,
  );
}

export async function updatePerson(db: SQLiteDatabase, { id, name, phone }: Person): Promise<void> {
  await db.runAsync('UPDATE people SET name = ?, phone = ? WHERE id = ?', name, phone, id);
}

/** The entries go with the person. */
export async function removePerson(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM people WHERE id = ?', id);
}

export async function saveShop(db: SQLiteDatabase, shop: string): Promise<void> {
  await db.runAsync('INSERT INTO settings (id, shop) VALUES (1, ?) ON CONFLICT (id) DO UPDATE SET shop = excluded.shop', shop);
}
