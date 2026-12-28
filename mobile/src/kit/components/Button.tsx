import type { LucideIcon } from '../icons';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { radius, space, TOUCH } from '../theme/tokens';
import { Press } from './Press';
import { Text } from './Text';

type ButtonProps = {
  label: string;
  onPress: () => void;
  /** main: the one action of a screen. hero: the same on the coloured area. quiet: everything else. danger: something is lost. link: text only. */
  kind?: 'main' | 'hero' | 'quiet' | 'danger' | 'link';
  small?: boolean;
  icon?: LucideIcon;
  /** Shows that the work goes on, and ignores more taps. */
  busy?: boolean;
  disabled?: boolean;
  /** Needed when the visible label is repeated in a list. */
  accessibilityLabel?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, onPress, kind = 'main', small, icon: Icon, busy, disabled, accessibilityLabel, testID, style }: ButtonProps) {
  const { colors } = useTheme();
  const look = {
    main: { back: colors.accent, text: colors.onAccent },
    hero: { back: colors.heroButton, text: colors.onHeroButton },
    quiet: { back: colors.soft, text: colors.ink },
    danger: { back: colors.badSoft, text: colors.bad },
    link: { back: 'transparent', text: colors.link },
  }[kind];
  return (
    <Press
      testID={testID}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: Boolean(disabled), busy: Boolean(busy) }}
      disabled={disabled || busy}
      onPress={onPress}
      hitSlop={small ? 4 : 0}
      style={[styles.button, small && styles.small, { backgroundColor: look.back }, kind === 'link' && styles.link, style]}
    >
      {busy ? <ActivityIndicator color={look.text} /> : Icon ? <Icon size={small ? 17 : 20} color={look.text} strokeWidth={2.4} /> : null}
      <Text variant="strong" color={look.text} numberOfLines={2} style={[styles.label, small && styles.smallLabel]}>
        {label}
      </Text>
    </Press>
  );
}

/** Two or three buttons of the same importance next to each other. */
export function ButtonRow({ children }: { children: React.ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

type IconButtonProps = {
  icon: LucideIcon;
  /** An icon alone says nothing to a screen reader, so this is always needed. */
  label: string;
  onPress: () => void;
  /** hero: on the coloured area at the top. */
  on?: 'card' | 'hero';
  tone?: 'normal' | 'danger';
  disabled?: boolean;
};

export function IconButton({ icon: Icon, label, onPress, on = 'card', tone = 'normal', disabled }: IconButtonProps) {
  const { colors } = useTheme();
  const color = on === 'hero' ? colors.onHero : tone === 'danger' ? colors.bad : colors.ink;
  return (
    <Press accessibilityLabel={label} disabled={disabled} onPress={onPress} sink={0.9} style={[styles.icon, { backgroundColor: on === 'hero' ? colors.heroSoft : colors.soft }]}>
      <Icon size={20} color={color} strokeWidth={2.3} />
    </Press>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 52, borderRadius: radius.m, paddingHorizontal: space.l, gap: space.s, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  small: { minHeight: 40, paddingHorizontal: space.m, gap: 6 },
  link: { paddingHorizontal: space.xs },
  label: { textAlign: 'center', flexShrink: 1 },
  smallLabel: { fontSize: 14, lineHeight: 19 },
  row: { flexDirection: 'row', gap: space.s },
  icon: { width: TOUCH, height: TOUCH, borderRadius: radius.m, alignItems: 'center', justifyContent: 'center' },
});
