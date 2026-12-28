import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { radius, space } from '../theme/tokens';
import { Press } from './Press';
import { Text } from './Text';

type Props = {
  children: ReactNode;
  title?: string;
  /** Stands on the right side of the title, for example a small button. */
  action?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

export function Card({ children, title, action, onPress, accessibilityLabel, testID, style }: Props) {
  const { colors, scheme } = useTheme();
  const look = [styles.card, { backgroundColor: colors.card, borderColor: colors.line }, scheme === 'light' && styles.shadow, style];
  const content = (
    <>
      {title || action ? (
        <View style={styles.head}>
          <Text variant="heading" accessibilityRole="header" style={{ flex: 1 }}>{title}</Text>
          {action}
        </View>
      ) : null}
      {children}
    </>
  );
  return onPress ? (
    <Press testID={testID} accessibilityLabel={accessibilityLabel} onPress={onPress} sink={0.985} style={look}>{content}</Press>
  ) : (
    <View testID={testID} style={look}>{content}</View>
  );
}

/** A coloured message inside a page. The symbol and the words say the same as the colour. */
export function Notice({ tone, children, action }: { tone: 'good' | 'bad' | 'warn' | 'info'; children: ReactNode; action?: ReactNode }) {
  const { colors } = useTheme();
  const [color, back] = {
    good: [colors.good, colors.goodSoft],
    bad: [colors.bad, colors.badSoft],
    warn: [colors.warn, colors.warnSoft],
    info: [colors.link, colors.linkSoft],
  }[tone] as [string, string];
  return (
    <View accessibilityRole={tone === 'bad' ? 'alert' : undefined} style={[styles.notice, { backgroundColor: back }]}>
      <Text variant="small" color={color} style={{ flex: 1 }}>{children}</Text>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.l, padding: space.l, gap: space.m, borderWidth: StyleSheet.hairlineWidth },
  shadow: { boxShadow: '0 6px 20px rgba(20, 24, 45, 0.05)' },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.s, minHeight: 28 },
  notice: { flexDirection: 'row', alignItems: 'center', gap: space.s, borderRadius: radius.m, padding: space.m },
});
