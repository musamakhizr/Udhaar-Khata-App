import type { SQLiteDatabase } from 'expo-sqlite';
import type { ReactNode } from 'react';

import { clearTables } from '../data/database';
import { usePreferences } from '../data/preferences';
import { Welcome, type WelcomePage } from './Welcome';

type Props = {
  pages: WelcomePage[];
  /** "Start" empties these tables. Give none when they hold more than invented examples, for example after an update. */
  tables: string[];
  change: (work: (db: SQLiteDatabase) => Promise<void>) => Promise<boolean>;
  children: ReactNode;
};

/** Shows the welcome pages once. A new person starts with an empty app, or with examples to look around. */
export function WelcomeGate({ pages, tables, change, children }: Props) {
  const { welcomed, change: remember } = usePreferences();
  if (welcomed) return children;
  return (
    <Welcome
      pages={pages}
      onStart={async () => {
        if (await change((db) => db.withTransactionAsync(() => clearTables(db, tables)))) remember({ welcomed: true });
      }}
      onExamples={() => remember({ welcomed: true })}
    />
  );
}
