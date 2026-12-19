import { Text, type TextProps, type TextStyle } from 'react-native';
import { colors, typography, type ColorName } from '../theme';

type Variant = keyof typeof typography;

export interface AppTextProps extends TextProps {
  variant?: Variant;
  color?: ColorName;
  align?: TextStyle['textAlign'];
}

/** Text that always uses the Inter type scale and theme colours. */
export function AppText({ variant = 'body', color = 'text', align, style, ...rest }: AppTextProps) {
  return <Text {...rest} style={[typography[variant], { color: colors[color], textAlign: align }, style]} />;
}
