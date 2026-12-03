import { Platform } from 'react-native';

// Soft pastel underwater palette.
export const C = {
  // water
  waterTop: '#D5F1F5',
  waterMid: '#C3DDF4',
  waterDeep: '#CFC8F2',
  sand: '#FBE8D1',
  sandDark: '#F3D5B1',
  // surfaces
  bg: '#EAF6F8',
  card: '#FFFFFF',
  cardSoft: '#F7FBFD',
  line: '#E3EBF2',
  // text
  ink: '#46466A',
  inkSoft: '#7B7B9D',
  inkFaint: '#A9A9C4',
  // accents
  coral: '#FFB3C6',
  coralDeep: '#F58BA8',
  peach: '#FFD3B5',
  butter: '#FFEFA8',
  mint: '#BDE8CF',
  mintDeep: '#7FCBA4',
  sky: '#B9D6F2',
  skyDeep: '#7FB1E3',
  lilac: '#D5CBF5',
  lilacDeep: '#A596DD',
  danger: '#E8708F',
};

export const ENVELOPE_COLORS = [C.mint, C.peach, C.coral, C.butter, C.lilac, C.sky, '#C6EEF2', '#F6C6E3'];

export const FONT = Platform.select({
  web: 'ui-rounded, "SF Pro Rounded", "Nunito", "Quicksand", system-ui, -apple-system, sans-serif',
  default: undefined,
}) as string | undefined;

export const R = { card: 22, pill: 999, input: 14 };

export const shadow = (opacity = 0.14) => ({ boxShadow: `0px 6px 18px rgba(110, 100, 170, ${opacity})` } as object);

export const EMOJI_CHOICES = [
  '🥬', '🍜', '🛍️', '🎈', '🎬', '🚌', '💊', '🏠', '💡', '📱', '📺', '🎵', '🐾', '☕', '🎁', '✈️',
  '🎓', '🚗', '🧴', '👗', '🎮', '📚', '💪', '🍰', '🌸', '⭐', '🛡️', '💻',
];
