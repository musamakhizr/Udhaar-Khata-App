import type { ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { haptics } from '../haptics';
import { motion } from '../theme/tokens';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type PressProps = Omit<PressableProps, 'style' | 'children'> & {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** How small it gets under the finger. Large areas need less. */
  sink?: number;
  silent?: boolean;
};

/** Everything that can be tapped: it sinks a little under the finger and gives a short tick. */
export function Press({ children, style, sink = 0.97, silent, disabled, onPress, onPressIn, onPressOut, ...rest }: PressProps) {
  const down = useSharedValue(0);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: 1 - down.value * (1 - sink) }], opacity: 1 - down.value * 0.12 }));
  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...rest}
      disabled={disabled}
      onPress={(event) => {
        if (!silent) haptics.tap();
        onPress?.(event);
      }}
      onPressIn={(event) => {
        down.value = withTiming(1, { duration: motion.fast / 2 });
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        down.value = withSpring(0, motion.spring);
        onPressOut?.(event);
      }}
      style={[style, disabled ? { opacity: 0.45 } : animated]}
    >
      {children}
    </AnimatedPressable>
  );
}
