import { useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { ErrorState } from '../components/States';
import { useToast } from '../components/Feedback';

type Store<Data> = {
  data: Data;
  /**
   * Changes the database, then shows what it holds now. Jobs run one after another, so fast taps
   * cannot overtake each other. Gives false when it could not be saved: the person has already been told.
   */
  change: (work: (db: SQLiteDatabase) => Promise<void>) => Promise<boolean>;
};

/** The database is the only source of truth. Every screen sees the same loaded copy of it. */
export function createStore<Data>(load: (db: SQLiteDatabase) => Promise<Data>) {
  const Context = createContext<Store<Data> | null>(null);

  function DataProvider({ children }: { children: ReactNode }) {
    const db = useSQLiteContext();
    const toast = useToast();
    const [data, setData] = useState<Data | null>(null);
    const [failed, setFailed] = useState(false);
    const tail = useRef<Promise<unknown>>(Promise.resolve());

    const reload = useCallback(() => {
      setFailed(false);
      tail.current = tail.current.then(async () => setData(await load(db))).catch((error: unknown) => {
        console.error(error);
        setFailed(true);
      });
    }, [db]);

    useEffect(reload, [reload]);

    const change = useCallback(
      (work: (database: SQLiteDatabase) => Promise<void>) => {
        const job = tail.current.then(async () => {
          try {
            await work(db);
            setData(await load(db));
            return true;
          } catch (error) {
            console.error(error);
            toast({ tone: 'bad', text: 'This could not be saved. Please try again.' });
            return false;
          }
        });
        tail.current = job;
        return job;
      },
      [db, toast],
    );

    const value = useMemo(() => (data === null ? null : { data, change }), [data, change]);
    if (failed) return <ErrorState text="Your data could not be opened." onRetry={reload} />;
    return value ? <Context value={value}>{children}</Context> : null;
  }

  function useData(): Store<Data> {
    const value = use(Context);
    if (!value) throw new Error('useData needs its DataProvider above it');
    return value;
  }

  return { DataProvider, useData };
}
