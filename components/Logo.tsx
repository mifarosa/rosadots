import { StyleSheet, View } from 'react-native';
import { useLook } from '../look';
import { PALETTE, SUN } from '../theme';
import { DotFace } from './DotFace';
import { Txt } from './Txt';

// "Rosadots", with the two "o"s as living dots.
export function Logo({ size }: { size: number }) {
  const { theme } = useLook();
  const palette = PALETTE[theme.id];
  const faces = [palette.pembe, palette.turuncu];
  let o = 0;
  return (
    <View style={styles.row} accessible accessibilityRole="header" accessibilityLabel="Rosadots">
      {'Rosadots'.split('').map((ch, i) => {
        if (ch !== 'o') {
          return (
            <Txt
              key={i}
              big
              style={[styles.letter, { fontSize: size, lineHeight: size * 1.2, color: i % 3 === 0 ? SUN : '#ffffff' }]}
            >
              {ch}
            </Txt>
          );
        }
        const n = o++;
        return (
          <View key={i} style={{ marginHorizontal: size * 0.02, marginBottom: size * 0.27 }}>
            <DotFace size={size * 0.56} color={faces[n]} delay={n * 900} />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end' },
  // A hard shadow makes the letters look like stickers.
  letter: { textShadowColor: '#2c1a5e', textShadowOffset: { width: 0, height: 4 }, textShadowRadius: 1 },
});
