import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius } from '../theme';
import { Text } from './Text';

type Props = {
  label: string;
  onPress: () => void;
  /** main: the one action of the screen. quiet: everything else. link: text only. */
  kind?: 'main' | 'quiet' | 'link';
  small?: boolean;
  disabled?: boolean;
  /** Needed when the visible label is a symbol or is repeated in a list. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, onPress, kind = 'main', small, disabled, accessibilityLabel, style }: Props) {
  const color = kind === 'main' ? colors.onPop : kind === 'link' ? colors.link : colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={small ? 6 : 0}
      style={({ pressed }) => [
        styles.base,
        small && styles.small,
        kind === 'main' && { backgroundColor: colors.pop },
        kind === 'quiet' && { backgroundColor: colors.soft },
        kind === 'link' && styles.link,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text variant="strong" style={[{ color, textAlign: 'center' }, small && { fontSize: 15, lineHeight: 20 }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 54, borderRadius: radius.control, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  small: { minHeight: 38, paddingHorizontal: 12 },
  link: { paddingHorizontal: 0 },
  pressed: { opacity: 0.75, transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.5 },
});
