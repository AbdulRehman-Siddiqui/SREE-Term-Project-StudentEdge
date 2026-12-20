import type { TextStyle } from 'react-native';

/** Inter font family names as registered in the root layout. */
export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

/** Tight, shadcn-like scale: semibold headings with negative tracking, 14px body. */
export const typography = {
  display: { fontFamily: fonts.bold, fontSize: 40, lineHeight: 44, letterSpacing: -1.2 }, // hero numbers
  title: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 32, letterSpacing: -0.7 },
  heading: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 24, letterSpacing: -0.3 },
  subheading: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, letterSpacing: -0.2 },
  body: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21 },
  bodyMedium: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 21 },
  caption: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 16 },
  label: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 },
  button: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20 },
} satisfies Record<string, TextStyle>;
