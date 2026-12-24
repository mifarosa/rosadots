import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useReduceMotion } from '../motion';
import { PALETTE, SUN } from '../theme';

// No white: over text a white piece looks like a missing letter.
const COLORS = [...Object.values(PALETTE.light), SUN];

function Piece({ i, w, h }: { i: number; w: number; h: number }) {
  const t = useRef(new Animated.Value(0)).current;
  // Drawn once: every piece keeps its own path.
  const way = useRef({
    x: Math.random() * w,
    sway: (Math.random() - 0.5) * 140,
    turns: 360 * (1 + Math.random() * 3),
    size: 8 + Math.random() * 8,
    delay: Math.random() * 900,
    time: 1900 + Math.random() * 1400,
  }).current;
  useEffect(() => {
    const fall = Animated.timing(t, {
      toValue: 1,
      duration: way.time,
      delay: way.delay,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    });
    fall.start();
    return () => fall.stop();
  }, [t, way]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: way.x,
        top: -20,
        width: way.size,
        height: way.size * (i % 2 ? 1.7 : 1),
        borderRadius: i % 3 ? 2 : way.size / 2,
        backgroundColor: COLORS[i % COLORS.length],
        transform: [
          { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, h + 60] }) },
          { translateX: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, way.sway, 0] }) },
          { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${way.turns}deg`] }) },
        ],
      }}
    />
  );
}

// One shower of paper confetti over the whole screen, for a win.
export function Confetti() {
  const { width, height } = useWindowDimensions();
  if (useReduceMotion()) return null;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {Array.from({ length: 60 }, (_, i) => (
        <Piece key={i} i={i} w={width} h={height} />
      ))}
    </View>
  );
}
