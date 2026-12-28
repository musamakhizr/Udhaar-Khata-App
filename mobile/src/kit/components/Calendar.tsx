import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInLeft, FadeInRight } from 'react-native-reanimated';

import { haptics } from '../haptics';
import { CalendarDays, ChevronLeft, ChevronRight } from '../icons';
import { dayTitle, monthTitle, monthWeeks, shiftDays, shiftMonth, WEEKDAYS, type Day } from '../logic/calendar';
import { useTheme } from '../theme/ThemeProvider';
import { motion, radius, space } from '../theme/tokens';
import { IconButton } from './Button';
import { Chips } from './Choices';
import { Press } from './Press';
import { Sheet } from './Sheet';
import { Text } from './Text';

type CalendarProps = {
  value: Day | null;
  today: Day;
  min?: Day;
  max?: Day;
  /** Days with a small dot, for example days with an entry. */
  marked?: Set<Day>;
  onChange: (day: Day) => void;
};

/** One month. The arrows turn the page, and the new month comes from that side. */
export function Calendar({ value, today, min, max, marked, onChange }: CalendarProps) {
  const { colors } = useTheme();
  const [month, setMonth] = useState(shiftMonth(value ?? today, 0));
  const [direction, setDirection] = useState<1 | -1>(1);

  function turn(by: 1 | -1) {
    setDirection(by);
    setMonth(shiftMonth(month, by));
  }

  return (
    <View style={{ gap: space.s }}>
      <View style={styles.head}>
        <IconButton icon={ChevronLeft} label="Earlier month" disabled={Boolean(min && month <= min)} onPress={() => turn(-1)} />
        <Text variant="strong" accessibilityLiveRegion="polite" style={styles.month}>{monthTitle(month)}</Text>
        <IconButton icon={ChevronRight} label="Later month" disabled={Boolean(max && shiftMonth(month, 1) > max)} onPress={() => turn(1)} />
      </View>
      <View style={styles.week}>
        {WEEKDAYS.map((name) => (
          <Text key={name} variant="tiny" mute style={styles.weekday}>{name}</Text>
        ))}
      </View>
      <Animated.View key={month} entering={(direction === 1 ? FadeInRight : FadeInLeft).duration(motion.normal)}>
        {monthWeeks(month).map((week, index) => (
          <View key={index} style={styles.week}>
            {week.map((day, place) => {
              if (!day) return <View key={place} style={styles.day} />;
              const chosen = day === value;
              const closed = Boolean((min && day < min) || (max && day > max));
              return (
                <Pressable
                  key={place}
                  accessibilityRole="button"
                  accessibilityLabel={dayTitle(day)}
                  aria-selected={chosen}
                  disabled={closed}
                  onPress={() => {
                    haptics.choose();
                    onChange(day);
                  }}
                  style={styles.day}
                >
                  <View style={[styles.circle, chosen && { backgroundColor: colors.link }, !chosen && day === today && { borderWidth: 1.5, borderColor: colors.link }]}>
                    <Text variant={chosen ? 'strong' : 'body'} color={chosen ? colors.card : colors.ink} style={closed && { opacity: 0.35 }}>{Number(day.slice(8))}</Text>
                    {marked?.has(day) ? <View style={[styles.dot, { backgroundColor: chosen ? colors.card : colors.link }]} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </Animated.View>
    </View>
  );
}

type DateFieldProps = Omit<CalendarProps, 'value' | 'marked'> & { label: string; value: Day };

/** A day in a form. It opens the calendar, and offers the days near today with one tap. */
export function DateField({ label, value, today, min, max, onChange }: DateFieldProps) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const near = [
    { value: shiftDays(today, -1), label: 'Yesterday' },
    { value: today, label: 'Today' },
    { value: shiftDays(today, 1), label: 'Tomorrow' },
  ].filter((option) => (!min || option.value >= min) && (!max || option.value <= max));

  function choose(day: Day) {
    onChange(day);
    setOpen(false);
  }

  return (
    <View style={{ gap: 6 }}>
      <Text variant="small" mute>{label}</Text>
      <Press accessibilityLabel={`${label}: ${dayTitle(value)}`} sink={0.985} onPress={() => setOpen(true)} style={[styles.field, { backgroundColor: colors.soft }]}>
        <CalendarDays size={19} color={colors.mute} />
        <Text style={{ flex: 1 }}>{value === today ? `Today, ${dayTitle(value)}` : dayTitle(value)}</Text>
      </Press>
      <Sheet open={open} title={label} onClose={() => setOpen(false)}>
        {near.length > 1 ? <Chips label="Quick choice" options={near} value={value} onChange={choose} /> : null}
        <Calendar value={value} today={today} min={min} max={max} onChange={choose} />
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center' },
  month: { flex: 1, textAlign: 'center' },
  week: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center' },
  day: { flex: 1, height: 46, alignItems: 'center', justifyContent: 'center' },
  circle: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', bottom: 5, width: 5, height: 5, borderRadius: 3 },
  field: { minHeight: 50, borderRadius: radius.m, paddingHorizontal: space.m, gap: space.s, flexDirection: 'row', alignItems: 'center' },
});
