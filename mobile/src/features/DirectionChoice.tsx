import ArrowDownLeft from 'lucide-react-native/icons/arrow-down-left';
import ArrowUpRight from 'lucide-react-native/icons/arrow-up-right';
import { StyleSheet, View } from 'react-native';

import type { Entry } from '../domain/khata';
import { IconTile } from '../kit/components/List';
import { Press } from '../kit/components/Press';
import { Text } from '../kit/components/Text';
import type { LucideIcon } from '../kit/icons';
import { useTheme } from '../kit/theme/ThemeProvider';
import { radius, space } from '../kit/theme/tokens';

type Direction = Entry['direction'];

const CHOICES: { value: Direction; label: string; detail: string }[] = [
  { value: 'gave', label: 'I gave', detail: 'It went to them' },
  { value: 'got', label: 'I got', detail: 'It came to me' },
];

export function useDirectionLook(direction: Direction): { icon: LucideIcon; color: string; back: string } {
  const { colors } = useTheme();
  return direction === 'gave'
    ? { icon: ArrowUpRight, color: colors.warn, back: colors.warnSoft }
    : { icon: ArrowDownLeft, color: colors.good, back: colors.goodSoft };
}

/** The one question where a mistake turns the khata around, so it is large and has a symbol, a colour and words. */
export function DirectionChoice({ value, onChange }: { value: Direction; onChange: (value: Direction) => void }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Direction" style={styles.row}>
      {CHOICES.map((choice) => (
        <Choice key={choice.value} {...choice} chosen={choice.value === value} onPress={() => onChange(choice.value)} />
      ))}
    </View>
  );
}

function Choice({ value, label, detail, chosen, onPress }: { value: Direction; label: string; detail: string; chosen: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  const look = useDirectionLook(value);
  return (
    <Press
      accessibilityRole="radio"
      accessibilityLabel={label}
      aria-checked={chosen}
      onPress={onPress}
      style={[styles.choice, { borderColor: chosen ? look.color : 'transparent', backgroundColor: chosen ? look.back : colors.soft }]}
    >
      <IconTile icon={look.icon} color={chosen ? look.back : colors.mute} back={chosen ? look.color : colors.card} size={38} />
      <Text variant="strong" color={chosen ? look.color : colors.ink}>{label}</Text>
      <Text variant="tiny" mute>{detail}</Text>
    </Press>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.s },
  choice: { flex: 1, borderRadius: radius.l, borderWidth: 2, padding: space.m, gap: space.xs },
});
