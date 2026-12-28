import { useLocalSearchParams, useRouter } from 'expo-router';
import ArrowDownLeft from 'lucide-react-native/icons/arrow-down-left';
import ArrowUpRight from 'lucide-react-native/icons/arrow-up-right';
import BookUser from 'lucide-react-native/icons/book-user';
import FileText from 'lucide-react-native/icons/file-text';
import MessageCircle from 'lucide-react-native/icons/message-circle';
import Pencil from 'lucide-react-native/icons/pencil';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import * as repository from '../data/khataRepository';
import { dayWords, groupByDay, type EntryWithBalance } from '../domain/history';
import { settlingEntry, type Entry } from '../domain/khata';
import { reminderMessage, statementMessage } from '../domain/messages';
import { formatRupees } from '../domain/money';
import { Button, ButtonRow, IconButton } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { useConfirm, useToast } from '../kit/components/Feedback';
import { Appear, IconTile, ListRow } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { Check, Trash } from '../kit/icons';
import { useTheme } from '../kit/theme/ThemeProvider';
import { space } from '../kit/theme/tokens';
import { balanceWords, signedRupees } from './balance';
import { useDirectionLook } from './DirectionChoice';
import { EntryForm, type EntryDraft } from './EntryForm';
import { PersonForm } from './PersonForm';
import { useKhata } from './useKhata';
import { useSendMessage } from './useSendMessage';

type SheetKind = { kind: 'new'; direction: Entry['direction'] } | { kind: 'entry'; entry: Entry } | { kind: 'person' };

export function PersonScreen() {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const send = useSendMessage();
  const { colors } = useTheme();
  const { accounts, shop, today, change } = useKhata();
  const { id } = useLocalSearchParams<{ id: string }>();
  // The kind stays while the sheet slides away, so its title does not change on the way.
  const [sheet, setSheet] = useState<SheetKind>({ kind: 'person' });
  const [open, setOpen] = useState(false);
  const settling = useRef(false);
  const close = () => setOpen(false);
  const show = (next: SheetKind) => {
    setSheet(next);
    setOpen(true);
  };
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const account = accounts.find(({ person }) => String(person.id) === id);
  if (!account) {
    return (
      <Screen title="Khata" onBack={back}>
        <EmptyState icon={BookUser} title="This khata is gone" text="It was deleted, or the link is old." action={{ label: 'All people', onPress: back }} />
      </Screen>
    );
  }
  const { person, entries, balance } = account;

  async function add(entry: Omit<Entry, 'id'>, text: string) {
    let added = 0;
    const done = await change(async (db) => {
      added = await repository.addEntry(db, entry);
    });
    if (done) toast({ text, action: { label: 'Undo', onPress: () => void change((db) => repository.removeEntry(db, added)) } });
  }

  async function settle() {
    if (settling.current) return; // a second fast tap would turn the account around
    settling.current = true;
    await add(settlingEntry(account!, today), `You and ${person.name} are settled.`);
    settling.current = false;
  }

  async function save(_: string, draft: EntryDraft) {
    close();
    if (sheet.kind === 'entry') {
      const changed = { ...sheet.entry, ...draft };
      if (await change((db) => repository.updateEntry(db, changed))) toast({ text: 'The entry is corrected.' });
    } else {
      await add({ ...draft, personId: person.id }, `${formatRupees(draft.amount)} is written down.`);
    }
  }

  async function removeEntry(entry: Entry) {
    close();
    if (!(await change((db) => repository.removeEntry(db, entry.id)))) return;
    toast({ text: 'The entry is deleted.', action: { label: 'Undo', onPress: () => void change((db) => repository.restoreEntry(db, entry)) } });
  }

  async function removePerson() {
    if (!(await confirm({ title: `Delete the khata of ${person.name}?`, text: 'All entries are deleted too. This cannot be undone.', confirm: 'Delete', danger: true }))) return;
    back();
    if (await change((db) => repository.removePerson(db, person.id))) toast({ text: `The khata of ${person.name} is deleted.` });
  }

  return (
    <>
      <Screen
        title={person.name}
        onBack={back}
        actions={
          <>
            <IconButton icon={Pencil} label="Change the person" on="hero" onPress={() => show({ kind: 'person' })} />
            <IconButton icon={Trash} label="Delete this khata" on="hero" onPress={removePerson} />
          </>
        }
        hero={
          <View>
            <Text color={colors.onHeroMute}>{balanceWords(person.name, balance)}</Text>
            <Text testID="balance" variant="huge" color={balance > 0 ? colors.accent : colors.onHero} adjustsFontSizeToFit numberOfLines={1}>{formatRupees(Math.abs(balance))}</Text>
          </View>
        }
      >
        <ButtonRow>
          <Button kind="quiet" icon={ArrowUpRight} label="I gave" onPress={() => show({ kind: 'new', direction: 'gave' })} style={{ flex: 1 }} />
          <Button icon={ArrowDownLeft} label="I got" onPress={() => show({ kind: 'new', direction: 'got' })} style={{ flex: 1 }} />
        </ButtonRow>

        {entries.length ? (
          <View style={styles.actions}>
            {balance > 0 ? <Action icon={MessageCircle} title="Remind" text="Polite message" label="Send a reminder" onPress={() => send(reminderMessage(account, shop), person.phone)} /> : null}
            <Action icon={FileText} title="Statement" text="By WhatsApp" label="Send the statement" onPress={() => send(statementMessage(account, today, shop), person.phone)} />
            {balance ? <Action icon={Check} title="All paid" text={balance > 0 ? 'Got everything' : 'Paid everything'} label="Mark all as paid" onPress={settle} /> : null}
          </View>
        ) : (
          <EmptyState icon={BookUser} title="No entries yet" text={`Write down the first thing between you and ${person.name}.`} />
        )}

        {groupByDay(entries).map(({ day, entries: rows }) => (
          <Appear key={day}>
            <View style={{ gap: space.s }}>
              <Text testID="day" variant="small" mute accessibilityRole="header" style={{ marginLeft: space.xs }}>{dayWords(day, today)}</Text>
              <Card style={{ gap: space.s, paddingVertical: space.s }}>
                {rows.map((entry) => <EntryRow key={entry.id} entry={entry} onPress={() => show({ kind: 'entry', entry })} />)}
              </Card>
            </View>
          </Appear>
        ))}
      </Screen>

      <EntryForm
        open={open && sheet.kind !== 'person'}
        today={today}
        accounts={accounts}
        account={account}
        entry={sheet.kind === 'entry' ? sheet.entry : null}
        direction={sheet.kind === 'new' ? sheet.direction : undefined}
        onClose={close}
        onSave={save}
        onDelete={removeEntry}
      />
      <PersonForm
        open={open && sheet.kind === 'person'}
        person={person}
        accounts={accounts}
        onClose={close}
        onSave={async (next) => {
          close();
          if (await change((db) => repository.updatePerson(db, next))) toast({ text: `${next.name} is saved.` });
        }}
      />
    </>
  );
}

function Action({ icon, title, text, label, onPress }: { icon: typeof Check; title: string; text: string; label: string; onPress: () => void }) {
  return (
    <Card accessibilityLabel={label} onPress={onPress} style={styles.action}>
      <IconTile icon={icon} size={38} />
      <Text variant="strong" numberOfLines={1} style={{ fontSize: 14 }}>{title}</Text>
      <Text variant="tiny" mute style={{ textAlign: 'center' }}>{text}</Text>
    </Card>
  );
}

function EntryRow({ entry, onPress }: { entry: EntryWithBalance; onPress: () => void }) {
  const { colors } = useTheme();
  const look = useDirectionLook(entry.direction);
  const words = entry.direction === 'gave' ? 'You gave' : 'You got';
  return (
    <ListRow
      testID="entry"
      leading={<IconTile {...look} size={38} />}
      title={formatRupees(entry.amount)}
      detail={`${words}${entry.note ? `, ${entry.note}` : ''}`}
      trailing={
        <View style={{ alignItems: 'flex-end' }}>
          <Text variant="tiny" mute>Balance</Text>
          <Text variant="small" color={entry.after < 0 ? colors.bad : colors.ink}>{signedRupees(entry.after)}</Text>
        </View>
      }
      accessibilityLabel={`Correct: ${words} ${formatRupees(entry.amount)}${entry.note ? `, ${entry.note}` : ''}`}
      onPress={onPress}
    />
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: space.s },
  action: { flex: 1, alignItems: 'center', gap: space.xs, paddingHorizontal: space.xs, paddingVertical: space.m },
});
