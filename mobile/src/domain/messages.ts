import { dayTitle, type Day } from '../kit/logic/calendar';
import { balanceOf, type Account } from './khata';
import { formatRupees } from './money';

const sign = (shop: string) => (shop.trim() ? `\n${shop.trim()}` : '');

/** A polite message for someone who owes you. */
export function reminderMessage({ person, balance }: Pick<Account, 'person' | 'balance'>, shop: string): string {
  return `Assalam o alaikum ${person.name}! A small reminder about ${formatRupees(balance)}. Please send it when it is easy for you. Thank you!${sign(shop)}`;
}

/** Longer lists are hard to read in a chat. */
const MOST_LINES = 15;

/** The khata as the other person reads it: what they took and what they paid. */
export function statementMessage({ person, entries, balance }: Account, today: Day, shop: string): string {
  const shown = entries.slice(0, MOST_LINES).reverse();
  const older = balanceOf(entries.slice(MOST_LINES));
  const lines = shown.map(({ day, direction, amount, note }) => `${dayTitle(day)}: ${direction === 'gave' ? 'you took' : 'you paid'} ${formatRupees(amount)}${note ? ` (${note})` : ''}`);
  if (entries.length > MOST_LINES) lines.unshift(`Before: ${balanceWords(older)}`);
  return [`Khata of ${person.name}, ${dayTitle(today)}`, '', ...lines, '', `Now: ${balanceWords(balance)}`].join('\n') + sign(shop);
}

function balanceWords(balance: number): string {
  if (balance === 0) return 'nothing is open';
  return balance > 0 ? `${formatRupees(balance)} to pay` : `${formatRupees(-balance)} for you`;
}

/** The number as WhatsApp wants it, with the country and only digits. Numbers without a country are Pakistani. Empty when it cannot be right. */
export function whatsappNumber(text: string): string {
  const international = /^\s*(\+|00)/.test(text);
  const digits = text.replace(/[\s()+.-]/g, '').replace(/^00/, '');
  if (!/^\d+$/.test(digits)) return '';
  if (international) return digits.length >= 8 && digits.length <= 15 ? digits : '';
  if (/^03\d{9}$/.test(digits)) return `92${digits.slice(1)}`;
  if (/^3\d{9}$/.test(digits)) return `92${digits}`;
  return /^923\d{9}$/.test(digits) ? digits : '';
}
