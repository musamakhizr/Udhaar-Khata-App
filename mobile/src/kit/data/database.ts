import type { SQLiteDatabase } from 'expo-sqlite';

import { readBackup, writeBackup, type Row } from '../logic/backup';

/**
 * Brings the database to the newest version. Each entry moves it one version up.
 * Never edit an entry that has shipped: add a new one.
 */
export async function migrate(db: SQLiteDatabase, migrations: string[]): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON');
  for (let version = await schemaOf(db); version < migrations.length; version++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(migrations[version]!);
      await db.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
  }
}

async function schemaOf(db: SQLiteDatabase): Promise<number> {
  return (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))?.user_version ?? 0;
}

/** Table names come from the code of the app, never from a file. */
export async function saveBackup(db: SQLiteDatabase, app: string, tables: string[], savedAt: string): Promise<string> {
  const rows: Record<string, Row[]> = {};
  for (const table of tables) rows[table] = await db.getAllAsync<Row>(`SELECT * FROM "${table}"`);
  return writeBackup(app, await schemaOf(db), savedAt, rows);
}

/** Replaces everything with the rows of the backup, or changes nothing at all. `tables` has parents before children. */
export async function restoreBackup(db: SQLiteDatabase, app: string, tables: string[], text: string): Promise<void> {
  const columns: Record<string, string[]> = {};
  for (const table of tables) {
    columns[table] = (await db.getAllAsync<{ name: string }>(`PRAGMA table_info("${table}")`)).map((column) => column.name);
  }
  const backup = readBackup(text, app, await schemaOf(db), columns);
  await db.withTransactionAsync(async () => {
    await clearTables(db, tables);
    for (const table of tables) {
      for (const row of backup.tables[table]!) {
        const names = Object.keys(row); // checked by readBackup against the real columns
        await db.runAsync(
          `INSERT OR REPLACE INTO "${table}" (${names.map((name) => `"${name}"`).join(', ')}) VALUES (${names.map(() => '?').join(', ')})`,
          Object.values(row),
        );
      }
    }
  });
}

/** Children first, because of the references between the tables. */
export async function clearTables(db: SQLiteDatabase, tables: string[]): Promise<void> {
  for (const table of [...tables].reverse()) await db.execAsync(`DELETE FROM "${table}"`);
}
