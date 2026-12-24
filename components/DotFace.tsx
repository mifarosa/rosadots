import { Animated, StyleSheet, View } from 'react-native';
import { useLoop } from '../motion';

// A dot that is alive: two eyes that blink now and then. The "o"s of the logo
// and the two dots at the ends of a selected line.
export function DotFace({ size, color, delay = 0 }: { size: number; color: string; delay?: number }) {
  const blink = useLoop(true, (v) => [
    Animated.delay(1800 + delay),
    Animated.timing(v, { toValue: 1, duration: 90, useNativeDriver: true }),
    Animated.timing(v, { toValue: 0, duration: 110, useNativeDriver: true }),
  ]);
  const eye = {
    width: size * 0.3,
    height: size * 0.38,
    borderRadius: size * 0.19,
    transform: [{ scaleY: blink.interpolate({ inputRange: [0, 1], outputRange: [1, 0.1] }) }],
  };
  const pupil = { width: size * 0.16, height: size * 0.2, borderRadius: size * 0.1 };
  return (
    <View
      style={[
        styles.dot,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color, gap: size * 0.06 },
      ]}
    >
      {[0, 1].map((i) => (
        <Animated.View key={i} style={[styles.eye, eye]}>
          <View style={[styles.pupil, pupil]} />
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  dot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  eye: { backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center' },
  pupil: { backgroundColor: '#2c1a5e' },
});
