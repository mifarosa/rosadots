import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { FONT } from '../fonts';
import { SUN } from '../theme';

const WORDS = ['Güzel!', 'Süper!', 'Harika!', 'Efsane!'];

// The word for winning `streak` boxes in one turn (2 or more).
export const cheerFor = (streak: number): string => WORDS[Math.min(streak - 2, WORDS.length - 1)];

// A big word that pops over the board and floats away.
export function Cheer({ text, flipped }: { text: string; flipped: boolean }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const show = Animated.sequence([
      Animated.spring(t, { toValue: 1, friction: 4, tension: 130, useNativeDriver: true }),
      Animated.delay(250),
      Animated.timing(t, { toValue: 2, duration: 260, useNativeDriver: true }),
    ]);
    show.start();
    return () => show.stop();
  }, [t]);
  return (
    <View style={[styles.place, flipped && { transform: [{ rotate: '180deg' }] }]} pointerEvents="none">
      <Animated.Text
        style={[
          styles.word,
          {
            opacity: t.interpolate({ inputRange: [0, 0.3, 1, 2], outputRange: [0, 1, 1, 0], extrapolate: 'clamp' }),
            transform: [
              { translateY: t.interpolate({ inputRange: [0, 1, 2], outputRange: [20, 0, -50] }) },
              { scale: t.interpolate({ inputRange: [0, 1, 2], outputRange: [0.3, 1, 1.1] }) },
              { rotate: '-6deg' },
            ],
          },
        ]}
      >
        {text}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  place: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  word: {
    fontFamily: FONT.big,
    fontSize: 62,
    color: SUN,
    textShadowColor: '#2c1a5e',
    textShadowOffset: { width: 0, height: 5 },
    textShadowRadius: 1,
  },
});
