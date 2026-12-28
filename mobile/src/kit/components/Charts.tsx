import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle, useDerivedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { areaPath, donutParts, linePath, niceTop } from '../logic/charts';
import { useTheme } from '../theme/ThemeProvider';
import { motion, space } from '../theme/tokens';
import { Text } from './Text';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export type Bar = {
  label: string;
  value: number;
  /** A second, lighter part on top, for example a forecast. */
  extra?: number;
  /** This one is meant, the others are there to compare. */
  strong?: boolean;
};

type BarsProps = { label: string; bars: Bar[]; format: (value: number) => string; height?: number };

/** Columns to compare a few values. Every column shows its number, so nobody has to guess. */
export function BarChart({ label, bars, format, height = 150 }: BarsProps) {
  const { colors } = useTheme();
  const top = niceTop(Math.max(0, ...bars.map((bar) => bar.value + (bar.extra ?? 0))));
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`${label}. ${bars.map((bar) => `${bar.label}: ${format(bar.value + (bar.extra ?? 0))}`).join(', ')}`} style={styles.bars}>
      {bars.map((bar, index) => (
        <View key={index} style={styles.column}>
          <Text variant="tiny" mute={!bar.strong} numberOfLines={1} adjustsFontSizeToFit>{format(bar.value + (bar.extra ?? 0))}</Text>
          <View style={{ height, width: '100%', justifyContent: 'flex-end' }}>
            {bar.extra ? <Column height={(bar.extra / top) * height} color={colors.linkSoft} delay={index * 40} round /> : null}
            <Column height={(bar.value / top) * height} color={bar.strong === false ? colors.linkSoft : colors.link} delay={index * 40} round={!bar.extra} />
          </View>
          <Text variant="tiny" mute={!bar.strong} numberOfLines={1}>{bar.label}</Text>
        </View>
      ))}
    </View>
  );
}

function Column({ height, color, delay, round }: { height: number; color: string; delay: number; round: boolean }) {
  const shown = useDerivedValue(() => withDelay(delay, withTiming(Math.max(height, height > 0 ? 3 : 0), { duration: motion.slow })), [height]);
  const style = useAnimatedStyle(() => ({ height: shown.value }));
  return <Animated.View style={[{ width: '100%', maxWidth: 44, alignSelf: 'center', backgroundColor: color }, round && { borderTopLeftRadius: 8, borderTopRightRadius: 8 }, style]} />;
}

export type Slice = { label: string; value: number };

/** Parts of a whole. The list next to it carries the names and numbers, the ring only the impression. */
export function DonutChart({ label, slices, format, middle, size = 132 }: { label: string; slices: Slice[]; format: (value: number) => string; middle?: string; size?: number }) {
  const { chart, colors } = useTheme();
  const width = 18;
  const reach = size / 2 - width / 2;
  const around = 2 * Math.PI * reach;
  const parts = donutParts(slices.map((slice) => slice.value));
  const shown = useDerivedValue(() => withTiming(1, { duration: motion.slow }));
  return (
    <View style={styles.donut}>
      <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ width: size, height: size }}>
        <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
          <Circle cx={size / 2} cy={size / 2} r={reach} stroke={colors.soft} strokeWidth={width} fill="none" />
          {parts.map((part, index) => (
            <Arc key={index} center={size / 2} reach={reach} width={width} around={around} from={part.from} part={part.part} color={chart[index % chart.length]!} shown={shown} />
          ))}
        </Svg>
        {middle ? <View style={[StyleSheet.absoluteFill, styles.center]}><Text variant="strong" numberOfLines={1} adjustsFontSizeToFit>{middle}</Text></View> : null}
      </View>
      <View style={{ flex: 1, gap: 6 }}>
        {slices.map((slice, index) => (
          <View key={slice.label} style={styles.legend}>
            <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: chart[index % chart.length] }} />
            <Text variant="small" numberOfLines={2} style={{ flex: 1 }}>{slice.label}</Text>
            <Text variant="small" mute>{format(slice.value)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function Arc({ center, reach, width, around, from, part, color, shown }: { center: number; reach: number; width: number; around: number; from: number; part: number; color: string; shown: { value: number } }) {
  const props = useAnimatedProps(() => {
    const length = Math.max(0, part * around - (part < 1 ? 2 : 0)) * shown.value;
    return { strokeDasharray: [length, around - length] };
  });
  return <AnimatedCircle cx={center} cy={center} r={reach} stroke={color} strokeWidth={width} strokeDashoffset={-from * around} animatedProps={props} fill="none" />;
}

/** How a value moves over time. */
export function LineChart({ label, points, format, height = 140 }: { label: string; points: { label: string; value: number }[]; format: (value: number) => string; height?: number }) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const values = points.map((point) => point.value);
  const top = niceTop(Math.max(0, ...values));
  const shown = useDerivedValue(() => withTiming(width ? 1 : 0, { duration: motion.slow * 1.4 }), [width]);
  const reveal = useAnimatedStyle(() => ({ width: shown.value * width }));
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${label}. ${points.map((point) => `${point.label}: ${format(point.value)}`).join(', ')}`}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{ gap: 6 }}
    >
      <Text variant="tiny" mute>{format(top)}</Text>
      <Animated.View style={[{ height, overflow: 'hidden' }, reveal]}>
        {width && points.length > 1 ? (
          <Svg width={width} height={height}>
            {[0.25, 0.5, 0.75].map((part) => (
              <Line key={part} x1={0} x2={width} y1={height * part} y2={height * part} stroke={colors.line} strokeDasharray="3 5" />
            ))}
            <Path d={areaPath(values, top, width, height)} fill={colors.link} opacity={0.14} />
            <Path d={linePath(values, top, width, height)} stroke={colors.link} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" fill="none" />
          </Svg>
        ) : null}
      </Animated.View>
      <View style={styles.ends}>
        <Text variant="tiny" mute>{points[0]?.label}</Text>
        <Text variant="tiny" mute>{points.at(-1)?.label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bars: { flexDirection: 'row', gap: space.s, alignItems: 'flex-end' },
  column: { flex: 1, alignItems: 'center', gap: 4 },
  donut: { flexDirection: 'row', alignItems: 'center', gap: space.l },
  center: { alignItems: 'center', justifyContent: 'center', padding: 26 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  ends: { flexDirection: 'row', justifyContent: 'space-between' },
});
