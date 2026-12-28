import { useRouter } from 'expo-router';
import ArrowDownWideNarrow from 'lucide-react-native/icons/arrow-down-wide-narrow';
import BookUser from 'lucide-react-native/icons/book-user';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import * as repository from '../data/khataRepository';
import { dayWords } from '../domain/history';
import { filterAccounts, sortAccounts, totals, type Account, type Filter, type Order } from '../domain/khata';
import { formatRupees } from '../domain/money';
import { IconButton } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { Chips, Segments } from '../kit/components/Choices';
import { useToast } from '../kit/components/Feedback';
import { SearchField } from '../kit/components/Field';
import { Avatar, ListRow } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { Sheet } from '../kit/components/Sheet';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { Plus, Search } from '../kit/icons';
import { useTheme } from '../kit/theme/ThemeProvider';
import { radius, space } from '../kit/theme/tokens';
import { balanceColor, signedRupees } from './balance';
import { EntryForm, type EntryDraft } from './EntryForm';
import { useKhata } from './useKhata';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'open', label: 'Open' },
  { value: 'they owe', label: 'They owe' },
  { value: 'you owe', label: 'I owe' },
  { value: 'settled', label: 'Settled' },
];
const ORDERS: { value: Order; label: string }[] = [
  { value: 'latest', label: 'Latest entry' },
  { value: 'largest', label: 'Largest amount' },
  { value: 'quiet', label: 'Longest quiet' },
  { value: 'name', label: 'Name' },
];
/** With fewer people a search field is only in the way. */
const SEARCH_FROM = 6;

const people = (count: number) => (count === 1 ? '1 person' : `${count} people`);

export function KhataScreen() {
  const router = useRouter();
  const toast = useToast();
  const { colors } = useTheme();
  const { accounts, today, change } = useKhata();
  const [filter, setFilter] = useState<Filter>('open');
  const [order, setOrder] = useState<Order>('latest');
  const [search, setSearch] = useState('');
  const [sheet, setSheet] = useState<'entry' | 'order' | null>(null);
  const { owedToYou, youOwe, debtors } = totals(accounts);
  const shown = sortAccounts(filterAccounts(accounts, filter, search), order);
  const long = accounts.length >= SEARCH_FROM;

  async function add(name: string, draft: EntryDraft) {
    setSheet(null);
    let added: repository.Added | null = null;
    const done = await change(async (db) => {
      added = await repository.addEntryFor(db, name, draft);
    });
    if (done && added) {
      const undo = added;
      toast({ text: `${formatRupees(draft.amount)} is written down for ${name}.`, action: { label: 'Undo', onPress: () => void change((db) => repository.undoAdded(db, undo)) } });
    }
  }

  const empty: Record<Filter, string> = {
    open: 'All clear. Nobody owes anything.',
    'they owe': 'Nobody owes you anything.',
    'you owe': 'You owe nobody anything.',
    settled: 'People you are settled with appear here, with their history.',
  };

  return (
    <>
      <Screen
        title="Udhaar khata"
        actions={long ? <IconButton icon={ArrowDownWideNarrow} label="Sort the list" on="hero" onPress={() => setSheet('order')} /> : null}
        hero={
          <View style={{ gap: space.xs }}>
            <Text color={colors.onHeroMute}>People owe you</Text>
            <Text testID="owed-to-you" variant="huge" color={colors.accent} adjustsFontSizeToFit numberOfLines={1}>{formatRupees(owedToYou)}</Text>
            {accounts.length ? (
              <View style={styles.facts}>
                <Fact text={`From ${people(debtors)}`} />
                <Fact testID="you-owe" text={youOwe ? `You owe ${formatRupees(youOwe)}` : 'You owe nothing'} />
              </View>
            ) : null}
          </View>
        }
        fab={accounts.length ? { label: 'New entry', icon: Plus, onPress: () => setSheet('entry') } : undefined}
        list={{
          data: shown,
          keyOf: ({ person }) => String(person.id),
          renderItem: ({ item }) => <AccountCard account={item} today={today} onPress={() => router.push(`/person/${item.person.id}`)} />,
          empty: accounts.length ? (
            <EmptyState icon={search ? Search : BookUser} title="Nothing here" text={search ? 'No person and no note fits these words.' : empty[filter]} />
          ) : (
            <EmptyState icon={BookUser} title="Your khata is empty" text="Write down what you gave or got. The person gets a page of their own." action={{ label: 'Write the first entry', onPress: () => setSheet('entry') }} />
          ),
        }}
      >
        {accounts.length ? <Segments label="Show" options={FILTERS} value={filter} onChange={setFilter} /> : null}
        {long || search ? <SearchField label="Search a name or note" value={search} onChange={setSearch} /> : null}
      </Screen>
      <EntryForm open={sheet === 'entry'} today={today} accounts={accounts} onClose={() => setSheet(null)} onSave={add} />
      <Sheet open={sheet === 'order'} title="Sort the list by" onClose={() => setSheet(null)}>
        <Chips
          label="Sort by"
          options={ORDERS}
          value={order}
          onChange={(next) => {
            setOrder(next);
            setSheet(null);
          }}
        />
      </Sheet>
    </>
  );
}

function Fact({ text, testID }: { text: string; testID?: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.fact, { backgroundColor: colors.heroSoft }]}>
      <Text testID={testID} variant="small" color={colors.onHero}>{text}</Text>
    </View>
  );
}

function AccountCard({ account: { person, entries, balance }, today, onPress }: { account: Account; today: string; onPress: () => void }) {
  const { colors } = useTheme();
  const last = entries[0];
  return (
    <Card accessibilityLabel={`Open the khata of ${person.name}`} testID="account" onPress={onPress} style={styles.card}>
      <ListRow
        leading={<Avatar name={person.name} />}
        title={person.name}
        detail={last ? `${dayWords(last.day, today)}${last.note ? `, ${last.note}` : ''}` : 'No entry yet'}
        value={signedRupees(balance)}
        valueColor={balanceColor(balance, colors)}
        below={<Text variant="tiny" mute>{balance > 0 ? 'owes you' : balance < 0 ? 'you owe' : 'settled'}</Text>}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s, marginTop: space.xs },
  fact: { borderRadius: radius.full, paddingHorizontal: space.m, paddingVertical: 6 },
  card: { paddingVertical: space.m },
});
