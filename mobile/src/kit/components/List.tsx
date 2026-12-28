import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeOut, LinearTransition, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { ChevronRight, Trash, type LucideIcon } from '../icons';
import { useTheme } from '../theme/ThemeProvider';
import { motion, radius, space } from '../theme/tokens';
import { Press } from './Press';
import { Text } from './Text';

type RowProps = {
  title: string;
  detail?: string;
  /** A picture on the left: an Avatar or an IconTile. */
  leading?: ReactNode;
  /** The value on the right, usually an amount. */
  value?: string;
  valueColor?: string;
  /** Under the value, for example a Badge. */
  below?: ReactNode;
  /** Instead of value and below. */
  trailing?: ReactNode;
  onPress?: () => void;
  arrow?: boolean;
  accessibilityLabel?: string;
  testID?: string;
};

export function ListRow({ title, detail, leading, value, valueColor, below, trailing, onPress, arrow, accessibilityLabel, testID }: RowProps) {
  const { colors } = useTheme();
  const content = (
    <>
      {leading}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="strong" numberOfLines={2}>{title}</Text>
        {detail ? <Text variant="small" mute numberOfLines={2}>{detail}</Text> : null}
      </View>
      {trailing ?? (value || below ? (
        <View style={{ alignItems: 'flex-end', gap: 3 }}>
          {value ? <Text variant="strong" color={valueColor}>{value}</Text> : null}
          {below ? <View>{below}</View> : null}
        </View>
      ) : null)}
      {arrow ? <ChevronRight size={18} color={colors.mute} /> : null}
    </>
  );
  return onPress ? (
    <Press testID={testID} accessibilityLabel={accessibilityLabel} onPress={onPress} sink={0.985} style={styles.row}>{content}</Press>
  ) : (
    <View testID={testID} style={styles.row}>{content}</View>
  );
}

/** A thin line between rows of one card. */
export function Divider() {
  const { colors } = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.line }} />;
}

/** Rows appear, leave and move up softly, so people see what has changed. */
export function Appear({ children }: { children: ReactNode }) {
  return (
    <Animated.View entering={FadeIn.duration(motion.normal)} exiting={FadeOut.duration(motion.fast)} layout={LinearTransition.duration(motion.normal)}>
      {children}
    </Animated.View>
  );
}

const DELETE_AT = 120;

/**
 * Pull the row to the left to delete it. Show a toast with Undo afterwards.
 * Not everybody finds or can use a swipe: the same action must also be a button somewhere, and screen readers get it as an action.
 */
export function SwipeRow({ children, onDelete, label = 'Delete' }: { children: ReactNode; onDelete: () => void; label?: string }) {
  const { colors } = useTheme();
  const x = useSharedValue(0);
  const pan = usePanGesture({
    activeOffsetX: [-14, 100000],
    failOffsetY: [-12, 12],
    onUpdate: (event) => {
      x.value = Math.min(0, event.translationX);
    },
    onDeactivate: (event) => {
      if (event.translationX < -DELETE_AT) {
        x.value = withTiming(-600, { duration: motion.fast }, () => scheduleOnRN(onDelete));
      } else {
        x.value = withSpring(0, motion.spring);
      }
    },
  });
  const row = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const behind = useAnimatedStyle(() => ({ opacity: Math.min(1, -x.value / DELETE_AT) }));
  return (
    <View accessibilityActions={[{ name: 'delete', label }]} onAccessibilityAction={onDelete} style={{ borderRadius: radius.l, overflow: 'hidden' }}>
      <Animated.View aria-hidden style={[StyleSheet.absoluteFill, styles.behind, { backgroundColor: colors.badSoft }, behind]}>
        <Trash size={22} color={colors.bad} />
      </Animated.View>
      <GestureDetector gesture={pan}>
        <Animated.View style={row}>{children}</Animated.View>
      </GestureDetector>
    </View>
  );
}

/** A symbol on a soft square. */
export function IconTile({ icon: Icon, color, back, size = 44 }: { icon: LucideIcon; color?: string; back?: string; size?: number }) {
  const { colors } = useTheme();
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.32, alignItems: 'center', justifyContent: 'center', backgroundColor: back ?? colors.linkSoft }}>
      <Icon size={size * 0.48} color={color ?? colors.link} strokeWidth={2.2} />
    </View>
  );
}

/** The first letters of a name. The same name always gets the same colour. */
export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const { chart, colors } = useTheme();
  const letters = name.trim().split(/\s+/).slice(0, 2).map((word) => [...word][0] ?? '').join('').toUpperCase();
  const color = chart[[...name].reduce((sum, letter) => sum + letter.codePointAt(0)!, 0) % chart.length]!;
  return (
    <View aria-hidden importantForAccessibility="no" style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: color, backgroundColor: colors.card }}>
      <Text variant="strong" maxFontSizeMultiplier={1} style={{ fontSize: size * 0.34, lineHeight: size * 0.46 }}>{letters || '?'}</Text>
    </View>
  );
}

export function Badge({ label, tone = 'neutral', testID }: { label: string; tone?: 'good' | 'bad' | 'warn' | 'info' | 'neutral' | 'hero'; testID?: string }) {
  const { colors } = useTheme();
  const [color, back] = {
    good: [colors.good, colors.goodSoft],
    bad: [colors.bad, colors.badSoft],
    warn: [colors.warn, colors.warnSoft],
    info: [colors.link, colors.linkSoft],
    neutral: [colors.ink, colors.soft],
    /** On the coloured area. */
    hero: [colors.onHero, colors.heroSoft],
  }[tone] as [string, string];
  return (
    <View style={[styles.badge, { backgroundColor: back }]}>
      <Text testID={testID} variant="tiny" color={color} style={{ fontSize: 12.5 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 52 },
  behind: { alignItems: 'flex-end', justifyContent: 'center', paddingRight: space.xl },
  badge: { borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' },
});
