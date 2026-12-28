/** A backup is one readable JSON file with all rows the person has written. */
export type Row = Record<string, string | number | null>;
export type Backup = { app: string; format: 1; schema: number; savedAt: string; tables: Record<string, Row[]> };

/** A problem that is explained to the person as it is. */
export class BackupError extends Error {}

export function writeBackup(app: string, schema: number, savedAt: string, tables: Record<string, Row[]>): string {
  const backup: Backup = { app, format: 1, schema, savedAt, tables };
  return JSON.stringify(backup, null, 1);
}

/**
 * Checks a file before anything is deleted. The file may come from anywhere, so nothing in it is trusted:
 * only known tables with known columns and plain values go through.
 */
export function readBackup(text: string, app: string, schema: number, columns: Record<string, string[]>): Backup {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new BackupError('This file is not a backup.');
  }
  if (!isRecord(data) || data.format !== 1 || typeof data.schema !== 'number' || !isRecord(data.tables)) {
    throw new BackupError('This file is not a backup.');
  }
  if (data.app !== app) throw new BackupError('This backup belongs to another app.');
  if (data.schema > schema) throw new BackupError('This backup is from a newer version. Please update the app first.');
  const tables: Record<string, Row[]> = {};
  for (const [table, known] of Object.entries(columns)) {
    const rows = data.tables[table] ?? [];
    if (!Array.isArray(rows) || !rows.every((row) => isRow(row, known))) throw new BackupError('This backup is damaged.');
    tables[table] = rows as Row[];
  }
  return { app, format: 1, schema: data.schema, savedAt: String(data.savedAt ?? ''), tables };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isRow(row: unknown, columns: string[]): boolean {
  return (
    isRecord(row) &&
    Object.entries(row).every(
      ([column, value]) => columns.includes(column) && (value === null || typeof value === 'string' || (typeof value === 'number' && Number.isFinite(value))),
    )
  );
}
