/** The upper end of a scale: a round number a little above the largest value. */
export function niceTop(value: number): number {
  if (!(value > 0)) return 1;
  const unit = 10 ** Math.floor(Math.log10(value));
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((candidate) => candidate * unit >= value * 0.999999);
  return (step ?? 10) * unit;
}

/** Where each part of a ring starts and how long it is, both as a part of the whole circle. */
export function donutParts(values: number[]): { from: number; part: number }[] {
  const safe = values.map((value) => Math.max(0, value));
  const sum = safe.reduce((a, b) => a + b, 0);
  let from = 0;
  return safe.map((value) => {
    const part = sum > 0 ? value / sum : 0;
    const slice = { from, part };
    from += part;
    return slice;
  });
}

/** Room for the thickness of the line at the upper and lower edge. */
const EDGE = 3;

function place(values: number[], top: number, width: number, height: number): string[] {
  return values.map((value, index) => {
    const x = values.length > 1 ? (index / (values.length - 1)) * width : 0;
    const y = height - EDGE - (Math.max(0, value) / top) * (height - 2 * EDGE);
    return `${Number(x.toFixed(1))} ${Number(y.toFixed(1))}`;
  });
}

export function linePath(values: number[], top: number, width: number, height: number): string {
  return `M${place(values, top, width, height).join('L')}`;
}

export function areaPath(values: number[], top: number, width: number, height: number): string {
  return `${linePath(values, top, width, height)}L${width} ${height}L0 ${height}Z`;
}
