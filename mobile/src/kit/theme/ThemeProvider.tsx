import { setBackgroundColorAsync } from 'expo-system-ui';
import { createContext, use, useEffect, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { usePreferences } from '../data/preferences';
import { chartColors, makeColors, type Brand, type Colors, type Scheme } from './colors';

type Theme = { brand: Brand; scheme: Scheme; colors: Colors; chart: string[] };

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ brand, children }: { brand: Brand; children: ReactNode }) {
  const system = useColorScheme();
  const { appearance } = usePreferences();
  const scheme: Scheme = appearance === 'system' ? (system === 'dark' ? 'dark' : 'light') : appearance;
  const theme = useMemo(
    () => ({ brand, scheme, colors: makeColors(brand, scheme), chart: chartColors(brand, scheme) }),
    [brand, scheme],
  );

  // The window behind the app, seen while the keyboard opens or a screen turns.
  useEffect(() => {
    setBackgroundColorAsync(theme.colors.background).catch(() => undefined);
  }, [theme]);

  return <ThemeContext value={theme}>{children}</ThemeContext>;
}

export function useTheme(): Theme {
  const theme = use(ThemeContext);
  if (!theme) throw new Error('useTheme needs a KitProvider above it');
  return theme;
}
