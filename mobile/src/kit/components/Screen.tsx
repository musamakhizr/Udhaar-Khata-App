import { StatusBar } from 'expo-status-bar';
import { createContext, use, type ReactElement, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, RefreshControl, StyleSheet, View, type ListRenderItem } from 'react-native';
import Animated, { FadeInUp, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArrowLeft, type LucideIcon } from '../icons';
import { useTheme } from '../theme/ThemeProvider';
import { MAX_WIDTH, motion, radius, space } from '../theme/tokens';
import { IconButton } from './Button';
import { Notice } from './Card';
import { Press } from './Press';
import { Text } from './Text';

/** The tab bar already keeps the distance to the lower edge of the phone. */
export const InsideTabs = createContext(false);

const BAR = 52;
const FAB_ROOM = 88;

type Fab = { label: string; icon: LucideIcon; onPress: () => void };

type Props<Item> = {
  title: string;
  subtitle?: string;
  /** The most important number or answer, on the coloured area. */
  hero?: ReactNode;
  onBack?: () => void;
  /** IconButtons with on="hero". */
  actions?: ReactNode;
  /** The one action people come for. */
  fab?: Fab;
  /** Something could not be saved or loaded. */
  problem?: string | null;
  children?: ReactNode;
  /** For lists without a limit: only the visible rows are drawn. */
  list?: { data: Item[]; keyOf: (item: Item) => string; renderItem: ListRenderItem<Item>; empty?: ReactElement; footer?: ReactElement };
  onRefresh?: () => void;
  refreshing?: boolean;
};

export function Screen<Item>({ title, subtitle, hero, onBack, actions, fab, problem, children, list, onRefresh, refreshing = false }: Props<Item>) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const insideTabs = use(InsideTabs);
  const scrolled = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrolled.value = event.contentOffset.y;
  });

  // The large title leaves with the page. Then a small one takes its place in the bar: never both at once.
  const gone = onBack ? 40 : 32;
  const large = useAnimatedStyle(() => ({ opacity: interpolate(scrolled.value, [gone - 24, gone], [1, 0], 'clamp') }));
  const bar = useAnimatedStyle(() => ({ opacity: interpolate(scrolled.value, [gone, gone + 16], [0, 1], 'clamp') }));

  const bottom = (insideTabs ? 0 : insets.bottom) + space.xl + (fab ? FAB_ROOM : 0);
  const light = colors.onHero === '#ffffff';

  const top = (
    <>
      <View style={[styles.hero, { backgroundColor: colors.hero, paddingTop: insets.top + (onBack ? BAR + 4 : space.m) }]}>
        {/* Keeps the colour when the page is pulled down. */}
        <View style={[styles.above, { backgroundColor: colors.hero }]} />
        <View style={styles.width}>
          <Animated.View style={[styles.titleRow, actions && !onBack ? { paddingRight: 104 } : null, large]}>
            <Text variant="title" color={colors.onHero} accessibilityRole="header">{title}</Text>
            {subtitle ? <Text variant="small" color={colors.onHeroMute}>{subtitle}</Text> : null}
          </Animated.View>
          {hero}
        </View>
      </View>
      <View style={[styles.width, styles.content]}>
        {problem ? <Notice tone="bad">{problem}</Notice> : null}
        {children}
      </View>
    </>
  );

  const shared = {
    onScroll,
    scrollEventThrottle: 16,
    keyboardShouldPersistTaps: 'handled' as const,
    // In a browser every scroll would take the focus out of the field.
    keyboardDismissMode: Platform.OS === 'web' ? ('none' as const) : ('on-drag' as const),
    showsVerticalScrollIndicator: false,
    contentContainerStyle: { paddingBottom: bottom },
    refreshControl: onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.onHero} colors={[colors.link]} progressViewOffset={insets.top} /> : undefined,
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={light ? 'light' : 'dark'} />
      {list ? (
        <Animated.FlatList
          {...shared}
          data={list.data}
          keyExtractor={list.keyOf}
          renderItem={(row) => <View style={[styles.width, styles.item]}>{list.renderItem(row)}</View>}
          ListHeaderComponent={top}
          ListEmptyComponent={list.empty ? <View style={[styles.width, styles.item]}>{list.empty}</View> : undefined}
          ListFooterComponent={list.footer ? <View style={[styles.width, styles.item]}>{list.footer}</View> : undefined}
        />
      ) : (
        <Animated.ScrollView {...shared}>{top}</Animated.ScrollView>
      )}

      <View pointerEvents="box-none" style={[styles.bar, { paddingTop: insets.top }]}>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: colors.hero }, bar]} />
        <View pointerEvents="box-none" style={[styles.width, styles.barRow]}>
          {onBack ? <IconButton icon={ArrowLeft} label="Back" on="hero" onPress={onBack} /> : null}
          <Animated.View pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={[{ flex: 1 }, bar]}>
            <Text variant="strong" numberOfLines={1} color={colors.onHero}>{title}</Text>
          </Animated.View>
          {actions}
        </View>
      </View>

      {fab ? (
        <View pointerEvents="box-none" style={[styles.fabPlace, { bottom: (insideTabs ? 0 : insets.bottom) + space.l }]}>
          <Animated.View entering={FadeInUp.duration(motion.normal).delay(motion.fast)}>
            <Press accessibilityLabel={fab.label} onPress={fab.onPress} sink={0.94} style={[styles.fab, { backgroundColor: colors.accent }]}>
              <fab.icon size={22} color={colors.onAccent} strokeWidth={2.6} />
              <Text variant="strong" color={colors.onAccent}>{fab.label}</Text>
            </Press>
          </Animated.View>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  width: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: space.l },
  hero: { paddingBottom: space.xl, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
  above: { position: 'absolute', left: 0, right: 0, top: -600, height: 600 },
  titleRow: { minHeight: 44, justifyContent: 'center', marginBottom: space.xs },
  content: { paddingTop: space.l, gap: space.l },
  item: { paddingTop: space.s },
  bar: { position: 'absolute', left: 0, right: 0, top: 0 },
  barRow: { minHeight: BAR, flexDirection: 'row', alignItems: 'center', gap: space.s, paddingTop: space.xs },
  fabPlace: { position: 'absolute', right: 0, left: 0, maxWidth: MAX_WIDTH, width: '100%', alignSelf: 'center', alignItems: 'flex-end', paddingHorizontal: space.l },
  fab: { minHeight: 56, borderRadius: radius.full, paddingHorizontal: space.xl, gap: space.s, flexDirection: 'row', alignItems: 'center', boxShadow: '0 8px 24px rgba(10, 12, 30, 0.28)' },
});
