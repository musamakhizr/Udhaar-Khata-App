import { useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, useWindowDimensions, View, type ScrollView } from 'react-native';
import Animated, { interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { Text } from '../components/Text';
import type { LucideIcon } from '../icons';
import { useTheme } from '../theme/ThemeProvider';
import { MAX_WIDTH, radius, space } from '../theme/tokens';

export type WelcomePage = { icon: LucideIcon; title: string; text: string };

type Props = {
  pages: WelcomePage[];
  /** Start with nothing in the app. */
  onStart: () => void | Promise<void>;
  /** Start with invented examples, to look around first. */
  onExamples?: () => void;
};

/** The first minute with the app: what it is for, and a choice how to begin. Nothing is asked that is not needed. */
export function Welcome({ pages, onStart, onExamples }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const width = Math.min(useWindowDimensions().width, MAX_WIDTH);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [height, setHeight] = useState(0);
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const x = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    x.value = event.contentOffset.x / width;
  });
  const last = page === pages.length - 1;

  async function begin(start: () => void | Promise<void>) {
    setBusy(true);
    await start();
    setBusy(false);
  }

  return (
    <View style={[styles.fill, { backgroundColor: colors.hero, paddingTop: insets.top + space.xl, paddingBottom: insets.bottom + space.l }]}>
      <Animated.ScrollView
        ref={scroll as never}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(event) => setPage(Math.round(event.nativeEvent.contentOffset.x / width))}
        onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
        style={{ width, flex: 1 }}
      >
        {pages.map((item, index) => (
          <Page key={item.title} page={item} index={index} x={x} width={width} height={height} />
        ))}
      </Animated.ScrollView>
      <View style={styles.dots} accessibilityLabel={`Page ${page + 1} of ${pages.length}`}>
        {pages.map((item, index) => <Dot key={item.title} index={index} x={x} />)}
      </View>
      <View style={[styles.buttons, { width }]}>
        {last ? (
          <>
            <Button kind="hero" label="Start" disabled={busy} onPress={() => begin(onStart)} />
            {onExamples ? <Button kind="quiet" label="Look around with examples" disabled={busy} onPress={() => begin(onExamples)} /> : null}
          </>
        ) : (
          <Button
            kind="hero"
            label="Next"
            onPress={() => {
              scroll.current?.scrollTo({ x: (page + 1) * width, animated: true });
              setPage(page + 1);
            }}
          />
        )}
      </View>
    </View>
  );
}

function Page({ page, index, x, width, height }: { page: WelcomePage; index: number; x: SharedValue<number>; width: number; height: number }) {
  const { colors } = useTheme();
  // The symbol moves a little slower than the page, which gives it depth.
  const art = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(x.value - index), [0, 0.8], [1, 0], 'clamp'),
    transform: [{ translateX: (x.value - index) * width * 0.35 }, { scale: interpolate(Math.abs(x.value - index), [0, 1], [1, 0.8], 'clamp') }],
  }));
  return (
    <View style={[styles.page, { width, minHeight: height }]}>
      <Animated.View style={[styles.art, { backgroundColor: colors.heroSoft }, art]}>
        <View style={[styles.inner, { backgroundColor: colors.heroButton }]}>
          <page.icon size={64} color={colors.onHeroButton} strokeWidth={1.9} />
        </View>
      </Animated.View>
      <Text variant="title" color={colors.onHero} accessibilityRole="header" style={styles.center}>{page.title}</Text>
      <Text color={colors.onHeroMute} style={styles.center}>{page.text}</Text>
    </View>
  );
}

function Dot({ index, x }: { index: number; x: SharedValue<number> }) {
  const { colors } = useTheme();
  const style = useAnimatedStyle(() => {
    const near = interpolate(Math.abs(x.value - index), [0, 1], [1, 0], 'clamp');
    return { width: 8 + near * 18, opacity: 0.4 + near * 0.6 };
  });
  return <Animated.View style={[styles.dot, { backgroundColor: colors.onHero }, style]} />;
}

const styles = StyleSheet.create({
  fill: { flex: 1, alignItems: 'center' },
  page: { alignItems: 'center', justifyContent: 'center', gap: space.m, paddingHorizontal: space.xl },
  art: { width: 208, height: 208, borderRadius: 104, alignItems: 'center', justifyContent: 'center', marginBottom: space.xl },
  inner: { width: 136, height: 136, borderRadius: radius.xl + 12, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
  dots: { flexDirection: 'row', gap: 6, paddingVertical: space.xl },
  dot: { height: 8, borderRadius: 4 },
  buttons: { gap: space.s, paddingHorizontal: space.xl, minHeight: 112, justifyContent: 'flex-start' },
});
