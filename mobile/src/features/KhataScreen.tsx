import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import * as repository from '../data/khataRepository';
import { useWriteQueue } from '../data/useWriteQueue';
import { reminderMessage, totals, type Person } from '../domain/khata';
import { formatRupees } from '../domain/money';
import { colors } from '../theme';
import { Card } from '../ui/Card';
import { Screen } from '../ui/Screen';
import { Text } from '../ui/Text';
import { UndoBar } from '../ui/UndoBar';
import { openWhatsApp } from '../whatsapp';
import { EntryForm } from './EntryForm';
import { PersonRow } from './PersonRow';

export function KhataScreen() {
  const db = useSQLiteContext();
  const { enqueue, problem } = useWriteQueue();
  const [people, setPeople] = useState<Person[] | null>(null);
  const [justPaid, setJustPaid] = useState<Person | null>(null);
  const [messageProblem, setMessageProblem] = useState<string | null>(null);

  /** Does the work, then shows what the database holds now. */
  function change(work: () => Promise<void>) {
    enqueue(async () => {
      await work();
      setPeople(await repository.listPeople(db));
    });
  }

  useEffect(() => {
    enqueue(async () => setPeople(await repository.listPeople(db)));
  }, [db, enqueue]);

  function remind(person: Person) {
    setMessageProblem(null);
    openWhatsApp(reminderMessage(person)).catch(() => setMessageProblem('WhatsApp could not be opened.'));
  }

  const { owedToYou, youOwe } = totals(people ?? []);

  return (
    <Screen
      problem={problem ?? messageProblem}
      footer={
        justPaid ? (
          <UndoBar
            key={justPaid.id}
            message={`${justPaid.name} is paid.`}
            onUndo={() => {
              change(() => repository.restorePerson(db, justPaid));
              setJustPaid(null);
            }}
            onExpire={() => setJustPaid(null)}
          />
        ) : null
      }
    >
      <Text variant="title" accessibilityRole="header" style={{ color: colors.onBackground }}>Udhaar khata</Text>
      <View>
        <Text variant="small" style={{ color: colors.muteOnBackground }}>People owe you</Text>
        <Text testID="owed-to-you" variant="huge" adjustsFontSizeToFit numberOfLines={1} style={{ color: colors.pop }}>
          {formatRupees(owedToYou)}
        </Text>
        <Text testID="you-owe" variant="small" style={{ color: colors.muteOnBackground }}>You owe {formatRupees(youOwe)}</Text>
      </View>

      {people ? (
        <Card style={{ paddingVertical: 4 }}>
          {people.length === 0 ? <Text style={{ paddingVertical: 14 }}>All clear. Nobody owes anything.</Text> : null}
          {people.map((person, index) => (
            <PersonRow
              key={person.id}
              person={person}
              first={index === 0}
              onRemind={() => remind(person)}
              onPaid={() => {
                change(() => repository.removePerson(db, person.id));
                setJustPaid(person);
              }}
            />
          ))}
        </Card>
      ) : null}
      <EntryForm onAdd={(entry) => change(() => repository.addEntry(db, entry))} />
    </Screen>
  );
}
