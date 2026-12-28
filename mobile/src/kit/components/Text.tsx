import { Text as NativeText, type TextProps as NativeTextProps } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { type } from '../theme/tokens';

export type TextProps = NativeTextProps & {
  variant?: keyof typeof type;
  /** Quieter text for details. */
  mute?: boolean;
  color?: string;
};

/** Letters grow with the setting of the phone, up to a size that still fits the screens. */
export function Text({ variant = 'body', mute, color, style, ...rest }: TextProps) {
  const { colors } = useTheme();
  return <NativeText maxFontSizeMultiplier={1.6} {...rest} style={[type[variant], { color: color ?? (mute ? colors.mute : colors.ink) }, style]} />;
}
