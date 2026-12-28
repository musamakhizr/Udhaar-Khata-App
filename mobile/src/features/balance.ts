import { formatRupees } from '../domain/money';
import type { Colors } from '../kit/theme/colors';

export function balanceWords(name: string, balance: number): string {
  if (balance === 0) return `You and ${name} are settled`;
  return balance > 0 ? `${name} owes you` : `You owe ${name}`;
}

/** The sign says the same as the colour. */
export function signedRupees(balance: number): string {
  if (balance === 0) return formatRupees(0);
  return `${balance > 0 ? '+' : '−'} ${formatRupees(Math.abs(balance))}`;
}

export function balanceColor(balance: number, colors: Colors): string {
  if (balance === 0) return colors.mute;
  return balance > 0 ? colors.good : colors.bad;
}
