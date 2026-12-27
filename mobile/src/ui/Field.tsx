import { useState } from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { colors, fonts, radius } from '../theme';

type Props = Omit<TextInputProps, 'accessibilityLabel'> & {
  /** Read aloud by screen readers. */
  label: string;
};

export function Field({ label, style, onFocus, onBlur, ...rest }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      placeholderTextColor={colors.mute}
      {...rest}
      accessibilityLabel={label}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      style={[styles.input, focused && { borderColor: colors.link }, style]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 48,
    minWidth: 0,
    borderRadius: radius.control,
    borderWidth: 2,
    borderColor: 'transparent',
    paddingHorizontal: 12,
    backgroundColor: colors.soft,
    color: colors.ink,
    fontFamily: fonts.medium,
    fontSize: 16,
    outlineWidth: 0,
  },
});
