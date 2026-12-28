import { Check, ChevronDown, Minus, Plus, type LucideIcon } from '../icons';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Switch, View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, withSpring, ZoomIn } from 'react-native-reanimated';

import { haptics } from '../haptics';
import { useTheme } from '../theme/ThemeProvider';
import { motion, radius, space, TOUCH } from '../theme/tokens';
import { IconButton } from './Button';
import { Press } from './Press';
import { Sheet } from './Sheet';
import { Text } from './Text';

export type Option<Value> = { value: Value; label: string; icon?: LucideIcon; detail?: string };

type OneOf<Value> = {
  /** Read aloud by screen readers. */
  label: string;
  options: Option<Value>[];
  value: Value;
  onChange: (value: Value) => void;
};

/** Two to four short choices. The marked area slides to the new one. */
export function Segments<Value extends string | number>({ label, options, value, onChange }: OneOf<Value>) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const index = Math.max(0, options.findIndex((option) => option.value === value));
  const part = Math.max(0, width - 8) / options.length;
  const left = useDerivedValue(() => withSpring(index * part, motion.spring), [index, part]);
  const marker = useAnimatedStyle(() => ({ transform: [{ translateX: left.value }] }));
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
      style={[styles.segments, { backgroundColor: colors.soft }]}
    >
      {width ? <Animated.View style={[styles.marker, { width: part, backgroundColor: colors.accent }, marker]} /> : null}
      {options.map((option) => {
        const chosen = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            aria-checked={chosen}
            hitSlop={2}
            onPress={() => {
              haptics.choose();
              onChange(option.value);
            }}
            style={styles.segment}
          >
            <Text variant="strong" numberOfLines={1} color={chosen ? colors.onAccent : colors.mute} style={styles.chipText}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Up to about ten choices, all of them visible. */
export function Chips<Value extends string | number>({ label, options, value, onChange }: Omit<OneOf<Value>, 'value'> & { value: Value | null }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.chips}>
      {options.map((option) => (
        <Chip key={option.value} role="radio" option={option} chosen={option.value === value} onPress={() => onChange(option.value)} />
      ))}
    </View>
  );
}

/** Several of them can be chosen. */
export function MultiChips<Value extends string | number>({
  label,
  options,
  values,
  onChange,
}: {
  label: string;
  options: Option<Value>[];
  values: Value[];
  onChange: (values: Value[]) => void;
}) {
  return (
    <View accessibilityLabel={label} style={styles.chips}>
      {options.map((option) => {
        const chosen = values.includes(option.value);
        return (
          <Chip
            key={option.value}
            role="checkbox"
            option={option}
            chosen={chosen}
            onPress={() => onChange(chosen ? values.filter((value) => value !== option.value) : [...values, option.value])}
          />
        );
      })}
    </View>
  );
}

function Chip({ option, chosen, role, onPress }: { option: Option<string | number>; chosen: boolean; role: 'radio' | 'checkbox'; onPress: () => void }) {
  const { colors } = useTheme();
  const Icon = role === 'checkbox' && chosen ? Check : option.icon;
  const color = chosen ? colors.card : colors.ink;
  return (
    <Press
      accessibilityRole={role}
      accessibilityLabel={option.label}
      aria-checked={chosen}
      hitSlop={2}
      onPress={onPress}
      style={[styles.chip, { backgroundColor: chosen ? colors.ink : colors.soft }]}
    >
      {Icon ? <Icon size={16} color={color} strokeWidth={2.4} /> : null}
      <Text variant="strong" color={color} style={styles.chipText}>{option.label}</Text>
    </Press>
  );
}

/** Many choices: they open in a sheet. */
export function Select<Value extends string | number>({ label, options, value, onChange, placeholder = 'Choose' }: Omit<OneOf<Value>, 'value'> & { value: Value | null; placeholder?: string }) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const chosen = options.find((option) => option.value === value);
  return (
    <View style={{ gap: 6 }}>
      <Text variant="small" mute>{label}</Text>
      <Press accessibilityLabel={`${label}: ${chosen?.label ?? placeholder}`} onPress={() => setOpen(true)} sink={0.985} style={[styles.select, { backgroundColor: colors.soft }]}>
        {chosen?.icon ? <chosen.icon size={19} color={colors.ink} /> : null}
        <Text style={{ flex: 1 }} mute={!chosen}>{chosen?.label ?? placeholder}</Text>
        <ChevronDown size={19} color={colors.mute} />
      </Press>
      <Sheet open={open} title={label} onClose={() => setOpen(false)}>
        <View accessibilityRole="radiogroup" accessibilityLabel={label}>
          {options.map((option) => (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              aria-checked={option.value === value}
              onPress={() => {
                haptics.choose();
                onChange(option.value);
                setOpen(false);
              }}
              style={[styles.line, { borderColor: colors.line }]}
            >
              {option.icon ? <option.icon size={20} color={colors.ink} /> : null}
              <View style={{ flex: 1 }}>
                <Text variant="strong">{option.label}</Text>
                {option.detail ? <Text variant="small" mute>{option.detail}</Text> : null}
              </View>
              {option.value === value ? <Check size={20} color={colors.link} strokeWidth={3} /> : null}
            </Pressable>
          ))}
        </View>
      </Sheet>
    </View>
  );
}

type Toggle = { label: string; detail?: string; value: boolean; onChange: (value: boolean) => void };

export function SwitchRow({ label, detail, value, onChange }: Toggle) {
  const { colors } = useTheme();
  return (
    <View style={styles.toggle}>
      <View style={{ flex: 1 }}>
        <Text variant="strong">{label}</Text>
        {detail ? <Text variant="small" mute>{detail}</Text> : null}
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={(next) => {
          haptics.choose();
          onChange(next);
        }}
        trackColor={{ true: colors.link, false: colors.line }}
        thumbColor="#ffffff"
        {...(Platform.OS === 'web' ? { activeThumbColor: '#ffffff' } : null)}
      />
    </View>
  );
}

export function Checkbox({ label, detail, value, onChange }: Toggle) {
  const { colors } = useTheme();
  return (
    <Press accessibilityRole="checkbox" accessibilityLabel={label} aria-checked={value} onPress={() => onChange(!value)} sink={0.99} style={styles.toggle}>
      <View style={[styles.box, { borderColor: value ? colors.link : colors.mute, backgroundColor: value ? colors.link : 'transparent' }]}>
        {value ? (
          <Animated.View entering={ZoomIn.duration(motion.fast)}>
            <Check size={16} color={colors.card} strokeWidth={3.5} />
          </Animated.View>
        ) : null}
      </View>
      <View style={{ flex: 1 }}>
        <Text>{label}</Text>
        {detail ? <Text variant="small" mute>{detail}</Text> : null}
      </View>
    </Press>
  );
}

/** A small whole number, changed with two buttons. */
export function NumberStepper({ label, value, min = 0, max = 999, format = String, onChange }: { label: string; value: number; min?: number; max?: number; format?: (value: number) => string; onChange: (value: number) => void }) {
  return (
    <View style={styles.toggle}>
      <Text style={{ flex: 1 }}>{label}</Text>
      <IconButton icon={Minus} label={`${label}: less`} disabled={value <= min} onPress={() => onChange(Math.max(min, value - 1))} />
      <Text variant="strong" accessibilityLiveRegion="polite" style={styles.number}>{format(value)}</Text>
      <IconButton icon={Plus} label={`${label}: more`} disabled={value >= max} onPress={() => onChange(Math.min(max, value + 1))} />
    </View>
  );
}

const styles = StyleSheet.create({
  segments: { flexDirection: 'row', borderRadius: radius.m, padding: 4 },
  marker: { position: 'absolute', left: 4, top: 4, bottom: 4, borderRadius: radius.s },
  segment: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  chip: { minHeight: 40, borderRadius: radius.full, paddingHorizontal: 14, gap: 6, flexDirection: 'row', alignItems: 'center' },
  chipText: { fontSize: 14, lineHeight: 19 },
  select: { minHeight: 50, borderRadius: radius.m, paddingHorizontal: space.m, gap: space.s, flexDirection: 'row', alignItems: 'center' },
  line: { minHeight: 56, paddingVertical: space.s, gap: space.m, flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth },
  toggle: { minHeight: TOUCH, gap: space.m, flexDirection: 'row', alignItems: 'center' },
  box: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  number: { minWidth: 64, textAlign: 'center' },
});
