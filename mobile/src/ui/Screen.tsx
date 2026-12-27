import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius } from '../theme';
import { Text } from './Text';

/** Room under the content, so the footer never covers the last button. */
const FOOTER_SPACE = 76;

type Props = {
  children: ReactNode;
  /** Shown above everything when something could not be saved or loaded. */
  problem?: string | null;
  /** Stays at the bottom of the screen while the content scrolls. */
  footer?: ReactNode;
};

export function Screen({ children, problem, footer }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        style={styles.fill}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 28 + (footer ? FOOTER_SPACE : 0) }]}
        keyboardShouldPersistTaps="handled"
      >
        {problem ? (
          <View accessibilityRole="alert" style={styles.problem}>
            <Text variant="strong" style={{ color: '#fff' }}>{problem}</Text>
          </View>
        ) : null}
        {children}
      </ScrollView>
      {footer ? <View style={[styles.footer, { bottom: insets.bottom + 16 }]}>{footer}</View> : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.background },
  content: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 18, gap: 14 },
  problem: { backgroundColor: '#b3261e', borderRadius: radius.control, padding: 14 },
  footer: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: 18 },
});
