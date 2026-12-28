import Storage from 'expo-sqlite/kv-store';
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Appearance = 'system' | 'light' | 'dark';

type Saved = { appearance: Appearance; welcomed: boolean };
type Preferences = Saved & { change: (part: Partial<Saved>) => void };

const KEY = 'kit.preferences';
const START: Saved = { appearance: 'system', welcomed: false };

const PreferencesContext = createContext<Preferences | null>(null);

/** Small choices about the app itself. They are not part of a backup. */
export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved | null>(null);

  useEffect(() => {
    Storage.getItemAsync(KEY)
      .then((text) => setSaved(parse(text)))
      .catch(() => setSaved(START));
  }, []);

  const change = useCallback((part: Partial<Saved>) => {
    setSaved((before) => {
      const next = { ...(before ?? START), ...part };
      // If this cannot be stored, the choice still holds until the app is closed.
      Storage.setItemAsync(KEY, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  }, []);

  const value = useMemo(() => (saved ? { ...saved, change } : null), [saved, change]);
  return value ? <PreferencesContext value={value}>{children}</PreferencesContext> : null;
}

export function usePreferences(): Preferences {
  const value = use(PreferencesContext);
  if (!value) throw new Error('usePreferences needs a KitProvider above it');
  return value;
}

function parse(text: string | null): Saved {
  try {
    const value = JSON.parse(text ?? '{}') as Partial<Saved>;
    return {
      appearance: value.appearance === 'light' || value.appearance === 'dark' ? value.appearance : 'system',
      welcomed: value.welcomed === true,
    };
  } catch {
    return START;
  }
}
