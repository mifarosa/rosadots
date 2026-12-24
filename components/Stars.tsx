import { Animated, StyleSheet, View } from 'react-native';
import { usePop } from '../motion';

function Star({ won, size, delay }: { won: boolean; size: number; delay: number }) {
  const pop = usePop(delay, 4);
  return (
    <Animated.Text style={{ fontSize: size, opacity: won ? 1 : 0.2, transform: won ? [{ scale: pop }] : [] }}>
      ⭐
    </Animated.Text>
  );
}

// Three stars, the won ones bright. With `show` they pop in one after another.
export function Stars({ won, size, show = false }: { won: number; size: number; show?: boolean }) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${won} yıldız`}>
      {[0, 1, 2].map((i) => (
        <Star key={i} won={i < won} size={size} delay={show ? 350 + i * 300 : 0} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: 3 } });
