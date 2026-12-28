import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated';

import { ChevronDown, CircleAlert, type LucideIcon } from '../icons';
import { useTheme } from '../theme/ThemeProvider';
import { motion, space, TOUCH } from '../theme/tokens';
import { Button } from './Button';
import { IconTile } from './List';
import { Text } from './Text';

type StateProps = { icon: LucideIcon; title: string; text: string; action?: { label: string; onPress: () => void } };

/** Nothing here yet: says what belongs here and offers the first step. */
export function EmptyState({ icon, title, text, action }: StateProps) {
  return (
    <View style={styles.state}>
      <IconTile icon={icon} size={72} />
      <Text variant="heading" style={styles.center}>{title}</Text>
      <Text mute style={styles.center}>{text}</Text>
      {action ? <Button label={action.label} onPress={action.onPress} style={{ marginTop: space.s }} /> : null}
    </View>
  );
}

/** Something went wrong: says what, and offers a way out. */
export function ErrorState({ title = 'That did not work', text, onRetry }: { title?: string; text: string; onRetry?: () => void }) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="alert" style={styles.state}>
      <IconTile icon={CircleAlert} size={72} color={colors.bad} back={colors.badSoft} />
      <Text variant="heading" style={styles.center}>{title}</Text>
      <Text mute style={styles.center}>{text}</Text>
      {onRetry ? <Button kind="quiet" label="Try again" onPress={onRetry} /> : null}
    </View>
  );
}

/** Details that not everybody needs. A tap opens them. */
export function Collapsible({ title, children, startOpen = false }: { title: string; children: ReactNode; startOpen?: boolean }) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(startOpen);
  const height = useSharedValue(0);
  const shown = useDerivedValue(() => withTiming(open ? 1 : 0, { duration: motion.normal }), [open]);
  const body = useAnimatedStyle(() => ({ height: height.value * shown.value, opacity: shown.value }));
  const arrow = useAnimatedStyle(() => ({ transform: [{ rotate: `${shown.value * 180}deg` }] }));
  return (
    <View>
      <Pressable accessibilityRole="button" accessibilityLabel={title} aria-expanded={open} onPress={() => setOpen(!open)} style={styles.toggle}>
        <Text variant="strong" style={{ flex: 1 }}>{title}</Text>
        <Animated.View style={arrow}>
          <ChevronDown size={20} color={colors.mute} />
        </Animated.View>
      </Pressable>
      <Animated.View aria-hidden={!open} importantForAccessibility={open ? 'auto' : 'no-hide-descendants'} accessibilityElementsHidden={!open} pointerEvents={open ? 'auto' : 'none'} style={[{ overflow: 'hidden' }, body]}>
        <View
          onLayout={(event) => {
            height.value = event.nativeEvent.layout.height;
          }}
          style={styles.measured}
        >
          {children}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  state: { alignItems: 'center', gap: space.s, paddingVertical: space.xl, paddingHorizontal: space.l },
  center: { textAlign: 'center' },
  toggle: { minHeight: TOUCH, flexDirection: 'row', alignItems: 'center', gap: space.s },
  measured: { position: 'absolute', left: 0, right: 0, top: 0, gap: space.s, paddingTop: space.s, paddingBottom: space.xs },
});
