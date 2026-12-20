import { colors } from './colors';

export { colors } from './colors';
export type { ColorName } from './colors';
export { spacing, radius, sizes } from './spacing';
export { fonts, typography } from './typography';

/** shadcn 'shadow-sm': barely there, just lifts a surface off the background. */
export const shadow = {
  shadowColor: colors.text,
  shadowOpacity: 0.05,
  shadowRadius: 2,
  shadowOffset: { width: 0, height: 1 },
  elevation: 1,
} as const;
