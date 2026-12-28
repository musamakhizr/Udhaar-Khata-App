import { chartColors, contrast, makeColors, mix, readable, SYMBOL_CONTRAST, TEXT_CONTRAST, type Brand } from '../theme/colors';

test('mixes and compares colours', () => {
  expect(mix('#000000', '#ffffff', 0.5)).toBe('#808080');
  expect(contrast('#000000', '#ffffff')).toBeCloseTo(21);
  expect(() => mix('red', '#ffffff', 0)).toThrow('not a colour');
});

test('changes a colour only when it is hard to read', () => {
  expect(readable('#1f2a5c', ['#ffffff'])).toBe('#1f2a5c');
  expect(contrast(readable('#ffd23f', ['#ffffff']), '#ffffff')).toBeGreaterThanOrEqual(TEXT_CONTRAST);
});

// Very light, very dark, very bright and grey: a brand cannot break the readability.
const brands: Brand[] = [
  { name: 'Navy', hero: '#1f2a5c', accent: '#7ee0ff', link: '#2b4bc9' },
  { name: 'Yellow', hero: '#ffefb8', accent: '#5b3df5', link: '#5b3df5' },
  { name: 'Pink', hero: '#e0186c', accent: '#e0186c', link: '#e0186c' },
  { name: 'Lime', hero: '#17191d', accent: '#c6f94d', link: '#c6f94d' },
  { name: 'Grey', hero: '#808080', accent: '#808080', link: '#808080' },
  { name: 'White', hero: '#ffffff', accent: '#ffffff', link: '#ffffff' },
  { name: 'Black', hero: '#000000', accent: '#000000', link: '#000000' },
];

describe.each(brands)('$name', (brand) => {
  test.each(['light', 'dark'] as const)('is readable in the %s theme', (scheme) => {
    const c = makeColors(brand, scheme);
    const pairs: [string, string][] = [
      ...[c.background, c.card, c.raised, c.soft].flatMap((on): [string, string][] => [[c.ink, on], [c.mute, on], [c.link, on]]),
      [c.onHero, c.hero],
      [c.onHero, c.heroSoft],
      [c.onHeroMute, c.hero],
      [c.onHeroMute, c.heroSoft],
      [c.onAccent, c.accent],
      [c.onHeroButton, c.heroButton],
      [c.good, c.goodSoft],
      [c.bad, c.badSoft],
      [c.warn, c.warnSoft],
      ...[c.background, c.card, c.raised, c.soft].flatMap((on): [string, string][] => [[c.good, on], [c.bad, on], [c.warn, on]]),
      [c.link, c.linkSoft],
    ];
    for (const [text, on] of pairs) expect(contrast(text, on)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    expect(contrast(c.heroButton, c.hero)).toBeGreaterThanOrEqual(1.9);
    for (const color of chartColors(brand, scheme)) expect(contrast(color, c.card)).toBeGreaterThanOrEqual(SYMBOL_CONTRAST);
  });
});
