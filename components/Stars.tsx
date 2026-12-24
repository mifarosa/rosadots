import { useEffect } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { feedback } from '../feedback';
import { usePop } from '../motion';

function Star({ won, size, delay }: { won: boolean; size: number; delay: number }) {
  const pop = usePop(delay, 4);
  return (
    <Animated.Text style={{ fontSize: size, opacity: won ? 1 : 0.2, transform: won ? [{ scale: pop }] : [] }}>
      ⭐
    </Animated.Text>
  );
}

// The first star waits until the winning tune is over.
const SHOW_AT = (i: number) => 1100 + i * 280;

// Three stars, the won ones bright. With `show` they pop in one after another.
export function Stars({ won, size, show = false }: { won: number; size: number; show?: boolean }) {
  useEffect(() => {
    if (!show) return;
    const rings = Array.from({ length: won }, (_, i) => setTimeout(() => feedback.star(i), SHOW_AT(i)));
    return () => rings.forEach(clearTimeout);
  }, [show, won]);
  return (
    <View style={styles.row} accessible accessibilityLabel={`${won} yıldız`}>
      {[0, 1, 2].map((i) => (
        <Star key={i} won={i < won} size={size} delay={show ? SHOW_AT(i) : 0} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: 3 } });
