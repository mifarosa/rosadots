import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useLook } from '../look';
import { PrimaryButton, QuietButton } from './Buttons';

export interface ResultAction {
  label: string;
  onPress: () => void;
  color?: string;
  quiet?: boolean;
}

// The "game over" card: pops up over the board with a big emoji, an optional
// row of stars and what to do next.
export function ResultCard({
  emoji,
  title,
  stars,
  actions,
  onLook,
}: {
  emoji: string;
  title: string;
  stars?: number; // 0..3, shown only for adventure stages
  actions: ResultAction[];
  onLook: () => void; // hide the card to look at the finished board
}) {
  const { theme } = useLook();
  const scale = useRef(new Animated.Value(0.6)).current;
  useEffect(() => {
    Animated.spring(scale, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }).start();
  }, [scale]);

  return (
    <View style={styles.backdrop}>
      <Animated.View style={[styles.card, { backgroundColor: theme.panel, borderColor: theme.border, transform: [{ scale }] }]}>
        <Text style={styles.emoji}>{emoji}</Text>
        <Text style={[styles.title, { color: theme.ink }]}>{title}</Text>
        {stars !== undefined && (
          <Text style={styles.stars}>
            {'⭐'.repeat(stars)}
            <Text style={{ color: theme.border }}>{'☆'.repeat(3 - stars)}</Text>
          </Text>
        )}
        <View style={styles.actions}>
          {actions.map((a) =>
            a.quiet ? (
              <QuietButton key={a.label} label={a.label} onPress={a.onPress} />
            ) : (
              <PrimaryButton key={a.label} label={a.label} color={a.color} onPress={a.onPress} />
            ),
          )}
          <QuietButton label="Tahtaya bak" onPress={onLook} />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: { alignItems: 'center', gap: 8, paddingVertical: 22, paddingHorizontal: 18, borderRadius: 28, borderWidth: 2, borderBottomWidth: 6 },
  emoji: { fontSize: 64 },
  title: { fontSize: 24, fontWeight: '900', textAlign: 'center' },
  stars: { fontSize: 38, marginBottom: 4 },
  actions: { alignItems: 'center', gap: 12, marginTop: 8 },
});
