/** Every distance, corner, letter size and time in the apps comes from here. */
export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 36 } as const;

export const radius = { s: 10, m: 14, l: 20, xl: 28, full: 999 } as const;

/** The font files are loaded in KitProvider under these names. */
export const fonts = { medium: 'Jakarta-SemiBold', heavy: 'Jakarta-ExtraBold' } as const;

export const type = {
  huge: { fontSize: 40, lineHeight: 46, letterSpacing: -1.2, fontFamily: fonts.heavy },
  title: { fontSize: 27, lineHeight: 33, letterSpacing: -0.6, fontFamily: fonts.heavy },
  heading: { fontSize: 19, lineHeight: 25, letterSpacing: -0.2, fontFamily: fonts.heavy },
  strong: { fontSize: 16, lineHeight: 22, fontFamily: fonts.heavy },
  body: { fontSize: 16, lineHeight: 23, fontFamily: fonts.medium },
  small: { fontSize: 14, lineHeight: 19, fontFamily: fonts.medium },
  tiny: { fontSize: 12, lineHeight: 16, fontFamily: fonts.medium },
} as const;

/** Motion explains a change. It is short, and the system setting "reduce motion" switches it off. */
export const motion = {
  fast: 140,
  normal: 240,
  slow: 480,
  spring: { damping: 22, stiffness: 260, mass: 0.9 },
} as const;

/** The smallest size a finger can hit safely. */
export const TOUCH = 44;

/** Content does not get wider than this on tablets and in browsers. */
export const MAX_WIDTH = 560;
