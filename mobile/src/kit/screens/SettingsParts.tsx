import Constants from 'expo-constants';
import type { SQLiteDatabase } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Segments } from '../components/Choices';
import { useConfirm, useToast } from '../components/Feedback';
import { Collapsible } from '../components/States';
import { Text } from '../components/Text';
import { clearTables, restoreBackup, saveBackup } from '../data/database';
import { pickText, shareText } from '../data/files';
import { usePreferences, type Appearance } from '../data/preferences';
import { BackupError } from '../logic/backup';
import { dayOf } from '../logic/calendar';
import { useTheme } from '../theme/ThemeProvider';
import { space } from '../theme/tokens';

const APPEARANCES: { value: Appearance; label: string }[] = [
  { value: 'system', label: 'Phone' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export function AppearanceCard() {
  const { appearance, change } = usePreferences();
  return (
    <Card title="Appearance">
      <Segments label="Appearance" options={APPEARANCES} value={appearance} onChange={(next) => change({ appearance: next })} />
      <Text variant="small" mute>“Phone” follows the setting of your phone.</Text>
    </Card>
  );
}

type DataCardProps = {
  /** All tables with things the person has written, parents before children. */
  tables: string[];
  change: (work: (db: SQLiteDatabase) => Promise<void>) => Promise<boolean>;
  /** Puts back what an empty app needs, after everything was deleted. */
  onCleared?: (db: SQLiteDatabase) => Promise<void>;
};

/** Backup, restore and delete. The data belongs to the person, so all three are easy to find. */
export function DataCard({ tables, change, onCleared }: DataCardProps) {
  const { brand } = useTheme();
  const toast = useToast();
  const confirm = useConfirm();
  const [busy, setBusy] = useState<'save' | 'restore' | null>(null);

  async function save() {
    setBusy('save');
    try {
      let text = '';
      const read = await change(async (db) => {
        text = await saveBackup(db, brand.name, tables, new Date().toISOString());
      });
      if (read) await shareText(`${brand.name.toLowerCase().replace(/\W+/g, '-')}-${dayOf(new Date())}.json`, text, 'application/json');
    } catch (error) {
      console.error(error);
      toast({ tone: 'bad', text: 'The backup could not be saved.' });
    } finally {
      setBusy(null);
    }
  }

  async function restore() {
    setBusy('restore');
    try {
      const text = await pickText();
      if (text === null) return;
      if (!(await confirm({ title: 'Restore this backup?', text: 'Everything in the app now is replaced by the backup.', confirm: 'Restore', danger: true }))) return;
      let refused: string | null = null;
      const done = await change(async (db) => {
        try {
          await restoreBackup(db, brand.name, tables, text);
        } catch (error) {
          if (!(error instanceof BackupError)) throw error;
          refused = error.message;
        }
      });
      if (refused) toast({ tone: 'bad', text: refused });
      else if (done) toast({ text: 'The backup is restored.' });
    } catch (error) {
      console.error(error);
      toast({ tone: 'bad', text: 'This file could not be read.' });
    } finally {
      setBusy(null);
    }
  }

  async function clear() {
    if (!(await confirm({ title: 'Delete everything?', text: 'This cannot be undone. Save a backup first if you may need it again.', confirm: 'Delete', danger: true }))) return;
    const done = await change((db) =>
      db.withTransactionAsync(async () => {
        await clearTables(db, tables);
        await onCleared?.(db);
      }),
    );
    if (done) toast({ text: 'Everything is deleted.' });
  }

  return (
    <Card title="Your data">
      <Text variant="small" mute>Everything stays on this phone. A new phone does not get it by itself, so save a backup now and then.</Text>
      <Button kind="quiet" label="Save a backup" busy={busy === 'save'} onPress={save} />
      <Button kind="quiet" label="Restore a backup" busy={busy === 'restore'} onPress={restore} />
      <Button kind="danger" label="Delete everything" onPress={clear} />
    </Card>
  );
}

/** `privacy` says in plain words which data leaves the phone and which does not. */
export function AboutCard({ privacy, help = [] }: { privacy: string; help?: { question: string; answer: string }[] }) {
  const { brand } = useTheme();
  return (
    <>
      {help.length ? (
        <Card title="Help" style={{ gap: space.xs }}>
          {help.map((item) => (
            <Collapsible key={item.question} title={item.question}>
              <Text mute>{item.answer}</Text>
            </Collapsible>
          ))}
        </Card>
      ) : null}
      <Card title="Privacy">
        <Text mute>{privacy}</Text>
      </Card>
      <View style={{ alignItems: 'center' }}>
        <Text variant="small" mute>{`${brand.name} ${Constants.expoConfig?.version ?? ''}`}</Text>
      </View>
    </>
  );
}
