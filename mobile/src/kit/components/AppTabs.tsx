import type { Href } from 'expo-router';
import { TabList, Tabs, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentRef, Ref } from 'react';
import { Pressable, StyleSheet, View, type ViewProps } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { haptics } from '../haptics';
import type { LucideIcon } from '../icons';
import { useTheme } from '../theme/ThemeProvider';
import { MAX_WIDTH, motion, radius } from '../theme/tokens';
import { InsideTabs } from './Screen';
import { Text } from './Text';

export type AppTab = { name: string; href: Href; label: string; icon: LucideIcon };

/** The main places of an app. Three to five, always visible. */
export function AppTabs({ tabs }: { tabs: AppTab[] }) {
  return (
    <InsideTabs value>
      <Tabs>
        <TabSlot style={{ flex: 1 }} />
        <TabList asChild>
          <Bar>
            {tabs.map((tab) => (
              <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
                <TabButton label={tab.label} icon={tab.icon} />
              </TabTrigger>
            ))}
          </Bar>
        </TabList>
      </Tabs>
    </InsideTabs>
  );
}

function Bar({ children, style: _, ...rest }: ViewProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View {...rest} accessibilityRole="tablist" style={[styles.bar, { backgroundColor: colors.card, borderColor: colors.line, paddingBottom: Math.max(insets.bottom, 8) }]}>
      <View style={styles.row}>{children}</View>
    </View>
  );
}

function TabButton({ label, icon: Icon, isFocused, onPress, href: _, ref, ...rest }: TabTriggerSlotProps & { label: string; icon: LucideIcon }) {
  const { colors } = useTheme();
  const active = useDerivedValue(() => withSpring(isFocused ? 1 : 0, motion.spring), [isFocused]);
  const pill = useAnimatedStyle(() => ({ opacity: active.value, transform: [{ scaleX: 0.5 + active.value * 0.5 }] }));
  const color = isFocused ? colors.link : colors.mute;
  return (
    <Pressable
      {...rest}
      ref={ref as Ref<ComponentRef<typeof Pressable>>}
      accessibilityRole="tab"
      accessibilityLabel={label}
      aria-selected={Boolean(isFocused)}
      onPress={(event) => {
        if (!isFocused) haptics.choose();
        onPress?.(event);
      }}
      style={styles.tab}
    >
      <View style={styles.icon}>
        <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: radius.full, backgroundColor: colors.linkSoft }, pill]} />
        {/* In browsers a plain symbol would be painted under the area behind it. */}
        <View style={{ zIndex: 1 }}>
          <Icon size={21} color={color} strokeWidth={isFocused ? 2.6 : 2.1} />
        </View>
      </View>
      <Text variant="tiny" color={color} numberOfLines={1} maxFontSizeMultiplier={1.2}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 8 },
  row: { flexDirection: 'row', width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  tab: { flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', gap: 3 },
  icon: { width: 60, height: 30, alignItems: 'center', justifyContent: 'center' },
});
