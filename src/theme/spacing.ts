/** 4-point spacing scale and shared shape tokens. */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 8, // badges, chips
  md: 12, // buttons, inputs
  lg: 16, // cards
  xl: 20, // stat tiles
  xxl: 24, // hero cards, dialogs, tab bar
  pill: 999,
} as const;

export const sizes = {
  buttonHeight: 48,
  inputHeight: 48,
  topBarHeight: 56,
  tabBarHeight: 64,
  iconButton: 40,
} as const;
