/** Reads a typed number. Letters, minus numbers and empty text count as zero. "1,500" is 1500. */
export function parseAmount(text: string): number {
  const value = Number(text.replace(/,/g, '').trim());
  return Number.isFinite(value) && value > 0 ? value : 0;
}
