import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLook } from '../look';
import { usePop } from '../motion';
import { textOn } from '../theme';
import { PrimaryButton, QuietButton } from './Buttons';
import { Confetti } from './Confetti';
import { Stars } from './Stars';
import { Txt } from './Txt';

export interface ResultAction {
  label: string;
  onPress: () => void;
  color?: string;
  quiet?: boolean;
  disabled?: boolean;
}

// The "game over" card: pops up over the board with the hero of the game, the
// score, an optional row of stars and what to do next.
export function ResultCard({
  hero,
  title,
  stars,
  party,
  faces,
  scores,
  actions,
  onLook,
}: {
  hero: string; // big emoji
  title: string;
  stars?: number; // 0..3, shown only for adventure stages
  party: boolean; // confetti
  faces: [string, string];
  scores: [number, number];
  actions: ResultAction[];
  onLook: () => void; // hide the card to look at the finished board
}) {
  const { theme, colors } = useLook();
  const pop = usePop();
  const heroPop = usePop(150, 3);
  return (
    <View style={styles.backdrop}>
      <ScrollView contentContainerStyle={styles.middle}>
        <Animated.View
          style={[
            styles.card,
            { backgroundColor: theme.panel, borderColor: theme.border, transform: [{ scale: pop }] },
          ]}
        >
          <Animated.Text style={[styles.hero, { transform: [{ scale: heroPop }] }]}>{hero}</Animated.Text>
          <Txt big style={[styles.title, { color: theme.ink }]}>
            {title}
          </Txt>
          {stars !== undefined && <Stars won={stars} size={44} show />}
          <View style={styles.scores}>
            {([0, 1] as const).map((p) => (
              <View key={p} style={[styles.score, { backgroundColor: colors[p] }]}>
                <Text style={styles.face}>{faces[p]}</Text>
                <Txt big style={[styles.points, { color: textOn(colors[p]) }]}>
                  {scores[p]}
                </Txt>
              </View>
            ))}
          </View>
          <View style={styles.actions}>
            {actions
              .filter((a) => !a.quiet)
              .map((a) => (
                <PrimaryButton
                  key={a.label}
                  label={a.label}
                  color={a.color}
                  disabled={a.disabled}
                  onPress={a.onPress}
                />
              ))}
            <View style={styles.quiet}>
              {actions
                .filter((a) => a.quiet)
                .map((a) => (
                  <QuietButton key={a.label} label={a.label} onPress={a.onPress} />
                ))}
              <QuietButton label="Tahtaya bak" onPress={onLook} />
            </View>
          </View>
        </Animated.View>
      </ScrollView>
      {party && <Confetti />}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(28,14,74,0.55)' },
  middle: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: {
    alignItems: 'center',
    gap: 6,
    paddingTop: 8,
    paddingBottom: 20,
    paddingHorizontal: 22,
    borderRadius: 36,
    borderWidth: 3,
    borderBottomWidth: 9,
  },
  hero: { fontSize: 84 },
  title: { fontSize: 32, lineHeight: 40, textAlign: 'center' },
  scores: { flexDirection: 'row', gap: 10, marginTop: 4 },
  score: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: 24 },
  face: { fontSize: 28 },
  points: { fontSize: 28 },
  actions: { alignItems: 'center', gap: 12, marginTop: 14 },
  quiet: { flexDirection: 'row', gap: 10 },
});
