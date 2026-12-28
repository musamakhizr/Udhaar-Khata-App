import { PlusJakartaSans_600SemiBold, PlusJakartaSans_800ExtraBold, useFonts } from '@expo-google-fonts/plus-jakarta-sans';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, type ReactNode } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { FeedbackProvider } from './components/Feedback';
import { PreferencesProvider } from './data/preferences';
import type { Brand } from './theme/colors';
import { ThemeProvider } from './theme/ThemeProvider';
import { fonts } from './theme/tokens';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

/** Everything the parts of the kit need. It stands once around the whole app. */
export function KitProvider({ brand, children }: { brand: Brand; children: ReactNode }) {
  const [ready, error] = useFonts({ [fonts.medium]: PlusJakartaSans_600SemiBold, [fonts.heavy]: PlusJakartaSans_800ExtraBold });
  // Without the font the app still works in the font of the phone, so an error does not stop it.
  if (!ready && !error) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <PreferencesProvider>
          <ThemeProvider brand={brand}>
            <FeedbackProvider>
              <HideSplash />
              {children}
            </FeedbackProvider>
          </ThemeProvider>
        </PreferencesProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function HideSplash() {
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => undefined);
  }, []);
  return null;
}
