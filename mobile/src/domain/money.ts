/** Shows an amount in whole rupees: 17550 becomes "Rs 17,550". */
export function formatRupees(amount: number): string {
  const rounded = Math.round(amount);
  const digits = String(Math.abs(rounded)).replace(/\B(?=(\d{3})+$)/g, ',');
  return `${rounded < 0 ? '-' : ''}Rs ${digits}`;
}

/** For narrow places such as a chart: 8050 becomes "8.1k". */
export function shortAmount(amount: number): string {
  if (amount < 1000) return String(Math.round(amount));
  const [value, unit] = amount < 999_500 ? [amount / 1000, 'k'] : [amount / 1_000_000, 'm'];
  return `${value < 10 ? Number(value.toFixed(1)) : Math.round(value)}${unit}`;
}
