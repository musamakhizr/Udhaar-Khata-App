import type { SQLiteDatabase } from 'expo-sqlite';

import { migrate } from '../kit/data/database';
import { EXAMPLES } from './examples';

export const DATABASE_NAME = 'udhaar-khata.db';

/**
 * Each entry moves the database one version up. Never edit an entry that has shipped: add a new one.
 */
const MIGRATIONS = [
  `CREATE TABLE people (
     -- AUTOINCREMENT: the id of a removed row is never given away, so Undo can use it again.
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     -- The same name in other capitals is the same person.
     name TEXT NOT NULL COLLATE NOCASE UNIQUE,
     note TEXT NOT NULL,
     -- Whole rupees. Above zero: this person owes you. Below zero: you owe them.
     balance INTEGER NOT NULL CHECK (balance <> 0)
   );

   -- Examples, so the first screen is not empty. The newest person has the highest id.
   INSERT INTO people (name, note, balance) VALUES
     ('Office tea', '12 days of chai', 2350),
     ('Hamza', 'You took a loan', -800),
     ('Sana', 'Lunch', 1200),
     ('Bilal', 'Rent, December', 4500);`,

  // Version 2 keeps every entry. The balance of each old account becomes its first entry.
  `ALTER TABLE people RENAME TO old_people;
   CREATE TABLE people (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     name TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK (trim(name) <> ''),
     phone TEXT NOT NULL DEFAULT ''
   );
   CREATE TABLE entries (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     person_id INTEGER NOT NULL REFERENCES people (id) ON DELETE CASCADE,
     direction TEXT NOT NULL CHECK (direction IN ('gave', 'got')),
     amount INTEGER NOT NULL CHECK (amount > 0),
     note TEXT NOT NULL,
     day TEXT NOT NULL
   );
   CREATE INDEX entries_of_person ON entries (person_id);
   INSERT INTO people (id, name) SELECT id, name FROM old_people ORDER BY id;
   INSERT INTO entries (person_id, direction, amount, note, day)
     SELECT id, CASE WHEN balance > 0 THEN 'gave' ELSE 'got' END, abs(balance), note, date('now', 'localtime') FROM old_people ORDER BY id;
   DROP TABLE old_people;

   -- One row at most. No row means: nothing was set yet.
   CREATE TABLE settings (
     id INTEGER PRIMARY KEY CHECK (id = 1),
     shop TEXT NOT NULL DEFAULT '',
     -- 1 while the app holds nothing but the invented examples.
     examples INTEGER NOT NULL DEFAULT 0 CHECK (examples IN (0, 1))
   );`,
];

/** What the person has written, parents before children. For backup, restore and delete. */
export const TABLES = ['people', 'entries', 'settings'];

export async function prepareDatabase(db: SQLiteDatabase): Promise<void> {
  const version = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  await migrate(db, MIGRATIONS);
  // Only a new installation gets examples. Whoever used version 1 keeps exactly what they had.
  if (!version?.user_version) await db.withTransactionAsync(() => db.execAsync(EXAMPLES));
}
