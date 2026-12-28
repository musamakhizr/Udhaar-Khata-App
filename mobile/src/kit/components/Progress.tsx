import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle, useDerivedValue, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { useTheme } from '../theme/ThemeProvider';
import { motion, radius, space } from '../theme/tokens';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

type MeterProps = { label: string; value: number; limit: number; color?: string; back?: string; height?: number };

/** How much of a limit is used. It turns red above the limit. The number itself always stands next to it. */
export function Meter({ label, value, limit, color, back, height = 10 }: MeterProps) {
  const { colors } = useTheme();
  const part = limit > 0 ? value / limit : value > 0 ? 2 : 0;
  const shown = useDerivedValue(() => withTiming(Math.max(0, Math.min(1, part)), { duration: motion.slow }), [part]);
  const fill = useAnimatedStyle(() => ({ width: `${shown.value * 100}%` }));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.max(0, Math.min(100, Math.round(part * 100))) }}
      style={{ height, borderRadius: height / 2, backgroundColor: back ?? colors.soft, overflow: 'hidden' }}
    >
      <Animated.View style={[{ height, borderRadius: height / 2, backgroundColor: part > 1 ? colors.bad : (color ?? colors.good) }, fill]} />
    </View>
  );
}

/** A round meter with something in the middle. `part` goes from 0 to 1. */
export function Ring({ part, label, size = 160, width = 14, color, back, children }: { part: number; label: string; size?: number; width?: number; color?: string; back?: string; children?: ReactNode }) {
  const { colors } = useTheme();
  const middle = size / 2;
  const reach = middle - width / 2;
  const around = 2 * Math.PI * reach;
  const safe = Math.max(0, Math.min(1, part));
  const shown = useDerivedValue(() => withTiming(safe, { duration: motion.slow }), [safe]);
  const line = useAnimatedProps(() => ({ strokeDashoffset: around * (1 - shown.value) }));
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: Math.round(safe * 100) }} style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={middle} cy={middle} r={reach} stroke={back ?? colors.soft} strokeWidth={width} fill="none" />
        <AnimatedCircle cx={middle} cy={middle} r={reach} stroke={color ?? colors.link} strokeWidth={width} strokeLinecap={safe > 0 ? 'round' : 'butt'} strokeDasharray={around} animatedProps={line} fill="none" />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.middle]}>{children}</View>
    </View>
  );
}

/** A grey shape in the place of something that is still loading. */
export function Skeleton({ width = '100%', height = 18, round = radius.s }: { width?: number | `${number}%`; height?: number; round?: number }) {
  const { colors } = useTheme();
  const light = useSharedValue(0.5);
  useEffect(() => {
    light.value = withRepeat(withTiming(1, { duration: 750 }), -1, true);
  }, [light]);
  const pulse = useAnimatedStyle(() => ({ opacity: light.value }));
  return <Animated.View aria-hidden style={[{ width, height, borderRadius: round, backgroundColor: colors.line }, pulse]} />;
}

/** A list that is still loading. */
export function SkeletonRows({ rows = 4 }: { rows?: number }) {
  return (
    <View accessibilityLabel="Loading" accessibilityRole="progressbar" style={{ gap: space.l }}>
      {Array.from({ length: rows }, (_, index) => (
        <View key={index} style={styles.skeletonRow}>
          <Skeleton width={44} height={44} round={22} />
          <View style={{ flex: 1, gap: 8 }}>
            <Skeleton width="60%" />
            <Skeleton width="35%" height={13} />
          </View>
        </View>
      ))}
    </View>
  );
}

/** A tick that draws itself: something is finished. */
export function SuccessMark({ size = 88 }: { size?: number }) {
  const { colors } = useTheme();
  const scale = useSharedValue(0.6);
  const drawn = useSharedValue(0);
  useEffect(() => {
    scale.value = withSequence(withSpring(1.08, motion.spring), withSpring(1, motion.spring));
    drawn.value = withDelay(motion.fast, withTiming(1, { duration: motion.slow }));
  }, [scale, drawn]);
  const box = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const tick = useAnimatedProps(() => ({ strokeDashoffset: 40 * (1 - drawn.value) }));
  return (
    <Animated.View aria-hidden style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.goodSoft }, box]}>
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <AnimatedPath d="M14 25l7 7 14-15" stroke={colors.good} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={40} animatedProps={tick} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  middle: { alignItems: 'center', justifyContent: 'center', padding: space.l },
  skeletonRow: { flexDirection: 'row', alignItems: 'center', gap: space.m },
});
