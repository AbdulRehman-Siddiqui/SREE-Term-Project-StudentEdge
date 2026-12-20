/**
 * Student-Edge colour palette (shadcn/ui-style neutrals + brand colours).
 * Screens and components must take colours only from here.
 * Brand purple is kept for primary actions and active states (~10% of the screen);
 * everything else is neutral zinc.
 */
export const colors = {
  primary: '#5B2C9F',
  primaryDark: '#43207A',
  primaryLight: '#EDE6F7',
  primarySoft: '#F6F2FB',
  primaryBorder: '#D9CCEE',
  accent: '#F5A623', // faculty accent
  accentLight: '#FEF3E2',
  background: '#F8F7FB',
  surface: '#FFFFFF',
  muted: '#F4F4F5', // zinc-100: tab lists, subtle fills
  text: '#09090B', // zinc-950
  textMuted: '#71717A', // zinc-500
  textOnPrimary: '#FFFFFF',
  border: '#E4E4E7', // zinc-200
  borderStrong: '#D4D4D8', // zinc-300: inputs
  danger: '#DC2626',
  dangerLight: '#FEF2F2',
  success: '#16A34A',
  successLight: '#F0FDF4',
  warning: '#B45309',
  warningLight: '#FFFBEB',
  info: '#2563EB',
  infoLight: '#EFF6FF',
  ink: '#17121F', // purple-tinted near-black for strong text-like fills
  onPrimaryTile: 'rgba(255, 255, 255, 0.14)', // tiles on the purple hero
  textOnPrimaryMuted: 'rgba(255, 255, 255, 0.72)',
  // Soft category tints so screens are not all white.
  tintPurple: '#EFE8FA',
  tintAmber: '#FFF1D9',
  tintMint: '#DDF5EA',
  tintBlue: '#E2ECFB',
  tintPink: '#FBE5EE',
  mint: '#0F8A5F',
  pink: '#C2185B',
  overlay: 'rgba(9, 9, 11, 0.5)',
  // AI features: brand purple blending into a Gemini-like blue and pink.
  aiBlue: '#4C6FF0',
  aiPink: '#D9529A',
  aiGlow: 'rgba(255, 255, 255, 0.22)',
} as const;

export type ColorName = keyof typeof colors;
