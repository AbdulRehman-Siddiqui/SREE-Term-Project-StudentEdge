/** Student-Edge colour palette. Screens and components must take colours only from here. */
export const colors = {
  primary: '#5B2C9F',
  primaryDark: '#43207A',
  primaryLight: '#EDE6F7',
  accent: '#F5A623', // faculty accent
  accentLight: '#FDF0DA',
  background: '#F8F7FB',
  surface: '#FFFFFF',
  text: '#1D1730',
  textMuted: '#6B6580',
  textOnPrimary: '#FFFFFF',
  border: '#E3DFEC',
  danger: '#C62828',
  dangerLight: '#FDECEC',
  success: '#2E7D32',
  successLight: '#E7F4E8',
  warning: '#B26A00',
  warningLight: '#FFF4E0',
  info: '#1E5AA8',
  infoLight: '#E6EEF9',
  overlay: 'rgba(29, 23, 48, 0.45)',
} as const;

export type ColorName = keyof typeof colors;
