import { PlusJakartaSans_600SemiBold, PlusJakartaSans_800ExtraBold, useFonts } from '@expo-google-fonts/plus-jakarta-sans';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DATABASE_NAME, prepareDatabase } from './src/data/database';
import { KhataScreen } from './src/features/KhataScreen';
import { colors, fonts } from './src/theme';

export default function App() {
  const [fontsReady, fontError] = useFonts({
    [fonts.medium]: PlusJakartaSans_600SemiBold,
    [fonts.heavy]: PlusJakartaSans_800ExtraBold,
  });

  // Without the font the app still works in the system font, so an error does not stop it.
  if (!fontsReady && !fontError) return <View style={{ flex: 1, backgroundColor: colors.background }} />;

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={prepareDatabase}>
        <KhataScreen />
      </SQLiteProvider>
    </SafeAreaProvider>
  );
}
