import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import BookUser from 'lucide-react-native/icons/book-user';
import MessageCircle from 'lucide-react-native/icons/message-circle';

import { brand } from '../brand';
import { DATABASE_NAME, prepareDatabase, TABLES } from '../data/database';
import { ShieldCheck } from '../kit/icons';
import { KitProvider } from '../kit/KitProvider';
import { WelcomeGate } from '../kit/screens/WelcomeGate';
import { DataProvider, useData } from '../store';

const PAGES = [
  { icon: BookUser, title: 'A page for each person', text: 'Write down what you gave and what you got. The balance is always right.' },
  { icon: MessageCircle, title: 'Ask without awkward words', text: 'Send a polite reminder or the whole khata by WhatsApp.' },
  { icon: ShieldCheck, title: 'Private, also without internet', text: 'No account and no server. The khata stays on your phone.' },
];

export default function RootLayout() {
  return (
    <KitProvider brand={brand}>
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={prepareDatabase}>
        <DataProvider>
          <Pages />
        </DataProvider>
      </SQLiteProvider>
    </KitProvider>
  );
}

function Pages() {
  const { data, change } = useData();
  // "Start" may only remove invented examples, never the khata of someone who comes from version 1.
  return (
    <WelcomeGate pages={PAGES} tables={data.onlyExamples ? TABLES : []} change={change}>
      <Stack screenOptions={{ headerShown: false }} />
    </WelcomeGate>
  );
}
