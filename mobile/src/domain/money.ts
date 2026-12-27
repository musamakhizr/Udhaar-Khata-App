/** Shows an amount in whole rupees: 17550 becomes "Rs 17,550". */
export function formatRupees(amount: number): string {
  const rounded = Math.round(amount);
  const digits = String(Math.abs(rounded)).replace(/\B(?=(\d{3})+$)/g, ',');
  return `${rounded < 0 ? '-' : ''}Rs ${digits}`;
}
