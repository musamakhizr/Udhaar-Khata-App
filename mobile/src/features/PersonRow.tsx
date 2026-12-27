import { StyleSheet, View } from 'react-native';

import type { Person } from '../domain/khata';
import { formatRupees } from '../domain/money';
import { Button } from '../ui/Button';
import { Text } from '../ui/Text';

const AVATAR_COLORS = ['#e4572e', '#2f7bff', '#8a4fff', '#0a8f6c', '#d6248f'];

type Props = { person: Person; first: boolean; onPaid: () => void; onRemind: () => void };

export function PersonRow({ person, first, onPaid, onRemind }: Props) {
  const owesYou = person.balance > 0;
  const amount = `${owesYou ? '+' : '−'}${formatRupees(Math.abs(person.balance)).slice(3)}`;
  return (
    <View style={[styles.row, first && { borderTopWidth: 0 }]}>
      <View style={[styles.avatar, { backgroundColor: AVATAR_COLORS[person.id % AVATAR_COLORS.length] }]}>
        <Text variant="strong" style={{ color: '#fff' }}>{person.name.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <View style={styles.line}>
          <Text variant="strong" numberOfLines={1} style={{ flex: 1 }}>{person.name}</Text>
          <Text variant="strong" style={{ color: owesYou ? '#0b7a4b' : '#c8371f' }}>{amount}</Text>
        </View>
        <View style={styles.line}>
          <Text variant="small" numberOfLines={2} style={{ flex: 1 }}>{person.note}</Text>
          {owesYou ? <Button label="Remind" kind="link" small accessibilityLabel={`Remind ${person.name}`} onPress={onRemind} /> : null}
          <Button label="Paid" kind="quiet" small accessibilityLabel={`${person.name} is paid`} onPress={onPaid} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, borderTopWidth: 1, borderTopColor: '#e4eee8' },
  line: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
