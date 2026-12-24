import { Text, TextProps } from 'react-native';
import { FONT } from '../fonts';

// All text in the game goes through here, so it always uses the game's font.
export function Txt({ big, style, ...rest }: TextProps & { big?: boolean }) {
  return <Text {...rest} style={[{ fontFamily: big ? FONT.big : FONT.text, includeFontPadding: false }, style]} />;
}
