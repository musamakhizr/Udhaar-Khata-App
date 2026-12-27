import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Entry } from '../domain/khata';
import { parseAmount } from '../domain/number';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Field } from '../ui/Field';
import { Text } from '../ui/Text';

export function EntryForm({ onAdd }: { onAdd: (entry: Entry) => void }) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [hint, setHint] = useState<string | null>(null);

  function add(direction: Entry['direction']) {
    const entry = { name: name.trim(), amount: Math.round(parseAmount(amount)), note: note.trim(), direction };
    if (!entry.name || !entry.amount) {
      setHint('Please write a name and an amount.');
      return;
    }
    onAdd(entry);
    setName('');
    setAmount('');
    setNote('');
    setHint(null);
  }

  return (
    <Card style={{ gap: 8 }}>
      <View style={styles.row}>
        <Field label="Name" placeholder="Name" value={name} onChangeText={setName} style={{ flex: 1 }} />
        <Field label="Amount in rupees" placeholder="Rs" keyboardType="number-pad" value={amount} onChangeText={setAmount} style={{ width: 104 }} />
      </View>
      <Field label="Note" placeholder="For what? (optional)" value={note} onChangeText={setNote} />
      {hint ? <Text variant="small" accessibilityRole="alert">{hint}</Text> : null}
      <View style={styles.row}>
        <Button label="I gave" onPress={() => add('gave')} style={{ flex: 1 }} />
        <Button label="I took" kind="quiet" onPress={() => add('took')} style={{ width: 104 }} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: 8 } });
