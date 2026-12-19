import { colors } from './colors';

export { colors } from './colors';
export type { ColorName } from './colors';
export { spacing, radius, sizes } from './spacing';
export { fonts, typography } from './typography';

export const shadow = {
  shadowColor: colors.text,
  shadowOpacity: 0.06,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 2,
} as const;
