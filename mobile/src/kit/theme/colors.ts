/** What makes one app look different from the others. Everything else is calculated from it. */
export type Brand = {
  name: string;
  /** The large coloured area at the top of a screen. */
  hero: string;
  /** The main button. */
  accent: string;
  /** The hue of links, charts and chosen options. */
  link: string;
};

export type Scheme = 'light' | 'dark';

export type Colors = ReturnType<typeof makeColors>;

const WHITE = '#ffffff';
const BLACK = '#000000';
/** WCAG AA for normal text, and for large text and symbols. */
export const TEXT_CONTRAST = 4.5;
export const SYMBOL_CONTRAST = 3;

function channels(hex: string): [number, number, number] {
  const value = parseInt(hex.slice(1), 16);
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`"${hex}" is not a colour like #1f2a5c`);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** `part` 0 gives `from`, 1 gives `to`. */
export function mix(from: string, to: string, part: number): string {
  const [a, b] = [channels(from), channels(to)];
  return `#${a.map((value, index) => Math.round(value + (b[index]! - value) * part).toString(16).padStart(2, '0')).join('')}`;
}

function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((value) => {
    const part = value / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Moves a colour towards black or white, only as far as it takes to be readable on all the backgrounds. */
export function readable(color: string, on: string[], least = TEXT_CONTRAST): string {
  const worst = (candidate: string) => Math.min(...on.map((background) => contrast(candidate, background)));
  const target = worst(BLACK) >= worst(WHITE) ? BLACK : WHITE;
  for (let step = 0; step < 20; step++) {
    const candidate = mix(color, target, step / 20);
    if (worst(candidate) >= least) return candidate;
  }
  return target;
}

export function makeColors(brand: Brand, scheme: Scheme) {
  const dark = scheme === 'dark';
  const background = dark ? mix(brand.link, '#0b0c10', 0.93) : mix(brand.link, WHITE, 0.95);
  const card = dark ? mix(brand.link, '#17191f', 0.92) : WHITE;
  const soft = dark ? mix(brand.link, '#23262e', 0.88) : mix(brand.link, WHITE, 0.92);
  const raised = dark ? mix(card, WHITE, 0.03) : WHITE;
  const linkSoft = mix(brand.link, card, dark ? 0.78 : 0.86);
  const surfaces = [background, card, soft, raised];
  const ink = readable(mix(brand.link, dark ? '#f4f5f8' : '#12141c', 0.88), surfaces, 12);

  // In the dark the large area keeps its hue but does not shine. A pale colour would only turn grey, so the link gives the hue.
  const pale = contrast(WHITE, brand.hero) < SYMBOL_CONTRAST;
  const hero = dark ? mix(pale ? brand.link : brand.hero, '#101217', 0.68) : brand.hero;
  const onHero = readable(contrast(WHITE, hero) >= TEXT_CONTRAST ? WHITE : mix(brand.link, '#12141c', 0.8), [hero], 7);
  // Controls on this area move towards the text only when enough contrast is left.
  const heroSoft = contrast(onHero, hero) > 9 ? mix(hero, onHero, 0.12) : mix(hero, onHero === WHITE ? BLACK : WHITE, 0.14);

  // Some brands have a main button in the colour of the large area. There it turns around, or nobody would see it.
  const accentOnHero = contrast(brand.accent, hero) >= 1.9;
  const onAccent = readable(contrast(WHITE, brand.accent) >= TEXT_CONTRAST ? WHITE : '#14161f', [brand.accent]);

  const tone = (color: string) => {
    const quiet = mix(color, card, dark ? 0.8 : 0.88);
    return { color: readable(color, [...surfaces, quiet]), quiet };
  };
  const [good, bad, warn] = [tone('#128a4f'), tone('#cc2b32'), tone('#a86400')];

  return {
    background,
    card,
    /** Sheets and dialogs. */
    raised,
    /** Quiet buttons and input fields. */
    soft,
    line: mix(soft, ink, 0.1),
    ink,
    mute: readable(mix(ink, background, 0.38), surfaces),
    hero,
    onHero,
    onHeroMute: readable(mix(onHero, hero, 0.25), [hero, heroSoft]),
    heroSoft,
    /** The main button on the large area. */
    heroButton: accentOnHero ? brand.accent : onHero,
    onHeroButton: accentOnHero ? onAccent : readable(hero, [onHero]),
    accent: brand.accent,
    onAccent,
    link: readable(brand.link, [...surfaces, linkSoft]),
    /** Behind a chosen option or a symbol. */
    linkSoft,
    good: good.color,
    goodSoft: good.quiet,
    bad: bad.color,
    badSoft: bad.quiet,
    warn: warn.color,
    warnSoft: warn.quiet,
    /** Behind sheets and dialogs. */
    scrim: 'rgba(8, 10, 16, 0.55)',
  };
}

/** Colours for the parts of a chart, clearly different from each other. */
export function chartColors(brand: Brand, scheme: Scheme): string[] {
  const { card } = makeColors(brand, scheme);
  const link = readable(brand.link, [card], SYMBOL_CONTRAST);
  return [link, '#e4572e', '#d99a00', '#2a9d6f', '#8e5bd0', '#3f88c5', '#8a8f9c'].map((color) => readable(color, [card], SYMBOL_CONTRAST));
}
