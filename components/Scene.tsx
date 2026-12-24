import { memo } from 'react';
import { Animated, Easing, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useLook } from '../look';
import { useLoop } from '../motion';
import { SUN } from '../theme';
import { WorldId, worldFor } from '../worlds';

const circle = (size: number, x: number, y: number, color: string) => ({
  position: 'absolute' as const,
  width: size,
  height: size,
  borderRadius: size / 2,
  left: x - size / 2,
  top: y - size / 2,
  backgroundColor: color,
});

function Cloud({ x, y, scale, slow }: { x: number; y: number; scale: number; slow: number }) {
  const drift = useLoop(true, (v) => [
    Animated.timing(v, { toValue: 1, duration: slow, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    Animated.timing(v, { toValue: 0, duration: slow, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
  ]);
  const translateX = drift.interpolate({ inputRange: [0, 1], outputRange: [0, 34] });
  return (
    <Animated.View
      style={{ position: 'absolute', left: x, top: y, opacity: 0.9, transform: [{ translateX }, { scale }] }}
    >
      <View style={styles.cloudBase} />
      <View style={circle(38, 32, 14, '#ffffff')} />
      <View style={circle(28, 58, 20, '#ffffff')} />
    </Animated.View>
  );
}

// Fixed places for the stars of the night, as parts of the width and height.
const STARS = [
  [0.08, 0.05, 3],
  [0.22, 0.13, 5],
  [0.38, 0.04, 4],
  [0.53, 0.16, 3],
  [0.93, 0.27, 4],
  [0.66, 0.06, 5],
  [0.04, 0.24, 4],
  [0.3, 0.27, 3],
  [0.6, 0.29, 5],
  [0.95, 0.42, 3],
  [0.03, 0.48, 5],
  [0.47, 0.22, 3],
];

// The scenery that fills the whole screen behind everything else: sky, sun (or
// moon and stars), clouds, three hills and the things that live there.
// `bare` leaves the things out, for screens whose cards would half cover them.
export const Scene = memo(function Scene({ world, bare }: { world: WorldId; bare: boolean }) {
  const { theme } = useLook();
  const { width: w, height: h } = useWindowDimensions();
  const { sky, hills, things } = worldFor(world, theme.id);
  const night = theme.id === 'dark';
  const space = world === 'uzay'; // no weather up there, day or night
  const sun = { x: w * 0.84, y: h * 0.17 };

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: sky, overflow: 'hidden' }]} pointerEvents="none">
      {(night || space) &&
        STARS.map(([x, y, size], i) => <View key={i} style={circle(size, x * w, y * h, '#fff6c9')} />)}
      {space && <Text style={[styles.thing, { left: sun.x - 48, top: sun.y - 58, fontSize: 88 }]}>🪐</Text>}
      {night && !space && (
        <>
          <View style={circle(76, sun.x, sun.y, '#ffeeb0')} />
          <View style={circle(64, sun.x - 18, sun.y - 10, sky)} />
        </>
      )}
      {!night && !space && (
        <>
          <View style={circle(210, sun.x, sun.y, 'rgba(255,255,255,0.22)')} />
          <View style={circle(146, sun.x, sun.y, 'rgba(255,255,255,0.3)')} />
          <View style={circle(88, sun.x, sun.y, SUN)} />
          <Cloud x={w * 0.05} y={h * 0.12} scale={1} slow={7000} />
          <Cloud x={w * 0.46} y={h * 0.045} scale={0.7} slow={9000} />
          <Cloud x={w * 0.3} y={h * 0.25} scale={0.55} slow={8000} />
        </>
      )}
      <View style={circle(w * 1.7, w * 0.22, h * 0.63 + w * 0.85, hills[0])} />
      {!bare && <Text style={[styles.thing, { left: w * 0.12, top: h * 0.63 - 34, fontSize: 40 }]}>{things[0]}</Text>}
      <View style={circle(w * 1.7, w * 0.95, h * 0.67 + w * 0.85, hills[1])} />
      {!bare && <Text style={[styles.thing, { left: w * 0.8, top: h * 0.67 - 36, fontSize: 44 }]}>{things[1]}</Text>}
      <View style={circle(w * 2.6, w * 0.4, h * 0.77 + w * 1.3, hills[2])} />
      {!bare && <Text style={[styles.thing, { left: w * 0.3, top: h * 0.77 - 24, fontSize: 30 }]}>{things[2]}</Text>}
      {!bare && <Text style={[styles.thing, { left: w * 0.62, top: h * 0.77 - 22, fontSize: 34 }]}>{things[3]}</Text>}
    </View>
  );
});

const styles = StyleSheet.create({
  cloudBase: { width: 86, height: 28, borderRadius: 14, backgroundColor: '#ffffff', marginTop: 12 },
  thing: { position: 'absolute' },
});
