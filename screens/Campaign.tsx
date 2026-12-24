import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { QuietButton } from '../components/Buttons';
import { isUnlocked, LEVEL_NAMES, nextStage, Progress, STAGES, totalStars } from '../campaign';
import { useLook } from '../look';
import { PALETTE, shade } from '../theme';

// Sideways offset of each stage so the path winds like a snake.
const WIND = [0, 70, 0, -70];

// The adventure map: a winding path of stages. Won stages show their stars,
// the next one waits, the rest are locked.
export function Campaign({
  progress,
  onPlay,
  onBack,
}: {
  progress: Progress;
  onPlay: (index: number) => void;
  onBack: () => void;
}) {
  const { theme } = useLook();
  const palette = PALETTE[theme.id];
  const levelColor = { easy: palette.yesil, medium: palette.turuncu, hard: palette.pembe };
  const current = nextStage(progress);

  return (
    <View style={styles.screen}>
      <Text style={[styles.title, { color: theme.ink }]}>🗺️ Macera</Text>
      <Text style={[styles.stars, { color: theme.muted }]}>
        ⭐ {totalStars(progress)} / {STAGES.length * 3}
      </Text>
      <ScrollView contentContainerStyle={styles.path} showsVerticalScrollIndicator={false}>
        {STAGES.map((stage, i) => {
          const open = isUnlocked(progress, i);
          const color = open ? levelColor[stage.level] : theme.border;
          const won = progress[i];
          return (
            // The whole block (balloon, name, details) is the button, so a tap on the name works too.
            <Pressable
              key={i}
              disabled={!open}
              onPress={() => onPlay(i)}
              style={{ alignItems: 'center', transform: [{ translateX: WIND[i % WIND.length] }] }}
            >
              {({ pressed }) => (
                <>
                  {i > 0 && <Text style={[styles.dots, { color: theme.border }]}>• • •</Text>}
                  <View
                    style={[
                      styles.node,
                      {
                        backgroundColor: color,
                        borderBottomColor: shade(color, 0.3),
                        borderBottomWidth: pressed ? 3 : 7,
                        transform: [{ translateY: pressed ? 4 : 0 }],
                      },
                      i === current && { borderColor: theme.ink, borderWidth: 3, borderBottomWidth: pressed ? 3 : 7 },
                    ]}
                  >
                    <Text style={styles.emoji}>{open ? stage.emoji : '🔒'}</Text>
                    <View style={[styles.number, { backgroundColor: theme.panel, borderColor: theme.border }]}>
                      <Text style={[styles.numberText, { color: theme.ink }]}>{i + 1}</Text>
                    </View>
                  </View>
                  <Text style={[styles.name, { color: open ? theme.ink : theme.muted }]}>{stage.name}</Text>
                  <Text style={[styles.detail, { color: theme.muted }]}>
                    {stage.size}x{stage.size} · {LEVEL_NAMES[stage.level]}
                  </Text>
                  {open && (
                    <Text style={styles.starRow}>
                      {'⭐'.repeat(won)}
                      <Text style={{ color: theme.border }}>{'☆'.repeat(3 - won)}</Text>
                    </Text>
                  )}
                </>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
      <QuietButton label="Geri" onPress={onBack} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', paddingTop: 8, paddingBottom: 10, gap: 4 },
  title: { fontSize: 30, fontWeight: '900' },
  stars: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  path: { alignItems: 'center', paddingVertical: 12, paddingHorizontal: 90 },
  dots: { fontSize: 16, fontWeight: '900', marginVertical: 4 },
  node: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 42 },
  number: { position: 'absolute', top: -4, left: -4, width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  numberText: { fontSize: 14, fontWeight: '900' },
  name: { fontSize: 15, fontWeight: '800', marginTop: 6 },
  detail: { fontSize: 12, fontWeight: '700' },
  starRow: { fontSize: 18, marginTop: 2 },
});
