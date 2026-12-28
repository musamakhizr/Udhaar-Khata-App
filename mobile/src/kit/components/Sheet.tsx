import { useEffect, useRef, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, GestureHandlerRootView, usePanGesture } from 'react-native-gesture-handler';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { X } from '../icons';
import { useTheme } from '../theme/ThemeProvider';
import { MAX_WIDTH, motion, radius, space } from '../theme/tokens';
import { IconButton } from './Button';
import { Text } from './Text';

type Props = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Stays visible at the bottom while the content scrolls, usually the main button. */
  footer?: ReactNode;
};

/** Pulled down this far, or this fast, the sheet closes. */
const CLOSE_DISTANCE = 110;
const CLOSE_SPEED = 900;

/**
 * A panel from the bottom for one short task. It closes with the button, the back key, a tap outside or a pull.
 * Do not open a dialog of `useConfirm` while a sheet is open: iOS shows only one of them.
 */
export function Sheet({ open, title, onClose, children, footer }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [mounted, setMounted] = useState(open);
  const height = useSharedValue(window.height);
  const shown = useSharedValue(0);
  const pulled = useSharedValue(0);

  if (open && !mounted) setMounted(true);

  // While it slides away it still shows what it showed before.
  const last = useRef({ title, children, footer });
  useEffect(() => {
    if (open) last.current = { title, children, footer };
  });
  const content = open ? { title, children, footer } : last.current;

  useEffect(() => {
    if (open) {
      pulled.value = 0;
      shown.value = withTiming(1, { duration: motion.normal + 60, easing: Easing.out(Easing.cubic) });
    } else {
      shown.value = withTiming(0, { duration: motion.normal, easing: Easing.in(Easing.cubic) }, (finished) => {
        if (finished) scheduleOnRN(setMounted, false);
      });
    }
  }, [open, shown, pulled]);

  const pull = usePanGesture({
    activeOffsetY: 8,
    onUpdate: (event) => {
      pulled.value = Math.max(0, event.translationY);
    },
    onDeactivate: (event) => {
      if (event.translationY > CLOSE_DISTANCE || event.velocityY > CLOSE_SPEED) scheduleOnRN(onClose);
      else pulled.value = withSpring(0, motion.spring);
    },
  });

  const panel = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - shown.value) * height.value + pulled.value }] }));
  const scrim = useAnimatedStyle(() => ({ opacity: shown.value * (1 - Math.min(0.7, pulled.value / 600)) }));

  if (!mounted) return null;
  return (
    <Modal transparent visible statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={onClose}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }, scrim]}>
          <Pressable accessible={false} aria-hidden tabIndex={-1} onPress={onClose} style={{ flex: 1 }} />
        </Animated.View>
        <KeyboardAvoidingView behavior="padding" pointerEvents="box-none" style={styles.bottom}>
          <Animated.View
            // A second tap while it leaves must not save twice.
            pointerEvents={open ? 'auto' : 'none'}
            accessibilityViewIsModal
            aria-label={content.title}
            role="dialog"
            onLayout={(event) => {
              height.value = event.nativeEvent.layout.height;
            }}
            style={[styles.panel, { backgroundColor: colors.raised, maxHeight: window.height - insets.top - 24 }, panel]}
          >
            <GestureDetector gesture={pull}>
              <View collapsable={false} style={styles.head}>
                <View style={[styles.grip, { backgroundColor: colors.line }]} />
                <View style={styles.titleRow}>
                  <Text variant="heading" accessibilityRole="header" style={{ flex: 1 }}>{content.title}</Text>
                  <IconButton icon={X} label="Close" onPress={onClose} />
                </View>
              </View>
            </GestureDetector>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              style={{ flexGrow: 0, flexShrink: 1 }}
              contentContainerStyle={[styles.content, { paddingBottom: content.footer ? space.m : insets.bottom + space.xl }]}
            >
              {content.children}
            </ScrollView>
            {content.footer ? <View style={[styles.footer, { paddingBottom: insets.bottom + space.l }]}>{content.footer}</View> : null}
          </Animated.View>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  bottom: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  panel: { width: '100%', maxWidth: MAX_WIDTH, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, overflow: 'hidden' },
  head: { paddingHorizontal: space.l, paddingTop: space.s, paddingBottom: space.s, gap: space.s },
  grip: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  content: { paddingHorizontal: space.l, paddingTop: space.xs, gap: space.l },
  footer: { paddingHorizontal: space.l, paddingTop: space.s },
});
