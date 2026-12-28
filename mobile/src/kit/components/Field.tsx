import { Search, X, type LucideIcon } from '../icons';
import { useState, type ComponentRef, type Ref } from 'react';
import { Pressable, StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { fonts, radius, space } from '../theme/tokens';
import { Text } from './Text';

type Props = Omit<TextInputProps, 'accessibilityLabel' | 'style'> & {
  label: string;
  /** Says what is wrong and how to put it right. */
  error?: string | null;
  hint?: string;
  icon?: LucideIcon;
  prefix?: string;
  suffix?: string;
  /** The label is only read aloud, for example in a search field. */
  hideLabel?: boolean;
  ref?: Ref<ComponentRef<typeof TextInput>>;
  style?: StyleProp<ViewStyle>;
};

export function Field({ label, error, hint, icon: Icon, prefix, suffix, hideLabel, ref, style, onFocus, onBlur, multiline, ...rest }: Props) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.field, style]}>
      {hideLabel ? null : <Text variant="small" mute>{label}</Text>}
      <View style={[styles.box, { backgroundColor: colors.soft, borderColor: error ? colors.bad : focused ? colors.link : 'transparent' }]}>
        {Icon ? <Icon size={19} color={colors.mute} /> : null}
        {prefix ? <Text variant="strong" mute>{prefix}</Text> : null}
        <TextInput
          ref={ref}
          placeholderTextColor={colors.mute}
          selectionColor={colors.link}
          maxFontSizeMultiplier={1.6}
          {...rest}
          multiline={multiline}
          accessibilityLabel={label}
          accessibilityHint={error ?? hint}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, multiline && styles.lines, { color: colors.ink }]}
        />
        {suffix ? <Text variant="strong" mute>{suffix}</Text> : null}
      </View>
      {error ? (
        <Text variant="small" color={colors.bad} accessibilityRole="alert">{error}</Text>
      ) : hint ? (
        <Text variant="small" mute>{hint}</Text>
      ) : null}
    </View>
  );
}

/** Finds something in a list while the person types. */
export function SearchField({ label, value, onChange }: { label: string; value: string; onChange: (text: string) => void }) {
  const { colors } = useTheme();
  return (
    <View>
      <Field label={label} hideLabel icon={Search} placeholder={label} value={value} onChangeText={onChange} autoCorrect={false} returnKeyType="search" />
      {value ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Clear the search" hitSlop={8} onPress={() => onChange('')} style={styles.clear}>
          <X size={18} color={colors.mute} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6, minWidth: 0 },
  box: { minHeight: 50, borderRadius: radius.m, borderWidth: 1.5, paddingHorizontal: space.m, gap: space.s, flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, minWidth: 0, paddingVertical: space.m, fontFamily: fonts.medium, fontSize: 16, outlineWidth: 0 },
  lines: { minHeight: 96, textAlignVertical: 'top' },
  clear: { position: 'absolute', right: 6, top: 5, width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
});
