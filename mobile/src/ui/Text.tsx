import { Text as NativeText, type TextProps as NativeTextProps } from 'react-native';

import { colors, fonts } from '../theme';

const sizes = {
  huge: { fontSize: 42, lineHeight: 48, letterSpacing: -1.4, fontFamily: fonts.heavy },
  title: { fontSize: 27, lineHeight: 32, letterSpacing: -0.6, fontFamily: fonts.heavy },
  heading: { fontSize: 19, lineHeight: 25, fontFamily: fonts.heavy },
  strong: { fontSize: 17, lineHeight: 23, fontFamily: fonts.heavy },
  body: { fontSize: 17, lineHeight: 23, fontFamily: fonts.medium },
  small: { fontSize: 15, lineHeight: 20, fontFamily: fonts.medium, color: colors.mute },
};

type Props = NativeTextProps & { variant?: keyof typeof sizes };

export function Text({ variant = 'body', style, ...rest }: Props) {
  return <NativeText {...rest} style={[{ color: colors.ink }, sizes[variant], style]} />;
}
