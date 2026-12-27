import type { SQLiteDatabase } from 'expo-sqlite';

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
];

export async function prepareDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  for (let version = row?.user_version ?? 0; version < MIGRATIONS.length; version++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRATIONS[version]!);
      await db.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
  }
}
