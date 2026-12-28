import { useRouter } from 'expo-router';
import ArrowDownLeft from 'lucide-react-native/icons/arrow-down-left';
import ArrowUpRight from 'lucide-react-native/icons/arrow-up-right';
import ChartColumn from 'lucide-react-native/icons/chart-column';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { monthsUpTo, waitingLong } from '../domain/history';
import { sortAccounts } from '../domain/khata';
import { reminderMessage } from '../domain/messages';
import { formatRupees, shortAmount } from '../domain/money';
import { Button, IconButton } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { BarChart } from '../kit/components/Charts';
import { Avatar, ListRow } from '../kit/components/List';
import { Meter } from '../kit/components/Progress';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { ChevronLeft, ChevronRight, type LucideIcon } from '../kit/icons';
import { monthTitle, shiftMonth } from '../kit/logic/calendar';
import { useTheme } from '../kit/theme/ThemeProvider';
import { radius, space } from '../kit/theme/tokens';
import { useKhata } from './useKhata';
import { useSendMessage } from './useSendMessage';

const MONTHS = 6;
const LARGEST = 4;

export function OverviewScreen() {
  const router = useRouter();
  const send = useSendMessage();
  const { colors } = useTheme();
  const { accounts, shop, today } = useKhata();
  const [month, setMonth] = useState(shiftMonth(today, 0));

  const days = accounts.flatMap(({ entries }) => entries.map(({ day }) => day));
  if (!days.length) {
    return (
      <Screen title="Overview">
        <EmptyState icon={ChartColumn} title="No numbers yet" text="After the first entries you see here what you gave and got in each month." action={{ label: 'Go to the khata', onPress: () => router.navigate('/') }} />
      </Screen>
    );
  }

  const first = shiftMonth(days.reduce((a, b) => (a < b ? a : b)), 0);
  const months = monthsUpTo(accounts, month, MONTHS);
  const shown = months.at(-1)!;
  const debtors = sortAccounts(accounts.filter(({ balance }) => balance > 0), 'largest');
  const owed = debtors.reduce((sum, { balance }) => sum + balance, 0);
  const waiting = waitingLong(accounts, today);

  return (
    <Screen
      title="Overview"
      hero={
        <View style={{ gap: space.m }}>
          <View style={styles.month}>
            <IconButton icon={ChevronLeft} label="Earlier month" on="hero" disabled={month <= first} onPress={() => setMonth(shiftMonth(month, -1))} />
            <Text variant="strong" color={colors.onHero} accessibilityLiveRegion="polite" style={styles.monthName}>{monthTitle(month)}</Text>
            <IconButton icon={ChevronRight} label="Later month" on="hero" disabled={shiftMonth(month, 1) > today} onPress={() => setMonth(shiftMonth(month, 1))} />
          </View>
          <View style={styles.sums}>
            <Sum testID="month-gave" icon={ArrowUpRight} label="You gave" amount={shown.gave} />
            <Sum testID="month-got" icon={ArrowDownLeft} label="You got" amount={shown.got} />
          </View>
        </View>
      }
    >
      <Card title="What people owe you">
        <Text variant="small" mute>At the end of each month</Text>
        <BarChart
          label="What people owe you at the end of each month"
          format={shortAmount}
          bars={months.map((item) => ({ label: monthTitle(item.month).slice(0, 3), value: item.owedToYou, strong: item.month === month }))}
        />
      </Card>

      {waiting.length ? (
        <Card title="Time for a reminder">
          <Text variant="small" mute>Nothing came back for a month or longer</Text>
          {waiting.map(({ account, days: count }) => (
            <ListRow
              key={account.person.id}
              leading={<Avatar name={account.person.name} />}
              title={account.person.name}
              detail={`${formatRupees(account.balance)}, ${count} days`}
              trailing={<Button small kind="quiet" label="Remind" accessibilityLabel={`Remind ${account.person.name}`} onPress={() => send(reminderMessage(account, shop), account.person.phone)} />}
            />
          ))}
        </Card>
      ) : null}

      {debtors.length ? (
        <Card title="Largest amounts today" style={{ gap: space.l }}>
          {debtors.slice(0, LARGEST).map(({ person, balance }) => (
            <View key={person.id} style={{ gap: 6 }}>
              <View style={styles.line}>
                <Text variant="strong" numberOfLines={1} style={{ flex: 1 }}>{person.name}</Text>
                <Text variant="small" mute>{`${formatRupees(balance)}, ${Math.round((balance / owed) * 100)}%`}</Text>
              </View>
              <Meter label={`Part of ${person.name}`} value={balance} limit={owed} color={colors.link} />
            </View>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}

function Sum({ icon: Icon, label, amount, testID }: { icon: LucideIcon; label: string; amount: number; testID: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.sum, { backgroundColor: colors.heroSoft }]}>
      <View style={styles.label}>
        <Icon size={16} color={colors.onHeroMute} strokeWidth={2.6} />
        <Text variant="small" color={colors.onHeroMute}>{label}</Text>
      </View>
      <Text testID={testID} variant="heading" color={colors.onHero} adjustsFontSizeToFit numberOfLines={1}>{formatRupees(amount)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  month: { flexDirection: 'row', alignItems: 'center' },
  monthName: { flex: 1, textAlign: 'center' },
  sums: { flexDirection: 'row', gap: space.s },
  sum: { flex: 1, borderRadius: radius.l, padding: space.m, gap: space.xs },
  label: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.s },
});
