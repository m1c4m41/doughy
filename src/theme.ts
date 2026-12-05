import { Platform } from 'react-native';

// Warm, cozy bakery palette: cream, cocoa, butter and strawberry pink.
export const C = {
  // water
  waterTop: '#FBE9CF',
  waterMid: '#F6DDB9',
  waterDeep: '#EFCFA3',
  sand: '#FBE8D1',
  sandDark: '#F3D5B1',
  // surfaces
  bg: '#FBF3E6',
  card: '#FFFFFF',
  cardSoft: '#FFF9F0',
  line: '#EFDFC8',
  // text
  ink: '#5A3E2B',
  inkSoft: '#8C6A52',
  inkFaint: '#BDA48E',
  // accents
  coral: '#FFB3C6',
  coralDeep: '#F58BA8',
  peach: '#FFD3B5',
  butter: '#FFEFA8',
  mint: '#BDE8CF',
  mintDeep: '#7FCBA4',
  sky: '#CFE3EF',
  skyDeep: '#7FA9C9',
  lilac: '#F6DCC0',
  lilacDeep: '#B9743E',
  danger: '#D9627F',
};

export const ENVELOPE_COLORS = [C.mint, C.peach, C.coral, C.butter, C.lilac, C.sky, '#C6EEF2', '#F6C6E3'];

export const FONT = Platform.select({
  web: '"Gaegu", "Comic Sans MS", ui-rounded, "SF Pro Rounded", system-ui, -apple-system, sans-serif',
  default: undefined,
}) as string | undefined;

export const R = { card: 22, pill: 999, input: 14 };

export const shadow = (opacity = 0.14) => ({ boxShadow: `0px 6px 18px rgba(110, 100, 170, ${opacity})` } as object);

export const EMOJI_CHOICES = [
  '🥬', '🍜', '🛍️', '🎈', '🎬', '🚌', '💊', '🏠', '💡', '📱', '📺', '🎵', '🐾', '☕', '🎁', '✈️',
  '🎓', '🚗', '🧴', '👗', '🎮', '📚', '💪', '🍰', '🌸', '⭐', '🛡️', '💻',
];
