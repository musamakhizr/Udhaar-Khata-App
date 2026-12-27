import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { radius } from '../theme';
import { Button } from './Button';
import { Text } from './Text';

const VISIBLE_MS = 6000;

type Props = { message: string; onUndo: () => void; onExpire: () => void };

/** Removing is one tap, so a slip must be one tap to repair. Give it a new `key` for each removal. */
export function UndoBar({ message, onUndo, onExpire }: Props) {
  useEffect(() => {
    const timer = setTimeout(onExpire, VISIBLE_MS);
    return () => clearTimeout(timer);
    // Runs once per bar: a re-render of the screen must not restart the countdown.
  }, []);
  return (
    <View accessibilityLiveRegion="polite" style={styles.bar}>
      <Text style={styles.text}>{message}</Text>
      <Button label="Undo" small onPress={onUndo} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
    maxWidth: 444,
    backgroundColor: '#1b1b1f',
    borderRadius: radius.control,
    padding: 10,
    paddingLeft: 16,
    boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
  },
  text: { flex: 1, color: '#fff' },
});
